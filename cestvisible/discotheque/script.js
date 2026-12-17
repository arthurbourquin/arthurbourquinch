function createElement(tag, text, parent, className = '') {
    const element = document.createElement(tag);
    element.textContent = text;
    element.className = className;
    parent.append(element);
    return element;
}

/* ---------- Pochettes ---------- */

const normalize = text => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

// File d'attente qui espace les requêtes, pour respecter les limites de chaque site
function createQueue(delay) {
    const tasks = [];
    let running = false;
    async function run() {
        running = true;
        while (tasks.length) {
            tasks.shift()();
            await new Promise(resolve => setTimeout(resolve, delay));
        }
        running = false;
    }
    return (task, urgent) => new Promise((resolve, reject) => {
        tasks[urgent ? 'unshift' : 'push'](() => task().then(resolve, reject));
        if (!running) run();
    });
}

// Deezer n'autorise pas fetch depuis un autre site : on passe par JSONP (une balise script)
function jsonp(url) {
    return new Promise((resolve, reject) => {
        const name = `deezer_${Math.random().toString(36).slice(2)}`;
        const script = document.createElement('script');
        const done = () => { clearTimeout(timer); delete window[name]; script.remove(); };
        const fail = () => { done(); reject(new Error('Deezer injoignable')); };
        const timer = setTimeout(fail, 8000);
        window[name] = data => {
            done();
            data.error ? reject(new Error(data.error.message)) : resolve(data);
        };
        script.onerror = fail;
        script.src = `${url}&output=jsonp&callback=${name}`;
        document.head.append(script);
    });
}

// Les sites sont essayés dans cet ordre : ajoutes-en ici si besoin
const sources = [
    {
        queue: createQueue(150),
        async search(term) {
            const { data } = await jsonp(`https://api.deezer.com/search/album?q=${term}`);
            return data.map(r => ({ artist: r.artist.name, title: r.title, url: r.cover_big }));
        }
    },
    {
        queue: createQueue(3200),
        async search(term) {
            const response = await fetch(`https://itunes.apple.com/search?entity=album&term=${term}`);
            if (!response.ok) throw new Error(`iTunes ${response.status}`);
            const { results } = await response.json();
            return results.map(r => ({
                artist: r.artistName,
                title: r.collectionName,
                url: r.artworkUrl100.replace('100x100', '600x600')
            }));
        }
    }
];

async function findCover({ artist, album }, urgent) {
    const key = `pochette:${artist}|${album}`;
    try {
        const cached = localStorage.getItem(key);
        if (cached) return cached;
    } catch { /* cache indisponible */ }

    const term = encodeURIComponent(`${artist} ${album}`);
    for (const source of sources) {
        try {
            const results = await source.queue(() => source.search(term), urgent);
            const sameArtist = results.filter(r => normalize(r.artist).includes(normalize(artist)));
            // Le titre exact d'abord, sinon un titre qui commence pareil
            const match = sameArtist.find(r => normalize(r.title) === normalize(album))
                ?? sameArtist.find(r => normalize(r.title).startsWith(normalize(album)));
            if (match?.url) {
                try { localStorage.setItem(key, match.url); } catch { /* cache indisponible */ }
                return match.url;
            }
        } catch (error) {
            console.warn(error); // on passe au site suivant
        }
    }
    return '';
}

// Le placeholder (en CSS) reste visible tant qu'il n'y a pas d'image
async function showCover(frame, entry, urgent = false) {
    frame.replaceChildren();
    frame.entry = entry;
    const url = await findCover(entry, urgent);
    if (!url || frame.entry !== entry) return;
    const image = document.createElement('img');
    image.alt = '';
    image.onerror = () => image.remove();
    image.src = url;
    frame.replaceChildren(image);
}

/* ---------- Page ---------- */

function buildPicker(entries) {
    const picker = createElement('section', '', document.body, 'picker');
    const cover = createElement('div', '', picker, 'cover big');
    const info = createElement('div', '', picker);
    info.setAttribute('aria-live', 'polite');
    const title = createElement('p', '', info, 'pick-title');
    const by = createElement('p', `${entries.length} albums dans la collection`, info, 'by');
    const button = createElement('button', 'Album au bol', info);

    let current;
    button.addEventListener('click', () => {
        const choices = entries.length > 1 ? entries.filter(e => e !== current) : entries;
        current?.element.classList.remove('picked');
        const chosen = current = choices[Math.floor(Math.random() * choices.length)];

        chosen.element.classList.add('picked');
        title.textContent = chosen.album;
        by.textContent = chosen.artist;
        button.textContent = 'Un autre';
        showCover(cover, chosen, true);
    });
}

function build(theque) {
    const entries = [];
    const shelves = document.createElement('main');

    for (const [artist, albums] of Object.entries(theque)) {
        const block = createElement('section', '', shelves, 'artist');
        createElement('h2', artist, block);
        const list = createElement('ul', '', block);
        for (const album of albums) {
            const element = createElement('li', '', list);
            const thumb = createElement('span', '', element, 'cover');
            createElement('span', album, element);
            entries.push({ artist, album, element });
            showCover(thumb, { artist, album });
        }
    }

    if (!entries.length) {
        createElement('p', 'Aucun album : ajoutes-en dans disco.json.', document.body);
        return;
    }
    buildPicker(entries);
    document.body.append(shelves);
}

fetch('./disco.json')
    .then(response => {
        if (!response.ok) throw new Error(`Erreur ${response.status}`);
        return response.json();
    })
    .then(build)
    .catch(error => {
        console.error(error);
        createElement('p', 'Impossible de charger disco.json.', document.body);
    });