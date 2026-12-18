
/* =========================================================
   OUTILS
========================================================= */

const el = (tag, parent, className = '') => {
    const node = document.createElement(tag);
    node.className = className;
    parent.append(node);
    return node;
};

const normalize = text =>
    String(text || '')
        .normalize('NFD')
        .replace(/\p{M}/gu, '')
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]/gu, '');

function similarity(a, b) {
    a = normalize(a);
    b = normalize(b);

    if (a === b) return 1;
    if (!a || !b) return 0;

    if (a.includes(b) || b.includes(a)) {
        return 0.9;
    }

    const matrix = Array.from(
        { length: a.length + 1 },
        (_, i) => [i]
    );

    for (let j = 0; j <= b.length; j++) {
        matrix[0][j] = j;
    }

    for (let i = 1; i <= a.length; i++) {
        for (let j = 1; j <= b.length; j++) {
            matrix[i][j] = Math.min(
                matrix[i - 1][j] + 1,
                matrix[i][j - 1] + 1,
                matrix[i - 1][j - 1] +
                    (a[i - 1] === b[j - 1] ? 0 : 1)
            );
        }
    }

    return 1 -
        matrix[a.length][b.length] /
        Math.max(a.length, b.length);
}

function artistScore(requested, found) {
    const names = requested
        .split(/[\/,&]|\bfeat\.?\b/i)
        .map(name => name.trim())
        .filter(Boolean);

    return Math.max(
        0,
        ...names.map(name => similarity(name, found))
    );
}

function scoreAlbum(result, artist, album) {
    const a = artistScore(artist, result.artist);
    const t = similarity(album, result.title);

    return {
        ...result,
        score: a * 0.45 + t * 0.55,
        artistScore: a,
        titleScore: t
    };
}

function bestAlbumMatch(results, artist, album) {
    return results
        .map(result => scoreAlbum(result, artist, album))
        .sort((a, b) => b.score - a.score)[0] || null;
}

function isGoodMatch(match) {
    return Boolean(
        match &&
        match.score >= 0.72 &&
        match.artistScore >= 0.50 &&
        match.titleScore >= 0.60
    );
}


/* =========================================================
   FILES D'ATTENTE
========================================================= */

// Les appels sont exécutés les uns après les autres.
function createQueue(delay) {
    let queue = Promise.resolve();

    return task => {
        const result = queue.then(
            () => new Promise(resolve =>
                setTimeout(resolve, delay)
            ).then(task)
        );

        queue = result.catch(() => {});
        return result;
    };
}

const deezerQueue = createQueue(350);

// MusicBrainz demande de limiter les requêtes.
// Une seule recherche par album.
const musicBrainzQueue = createQueue(1200);


/* =========================================================
   CACHE
========================================================= */

