async function main() {

    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const i = new Image();
            i.crossOrigin = 'anonymous'; // nécessaire seulement si tu utilises getImageData
            i.onload = () => resolve(i);
            i.onerror = reject;
            i.src = src;
        });
    }

    function prepareImage(img) {
        const cvs = document.createElement('canvas');
        const W = cvs.width = img.naturalWidth;
        const H = cvs.height = img.naturalHeight;
        const ctx = cvs.getContext('2d');

        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, W, H);
        const data = imageData.data;

        const _r = v => v;
        const _g = v => v;
        const _b = v => Math.max(v - 12, 0) + 2;

        const lr = new Uint8ClampedArray(256);
        const lg = new Uint8ClampedArray(256);
        const lb = new Uint8ClampedArray(256);
        for (let v = 0; v < 256; v++) {
            lr[v] = _r(v);
            lg[v] = _g(v);
            lb[v] = _b(v);
        }

        for (let i = 0; i < data.length; i += 4) {
            data[i + 0] = lr[data[i + 0]];
            data[i + 1] = lg[data[i + 1]];
            data[i + 2] = lb[data[i + 2]];
        }

        ctx.putImageData(imageData, 0, 0);
        return cvs;
    }

    function resizeCanvas() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function update() {
        time += 10 / 1000;
        const animeScale = Math.sin(time / 2) / 5 + 1.2;
        let ox, oy, w, h;
        const ratio = W / H;
        if (ratio < 1) {
            ox = -(H - W) / 2;
            oy = 0;
            w = H;
            h = H;
        } else {
            ox = 0;
            oy = -(W - H) / 2;
            w = W;
            h = W;
        }

        // dim
        ctx.globalCompositeOperation = 'difference';
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = '#020202';
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'difference';
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, w, h);

        // add
        ctx.save();
        ctx.translate(W / 2, H / 2);
        ctx.scale(animeScale, animeScale);
        ctx.rotate(time / 10);
        ctx.translate(-W / 2, -H / 2);

        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 1;
        ctx.drawImage(sprite, ox, oy, w, h);

        ctx.restore();
    }

    let time = 0;
    const id = document.currentScript.dataset.elm;
    const canvas = document.getElementById(id);
    const ctx = canvas.getContext('2d');
    let [W, H] = [canvas.width, canvas.height];

    const img = await loadImage('https://raw.githubusercontent.com/arthurbourquin/ouais-les-medias/refs/heads/main/StarsSquare.png');
    const sprite = prepareImage(img);

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    setInterval(update, 40);
}
main();