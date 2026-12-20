const STORAGE_KEY = 'treeOpenDirs';

const loadOpen = () => {
    try {
        return new Set(JSON.parse(sessionStorage.getItem(STORAGE_KEY) || '[]'));
    } catch {
        return new Set();
    }
};

const openDirs = loadOpen();

const saveOpen = () => {
    try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify([...openDirs]));
    } catch {}
};



const DEFAULT_VISIBILITY = 'none';

const fName = str => {
    if (str.startsWith('__') && str.endsWith('__')) {
        return str.replace(/__/g, '');
    }

    return str
        .replace(/\..+/, '')                        // extension
        .replace(/_\d+/g, '')                       // suffixes _123
        .replace(/([a-z\d])([A-Z])/g, '$1 $2')      // fooBar / FooBar -> foo Bar / Foo Bar
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')  // HTMLParser -> HTML Parser
        .replace(/[-_]+/g, ' ')                     // kebab / snake -> spaces
        .trim()
        .replace(/(^|\s)(.)/g, (_, sp, char) => sp + char.toUpperCase());
};

const TYPE = {FILE: 0, DIR: 1, FILEDIR: 2};

function rotateCss(elm) {
    const a = 5;
    const r = (Math.random() * 2 * a - a).toFixed(2);
    Object.assign(elm.style, {
        transform: `rotate(${r}deg)`
    });    
}
const getTag = o => {
    const names = Object.keys(o.children);
    if(names.length === 0)
        return TYPE.FILE;
    else if(names.includes('index.html'))
        return TYPE.FILEDIR;
    else
        return TYPE.DIR;
}

function $(tag, innerText, parent, className) {
    if(!tag) throw new Error(`no tag: ${tag}, allowed${Object.entries(TYPE)}`);
    const elm = document.createElement(tag);
    if(innerText) elm.innerText = innerText;
    if(parent) parent.appendChild(elm);
    if(className) elm.className = className;
    return elm;
}

const clearOpenRec = o => {
    if (o.path) openDirs.delete(o.path);
        for (const child of Object.values(o.children))
            clearOpenRec(child);
}

function build(k, o, path, parentHtml) {
    const label = fName(k);
    const tag = getTag(o);

    if (tag === TYPE.DIR) {
        const ctn    = $('div', '',    parentHtml.dir, null);
        o.html.title = $('div', label, ctn,            'title');
        o.html.file  = $('div', '',    ctn,            'fileDiv');
        o.html.dir   = $('div', '',    ctn,            'dirDiv');

        setDisplay(o, openDirs.has(path) ? '' : DEFAULT_VISIBILITY);

        o.html.title.addEventListener('click', () => {
            const isHidden = o.html.dir.style.display === 'none';
            setDisplay(o, isHidden ? '' : 'none');
            if(isHidden) openDirs.add(path); else openDirs.delete(path);
            saveOpen();
        });

        o.html.title.addEventListener('dblclick', () => {
            setDisplayRec(o, 'none');
            clearOpenRec(o);
            saveOpen();
        });

        for (const [k_, o_] of Object.entries(o.children))
            build(k_, o_, `${path}/${k_}`, o.html);
    } else {
        o.html.title = $('a', label, parentHtml.file, 'link');
        const url = tag === TYPE.FILEDIR ? `${path}/index.html` : path;
        o.html.title.href = url;
        o.html.title.title = url;
    }
    rotateCss(o.html.title);
}

function buildTree(json, container, basePath = 'visible') {
    const root = fObj(json);
    build('__arthur bourquin point ch__', root, basePath, { dir: container, file: container });
}

const id = document.currentScript.dataset.elm;
let mainHtmlElement = document.getElementById(id);

if(!mainHtmlElement) {
    console.warn(`HTMl element id ${id} not found: will be built directly in body. Ouais.`);
    mainHtmlElement = document.body;
}

function fObj(obj) {
    const o = {};
    function rec(a, o) {
        o.html = {};
        o.children = {};
        for (const [k, v] of Object.entries(a)) {
            o.children[k] = {};
            rec(v, o.children[k]);
        }
    }
    rec(obj, o);
    return o;
}

const setDisplay = (o, value) => {
    o.html.dir.style.display = value;
    o.html.file.style.display = value;
};

const setDisplayRec = (o, value) => {
    if (!o.html.dir) return;
    setDisplay(o, value);
    for (const child of Object.values(o.children))
        setDisplayRec(child, value);
};

fetch('visible.json')
    .then(r => r.json())
    .then(j => buildTree(j, mainHtmlElement))
    .catch(console.error);

