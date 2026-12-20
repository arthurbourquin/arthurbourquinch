
function drawBackground() {

    const px = cm => 300 * cm / 2.54;
    const pt = size => size * 300 / 72;

    const [W, H, h] = [2480, 3508, 2 / 11];
    const [W1, H1] = [W, Math.floor(H * h)];
    const [W2, H2] = [W, Math.floor(H * (1 - h))];
    const VA = px(29.7 * 2 / 11);

    const cvs = document.getElementById("canvas");
    [cvs.width, cvs.height] = [W, H];
    const ctx = cvs.getContext("2d");
    const cvs1 = document.createElement("canvas");
    [cvs1.width, cvs1.height] = [W1, H1];
    const cvs2 = document.createElement("canvas");
    [cvs2.width, cvs2.height] = [W2, H2];

    function drawCvs(cvs, col1, col2, offset=[0, 0]) {
        const [w, h] = [cvs.width, cvs.height];
        const ctx = cvs.getContext("2d");
        ctx.fillStyle = col1;
        ctx.fillRect(0, 0, cvs.width, cvs.height);

        ctx.fillStyle = col2;
        const [dx, dy] = offset;

        let gap = 200;
        for(let y = dy % gap; y < h; y += gap)
            for(let x = dx % gap; x < w; x += gap) {
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        gap = 40;
        for(let y = dy % gap; y < h; y += gap)
            for(let x = dx % gap; x < w; x += gap) {
                ctx.beginPath();
                ctx.arc(x, y, 1, 0, Math.PI * 2);
                ctx.fill();
            }
        ctx.strokeStyle = col2;
        ctx.lineWidth = 1;
        gap = 430;
        let [sx, sy] = [dx + 32, dy + 47];
        for(let x = sx % gap; x < w; x += gap) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
        }
        for(let y = sy % gap; y < h; y += gap) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
        }
        sx += 10; sy += 10;
        for(let y = sy % gap; y < h; y += gap)
            for( x = sx % gap; x < w; x += gap) {
                ctx.fillRect(x, y, 16, 7);
                ctx.fillRect(x, y, 7, 16);
            }
        function ellipse(x, y, w, h, a) {
            ctx.beginPath(); ctx.ellipse(px(x)+dx, px(y)+dy, px(w), px(h), Math.PI * a / 180, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.lineWidth = 2;
        ellipse(2, 1, 10, 3, -23);
        ellipse(25, 5, 8, 15, 45);
        ellipse(0, 34, 30, 15, 50);
        ellipse(15, 15, 10, 10, 0);
    }

    drawCvs(cvs1, "#333333", "#444444");
    drawCvs(cvs2, "#ffc300", "#ffa000", [px(7), px(0)]);

    ctx.drawImage(cvs1, 0, 0);
    ctx.drawImage(cvs2, 0, H1);
}
drawBackground()




// Change avatar
const avatar = document.getElementById("photoArthur");
let avatarIndex = 0;
const avatarnames = ["Arthur", "ArthurB", "ArthurC"];
avatar.addEventListener("click", () => {
    avatarIndex = (avatarIndex + 1) % avatarnames.length;
    avatar.src =
        "https://raw.githubusercontent.com/arthurbourquin/ouais-les-medias/refs/heads/main/" +
        avatarnames[avatarIndex] + ".jpg";
});

// change theme (color/print)
let isColorTheme = true;
const print_Div = document.getElementById("print_Div");
print_Div.addEventListener("click", () => {
    isColorTheme = !isColorTheme;
    if(isColorTheme) {
        document.getElementById("canvas").style.display = "flex";
        print_Div.innerHTML = "version<br>imprimable";
    } else {
        document.getElementById("canvas").style.display = "none";
        print_Div.innerHTML = "version<br>couleur";
    }
});
print_Div.innerHTML = "version<br>imprimable";
