'use strict';

// ---------- Constantes et état ----------

const PLOT_COLOR = [255, 195, 0];
const MAX_SAMPLES = 1e7;
const REDRAW_INTERVAL_MS = 40;

const $ = id => document.getElementById(id);
const canvas = $('graphCanvas');
const ctx = canvas.getContext('2d');

const view = { x: 0, y: 0, width: 5, height: 5 };
let plotFunction = Math.sin;
let zoomFactor;
let grab = null; // état au début d'un déplacement
let needsRedraw = true;

// ---------- Utilitaires ----------

const map = (v, fromMin, fromMax, toMin, toMax) =>
    (v - fromMin) * (toMax - toMin) / (fromMax - fromMin) + toMin;

const getRange = () => ({
    x: { min: view.x - view.width / 2, max: view.x + view.width / 2 },
    y: { min: view.y - view.height / 2, max: view.y + view.height / 2 },
});

// ---------- Dessin ----------

function drawPath(points) {
    ctx.beginPath();
    points.forEach(([x, y]) => ctx.lineTo(x, y));
}

function drawLine(x1, y1, x2, y2) {
    drawPath([[x1, y1], [x2, y2]]);
    ctx.stroke();
}

function drawArrow(color, points) {
    ctx.fillStyle = color;
    drawPath(points);
    ctx.fill();
}

function drawCoordinates(W, H, range) {
    const toPx = x => map(x, range.x.min, range.x.max, 0, W);
    const toPy = y => map(y, range.y.min, range.y.max, 0, H);
    const pt = t => (t / 200) * Math.max(W, H);

    ctx.save();

    // Axes
    if (range.x.min < 0 && range.x.max > 0) {
        const px = toPx(0);
        ctx.strokeStyle = 'seagreen';
        drawLine(px, 0, px, H - 1);
        drawArrow('seagreen', [
            [px, H - 1],
            [px - pt(3), H - 1 - pt(5)],
            [px + pt(3), H - 1 - pt(5)],
        ]);
    }
    if (range.y.min < 0 && range.y.max > 0) {
        const py = toPy(0);
        ctx.strokeStyle = 'tomato';
        drawLine(0, py, W - 1, py);
        drawArrow('tomato', [
            [W - 1, py],
            [W - 1 - pt(5), py - pt(3)],
            [W - 1 - pt(5), py + pt(3)],
        ]);
    }

    // Grille
    ctx.strokeStyle = '#fff';
    ctx.globalAlpha = 0.05;

    const verticalLine = x => drawLine(toPx(x), 0, toPx(x), H - 1);
    const horizontalLine = y => drawLine(0, toPy(y), W - 1, toPy(y));
    const getStep = ({ min, max }) => 10 ** Math.floor(Math.log10(max - min) - 1);
    const snap = (value, step) => Math.floor(value / step) * step;
    const repeat = (start, end, step, draw) => {
        for (let v = start; v < end; v += step) draw(v);
    };

    // même pas en x et en y : les cases de la grille restent carrées
    const step = Math.max(getStep(range.x), getStep(range.y));
    repeat(snap(range.x.min, step), range.x.max, step, verticalLine);
    repeat(snap(range.x.min, step * 10), range.x.max, step * 10, verticalLine);
    repeat(snap(range.y.min, step), range.y.max, step, horizontalLine);
    repeat(snap(range.y.min, step * 10), range.y.max, step * 10, horizontalLine);

    ctx.restore();
}

// Image séparée pour superposer la courbe à la grille avec transparence
function createPlotLayer(W, H, range, samples, contrast) {
    const layer = document.createElement('canvas');
    layer.width = W;
    layer.height = H;
    const layerCtx = layer.getContext('2d');
    const image = layerCtx.getImageData(0, 0, W, H);
    const hits = new Float32Array(W * H);
    const addHit = (col, row, weight) => {
        // hors largeur : ignoré (les lignes hors tableau le sont déjà)
        if (col >= 0 && col < W) hits[row * W + col] += weight;
    };

    const count = Math.min(samples, MAX_SAMPLES);
    for (let i = 0; i < count; i++) {
        try {
            const x = map(Math.random(), 0, 1, range.x.min, range.x.max);
            const y = plotFunction(x);
            // position relative aux centres des pixels
            const px = map(x, range.x.min, range.x.max, 0, W) - 0.5;
            const py = map(y, range.y.min, range.y.max, 0, H) - 0.5;
            const col = Math.floor(px);
            const row = Math.floor(py);
            const dx = px - col;
            const dy = py - row;

            // anticrénelage : répartition sur les 4 pixels voisins
            addHit(col, row, (1 - dx) * (1 - dy));
            addHit(col + 1, row, dx * (1 - dy));
            addHit(col, row + 1, (1 - dx) * dy);
            addHit(col + 1, row + 1, dx * dy);
        } catch {
            // la fonction de l'utilisateur a échoué pour ce x
        }
    }

    const max = hits.reduce((a, b) => Math.max(a, b), 0);
    hits.forEach((value, p) => {
        image.data.set([...PLOT_COLOR, Math.floor(255 * (value * contrast / max))], p * 4);
    });
    layerCtx.putImageData(image, 0, 0);
    return layer;
}