function getCache(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function setCache(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {}
}


/* =========================================================
   RECHERCHE DEEZER
========================================================= */

async function searchDeezer(artist, album) {
    return deezerQueue(() =>
        new Promise((resolve, reject) => {
            const callback =
                'dz_' + Math.random().toString(36).slice(2);

            const script = document.createElement('script');

            const cleanup = () => {
                clearTimeout(timer);
                delete window[callback];
                script.remove();
            };

            const timer = setTimeout(() => {
                cleanup();
                reject(new Error('Timeout Deezer'));
            }, 10000);

            window[callback] = data => {
                cleanup();

                if (data.error) {
                    reject(new Error(data.error.message));
                } else {
                    resolve(data.data || []);
                }
            };

            script.onerror = () => {
                cleanup();
                reject(new Error('Erreur réseau Deezer'));
            };

            const term = encodeURIComponent(
                `${artist} ${album}`
            );

            script.src =
                `https://api.deezer.com/search/album` +
                `?q=${term}&output=jsonp&callback=${callback}`;

            document.head.append(script);
        })
    );
}


/* =========================================================
   RECHERCHE MUSICBRAINZ
========================================================= */

async function searchMusicBrainz(artist, album) {
    return musicBrainzQueue(async () => {
        const escapeQuery = value =>
            value.replace(/[+\-!(){}\[\]^"~*?:\\/]/g, '\\$&');

        const query =
            `artist:"${escapeQuery(artist)}" AND ` +
            `releasegroup:"${escapeQuery(album)}"`;

        const url =
            'https://musicbrainz.org/ws/2/release-group/' +
            `?query=${encodeURIComponent(query)}` +
            '&fmt=json&limit=10';

        const response = await fetch(url, {
            headers: {
                Accept: 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(
                `MusicBrainz HTTP ${response.status}`
            );
        }

        const data = await response.json();

        return (data['release-groups'] || []).map(r => {
            const artistName = (r['artist-credit'] || [])
                .map(a => {
                    if (typeof a === 'string') return a;

                    return (
                        a.name ||
                        a.artist?.name ||
                        ''
                    ) + (a.joinphrase || '');
                })
                .join('');

            return {
                artist: artistName,
                title: r.title,
                id: r.id,
                date: r['first-release-date'] || '',
                coverUrl:
                    `https://coverartarchive.org/release-group/` +
                    `${r.id}/front-500`
            };
        });
    });
}


/* =========================================================
   RECHERCHE COMPLETE D'UN ALBUM
========================================================= */

async function findCover(artist, album) {
    const key = `cover-v2:${artist}:${album}`;
    const cached = getCache(key);

    if (cached) {
        return {
            status: 'cover',
            url: cached
        };
    }

    // 1. DEEZER
    try {
        const results = await searchDeezer(artist, album);

        const candidates = results.map(r => ({
            artist: r.artist?.name || '',
            title: r.title || '',
            url: r.cover_big || r.cover_medium || ''
        }));

        const match = bestAlbumMatch(
            candidates,
            artist,
            album
        );

        if (
            isGoodMatch(match) &&
            match.url
        ) {
            setCache(key, match.url);

            console.info(
                '[COVER OK] Deezer:',
                artist, '—', album,
                `(${match.score.toFixed(2)})`
            );

            return {
                status: 'cover',
                url: match.url
            };
        }

    } catch (error) {
        console.warn(
            '[DEEZER ERROR]',
            artist, '—', album,
            error.message
        );
    }

    // 2. MUSICBRAINZ
    // Une seule recherche sert à vérifier l'album
    // et à trouver éventuellement sa pochette.

    try {
        const candidates = await searchMusicBrainz(
            artist,
            album
        );

        const match = bestAlbumMatch(
            candidates,
            artist,
            album
        );

        if (isGoodMatch(match)) {
            console.info(
                '[ALBUM FOUND]',
                artist, '—', album,
                '=>', match.title,
                `(${match.score.toFixed(2)})`
            );

            console.info(
                '[ALBUM EXISTS, TRYING COVER]',
                artist, '—', album
            );

            // On laisse le navigateur charger directement
            // l'image. Une erreur de chargement ne signifie
            // pas que l'album est inexistant.
            return {
                status: 'album-no-cover',
                url: match.coverUrl,
                matchedTitle: match.title,
                date: match.date
            };
        }

        // Une recherche a bien répondu, mais aucun résultat
        // suffisamment proche n'a été trouvé.
        const suggestion = match && (
            match.titleScore >= 0.55 &&
            match.artistScore >= 0.40
        ) ? match : null;

        console.warn(
            '[ALBUM NOT FOUND - CHECK SPELLING]',
            artist, '—', album
        );

        if (suggestion) {
            console.warn(
                '[POSSIBLE CORRECTION]',
                artist, '—', album,
                '=>', suggestion.title,
                `(${suggestion.score.toFixed(2)})`
            );
        }

        return {
            status: 'not-found',
            suggestion: suggestion?.title || ''
        };

    } catch (error) {
        // Une erreur 503 ou réseau ne doit jamais
        // être considérée comme une faute de frappe.
        console.warn(
            '[ALBUM CHECK IMPOSSIBLE]',
            artist, '—', album,
            error.message
        );

        return {
            status: 'check-error',
            error: error.message
        };
    }
}


/* =========================================================
   RAPPORT FINAL
========================================================= */

const report = {
    notFound: [],
    noCover: [],
    errors: []
};

function addToReport(entry, result) {
    const item = {
        artist: entry.artist,
        album: entry.album
    };

    if (result.status === 'not-found') {
        report.notFound.push({
            ...item,
            suggestion: result.suggestion
        });
    }

    if (result.status === 'album-no-cover') {
        report.noCover.push({
            ...item,
            matchedTitle: result.matchedTitle
        });
    }

    if (result.status === 'check-error') {
        report.errors.push({
            ...item,
            error: result.error
        });
    }
}

function printReport() {
    console.group('RAPPORT DE LA COLLECTION');

    console.info(
        'Albums probablement à corriger :',
        report.notFound.length
    );

    if (report.notFound.length) {
        console.table(report.notFound);
    }

    console.info(
        'Albums trouvés sans pochette :',
        report.noCover.length
    );

    if (report.noCover.length) {
        console.table(report.noCover);
    }

    console.info(
        'Albums non vérifiés (erreurs réseau) :',
        report.errors.length
    );

    if (report.errors.length) {
        console.table(report.errors);
    }

    console.groupEnd();
}


/* =========================================================
   AFFICHAGE
========================================================= */

const entries = [];

let selected = null;

function select(entry) {
    if (!entry) return;

    selected = entry;

    document.querySelectorAll('.album.selected')
        .forEach(item =>
            item.classList.remove('selected')
        );

    entry.item.classList.add('selected');
}

function build(data) {
    entries.length = 0;

    report.notFound.length = 0;
    report.noCover.length = 0;
    report.errors.length = 0;

    const header = el('header', document.body);

    const heading = el('h1', header);
    heading.textContent = 'arthurthèque';

    // ALBUM AU BOL
    const spotlight = el('section', document.body, 'spotlight');

    const cover = el('img', spotlight, 'spotlight-cover');
    cover.alt = '';
    cover.loading = 'eager';

    const info = el('div', spotlight, 'spotlight-info');

    const title = el('div', info, 'spotlight-title');
    const artist = el('div', info, 'spotlight-artist');

    const random = el('button', info);
    random.textContent = 'Aléatoire';

    function randomPick() {
        if (!entries.length) return;

        const choices = entries.filter(
            entry => entry !== selected
        );

        const entry = choices.length
            ? choices[Math.floor(Math.random() * choices.length)]
            : entries[0];

        select(entry);

        title.textContent = entry.album;
        artist.textContent = entry.artist;

        if (entry.img.src) {
            cover.src = entry.img.src;
        } else {
            cover.removeAttribute('src');
        }

        cover.alt = `${entry.album} — ${entry.artist}`;
    }

    random.onclick = randomPick;

    // GRILLE
    const grid = el('main', document.body, 'grid');

    const tasks = [];

    for (const [artist, albums] of Object.entries(data)) {
        albums.forEach(album => {
            const item = el('button', grid, 'album');

            item.title = `${album} — ${artist}`;

            const img = el('img', item);

            img.alt = `${album} — ${artist}`;
            img.loading = 'lazy';

            const entry = {
                artist,
                album,
                item,
                img
            };

            entries.push(entry);

            item.onclick = () => select(entry);

            tasks.push(
                findCover(artist, album)
                    .then(result => {
                        addToReport(entry, result);

                        if (result.url) {
                            img.onload = () => {
                                item.classList.add('has-cover');
                            };

                            img.onerror = () => {
                                console.warn(
                                    '[IMAGE LOAD ERROR]',
                                    artist, '—', album,
                                    result.url
                                );

                                item.classList.add('no-cover');
                            };

                            img.src = result.url;
                        } else {
                            item.classList.add('no-cover');
                        }
                    })
                    .catch(error => {
                        console.error(
                            '[UNEXPECTED ERROR]',
                            artist, '—', album,
                            error
                        );

                        addToReport(entry, {
                            status: 'check-error',
                            error: error.message
                        });
                    })
            );
        });
    }

    randomPick();

    // Rapport après la fin de toutes les recherches
    Promise.all(tasks).then(() => {
        printReport();
    });
}


/* =========================================================
   CHARGEMENT DU JSON
========================================================= */

fetch('./disco.json')
    .then(response => {
        if (!response.ok) {
            throw new Error(
                `HTTP ${response.status}`
            );
        }

        return response.json();
    })
    .then(build)
    .catch(error => {
        console.error(
            'Erreur de chargement de disco.json :',
            error
        );

        document.body.textContent =
            'Impossible de charger la collection.';
    });
