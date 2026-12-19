async function main() {

    function resizeCanvas() {
        W = canvas.width = window.innerWidth;
        H = canvas.height = window.innerHeight;
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'black';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    function update() {
        time += 10 / 1000;
        var animeScale = (Math.sin(time / 2) / 5 + 1);
        let ox,oy,w,h;
        const ratio = W/H;
        if(ratio<1) {
            ox = -(H-W)/2;
            oy = 0;
            w = H;
            h = H;
        } else {
            ox = 0;
            oy = -(W-H)/2;
            w = W;
            h = W;
        }

        ctx.save();
        ctx.translate(W/2, H/2);
        ctx.scale(animeScale, animeScale);
        ctx.rotate(time / 10);
        ctx.translate(-W/2, -H/2);

        ctx.globalAlpha = 0.04;
        ctx.drawImage(img, ox, oy, w, h);

        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.5;
        ctx.drawImage(img, ox, oy, w, h);

        ctx.restore();
    }

    let time = 0;
    const id = document.currentScript.dataset.elm;
    const canvas = document.getElementById(id);
    const ctx = canvas.getContext('2d');
    let [W,H] = [canvas.width,canvas.height];
    let img = new Image();
    img.src = 'https://www.arthurbourquin.ch/OuaisLesMedias/StarsSquare.png';

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    setInterval(update, 40);
}
main();