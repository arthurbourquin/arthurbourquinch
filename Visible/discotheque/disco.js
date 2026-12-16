const r = fetch('./disco.json');
console.log(r.resolve);
if(!r) throw new Error("pas de fichier ou quoi ?");
r.resolve = () => {
    console.log("r is resolved")
    const THEQUE = r.json();
    THEQUE.resolve = () => {
        build(THEQUE);
    }
};
console.log(r.resolve);
r.resolve();

async function e(type, innerHTML, parent, style) {
    const elm = document.createElement(type);
    if(innerHTML) elm.innerHTML = innerHTML;
    if(parent) parent.appendChild(elm);
    Object.assign(elm.style, style);
}

async function newAlbumDiv(name, parent) {
    return e("div", name, parent);
}

async function newArtistDiv(name, albums, parent) {
    const ctn = e("div", null, parent, {
        fontWeight: "700"
    });
}

function build(theque) {
    for(const [artist, albums] of Object.entries(THEQUE))
        newAlbumDiv(artist, albums, document.body);
}