function draw() {
    // « definition » = nombre de pixels du plus grand côté
    const definition = parseInt($('definitionInput').value, 10);
    const scale = definition / Math.max(canvas.clientWidth, canvas.clientHeight);
    const W = Math.round(canvas.clientWidth * scale);
    const H = Math.round(canvas.clientHeight * scale);
    const contrast = parseFloat($('contrastInput').value);
    const samples = 10 ** parseInt($('samplingInput').value, 10);
    const range = getRange();

    canvas.width = W; // efface aussi le canvas
    canvas.height = H;
    try {
        drawCoordinates(W, H, range);
        ctx.drawImage(createPlotLayer(W, H, range, samples, contrast), 0, 0);
    } catch {
        // définition invalide : rien à dessiner
    }
    needsRedraw = false;
}

// ---------- Événements ----------

const requestRedraw = () => { needsRedraw = true; };

function updatePlotFunction() {
    const source = $('functionInput').value;
    const body = $('codeModeCheckbox').checked ? source : `return ${source};`;
    try {
        const candidate = new Function('x', body);
        const y = candidate(1);
        if (typeof y === 'number' && !Number.isNaN(y)) plotFunction = candidate;
    } catch {
        // saisie incomplète : on garde la fonction précédente
    }
    requestRedraw();
}

function updateZoomFactor() {
    const zoomForce = parseInt($('zoomForceInput').value, 10);
    zoomFactor = 2 ** (zoomForce - 3) + 1;
    requestRedraw();
}

const isGrabButton = e =>
    e.button === ($('modeSelect').value === 'mouseMMB' ? 1 : 0);

$('functionInput').addEventListener('input', updatePlotFunction);
$('zoomForceInput').addEventListener('input', updateZoomFactor);
$('contrastInput').addEventListener('input', requestRedraw);
$('contrastInput').addEventListener('dblclick', e => {
    e.target.value = 1;
    requestRedraw();
});
$('definitionInput').addEventListener('input', requestRedraw);
$('samplingInput').addEventListener('input', e => {
    $('samplingDisplay').innerText = '= ' + 10 ** parseInt(e.target.value, 10);
    requestRedraw();
});

// Zoom
canvas.addEventListener('wheel', e => {
    e.preventDefault();
    const zoom = e.deltaY > 0 ? zoomFactor : 1 / zoomFactor;
    view.width *= zoom;
    view.height *= zoom;
    requestRedraw();
});

// Déplacement
canvas.addEventListener('mousedown', e => {
    if (!isGrabButton(e)) return;
    const style = window.getComputedStyle(canvas);
    grab = {
        clientX: e.clientX,
        clientY: e.clientY,
        viewX: view.x,
        viewY: view.y,
        width: parseInt(style.width, 10),
        height: parseInt(style.height, 10),
    };
    requestRedraw();
});
canvas.addEventListener('mousemove', e => {
    if (!grab) return;
    view.x = grab.viewX - (e.clientX - grab.clientX) * view.width / grab.width;
    view.y = grab.viewY + (e.clientY - grab.clientY) * view.height / grab.height;
    requestRedraw();
});
canvas.addEventListener('mouseup', e => {
    if (!isGrabButton(e)) return;
    grab = null;
    requestRedraw();
});

// Redimensionnement : le centre et l'échelle à l'écran sont conservés
let lastSize = null;
new ResizeObserver(() => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    // au démarrage, le plus petit côté montre 5 unités
    const last = lastSize ?? { width: Math.min(width, height), height: Math.min(width, height) };
    view.width *= width / last.width;
    view.height *= height / last.height;
    lastSize = { width, height };
    requestRedraw();
}).observe(canvas);

// ---------- Split screen ----------

const workspace = $('workspace');
const splitter = $('splitter');
const isSideBySide = () => $('layoutSelect').value === 'row';

function setSplit(ratio) {
    const clamped = Math.min(0.9, Math.max(0.1, ratio));
    $('codePane').style.flexBasis = 100 * clamped + '%';
}

function updateLayout() {
    workspace.classList.toggle('side-by-side', isSideBySide());
    setSplit(isSideBySide() ? 0.35 : 0.2);
}

$('layoutSelect').addEventListener('input', updateLayout);
splitter.addEventListener('pointerdown', e => {
    e.preventDefault();
    splitter.setPointerCapture(e.pointerId);
});
splitter.addEventListener('pointermove', e => {
    if (!splitter.hasPointerCapture(e.pointerId)) return;
    const rect = workspace.getBoundingClientRect();
    setSplit(isSideBySide()
        ? (e.clientX - rect.left) / rect.width
        : (e.clientY - rect.top) / rect.height);
});

// ---------- Initialisation ----------

// disposition selon le format de la fenêtre : paysage = gauche / droite
$('layoutSelect').value = window.innerWidth > window.innerHeight ? 'row' : 'column';
updateLayout();
$('modeSelect').value = 'trackpad';
$('zoomForceInput').value = -3;
updateZoomFactor();

setInterval(() => {
    if (needsRedraw) draw();
}, REDRAW_INTERVAL_MS);