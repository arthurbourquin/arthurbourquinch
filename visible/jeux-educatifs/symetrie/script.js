'use strict';

/* ================= Configuration (modifiable à la main) ================= */
const CONFIG = {
  symTable: null,
  transforms: {
    ' ': { flip: [0, 0], active: true, icon: '●', title: 'à l’endroit' },
    'x': { flip: [1, 0], active: true, icon: '↔', title: 'miroir horizontal (x)' },
    'y': { flip: [0, 1], active: true, icon: '↕', title: 'miroir vertical (y)' },
    'r': { flip: [1, 1], active: true, icon: '⟲', title: 'doublemiroir,demi-tour(r)' },
  },
  charsets: {
    min: { label: 'abc', active: true, chars: 'abcdefghijklmnopqrstuvwxyz' },
    cap: { label: 'ABC', active: true, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' },
    dig: { label: '123', active: true, chars: '0123456789' },
  },
  font: { family: 'Playwrite NG Modern, cursive', weight: 400 },
  palettes: [
    { page: '#ffd23f', card: '#fff3b0', letter: '#7b2ff7' },
    { page: '#3bc4ff', card: '#d6f3ff', letter: '#ff6b00' },
    { page: '#ff8a1f', card: '#ffe3c2', letter: '#1d4ed8' },
    { page: '#9b5de5', card: '#ecdcff', letter: '#e6007e' },
    { page: '#f15bb5', card: '#ffd9ef', letter: '#0077b6' },
    { page: '#4361ee', card: '#dbe4ff', letter: '#ff6b00' },
  ]
};

const INK = '#2b1b3d', OK = '#1fbf5b', KO = '#e63946';

const $ = id => document.getElementById(id);
const Ok = Object.keys, Ov = Object.values, Oe = Object.entries;

/* ================= Etat ================= */
const canvas = $('canvas'), ctx = canvas.getContext('2d');
const S = 320, dpr = window.devicePixelRatio || 1;
canvas.width = canvas.height = S * dpr;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

let current = null, revealed = false, anim = 0;

/* ================= Logique ================= */

function symLetter(c, t) {
  if (t === ' ') {return c;}
  const r = (symTable[c] || {})[t];
  return r && r.trim() ? r : null;
}

function next() {
  cancelAnimationFrame(anim);
  const chars =
      Object.values(CONFIG.charsets)
      .filter(cs => cs.active)
      .map(cs => cs.chars)
      .join('');
  const trans =
    Object.entries(CONFIG.transforms)
    .filter(([k, v]) => v.active)
    .map(([k, v]) => k);

  const pairs = [];
  const existing = [];
  const nonExisting = [];
  for (const c of chars)
    for (const t of trans)
      if(symLetter(c, t) !== null)
        existing.push({c, t});
      else
        nonExisting.push({c, t});
  const pool = existing.length && nonExisting.length
    ? (Math.random() < 0.5 ? existing : nonExisting)
    : pairs;
  const pick = pool[Math.floor(Math.random() * pool.length)];

  const pal = CONFIG.palettes[Math.floor(Math.random() * CONFIG.palettes.length)];
  current = {
    c: pick.c,
    t: pick.t,
    pal,
    tilt: (Math.random() - 0.5) * 0.28,
    symLetters: Ok(CONFIG.transforms).map(t => symLetter(pick.c, t))
  };
  revealed = false;
  $('revealBtn').disabled = false;
  $('stage').dataset.state = '';
  document.documentElement.style.setProperty('--page', pal.page);
  canvas.style.backgroundColor = pal.card;
  canvas.setAttribute('aria-label', 'Lettre à reconnaître');
  draw(0);
}

function reveal() {
  if (!current || revealed) {return;}
  revealed = true;
  $('revealBtn').disabled = true;
  $('stage').dataset.state = current.symLetters[current.t] !== null ? 'ok' : 'ko';
  canvas.style.backgroundColor = '#fffdf7';
  canvas.setAttribute(
    'aria-label',
    'Réponse : les quatre positions de la lettre',
  );
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {return draw(1);}
  const t0 = performance.now();
  (function step(now) {
    const k = Math.min(1, (now - t0) / 500);
    draw(k);
    if (k < 1) {anim = requestAnimationFrame(step);}
  })(t0);
}

/* ================= Dessin ================= */
const lerp = (a, b, p) => a + (b - a) * p;
const M = 10,
  G = 10,
  C = (S - 2 * M - G) / 2; // marge, écart et côté d’une case
const center = (f) => [M + C / 2 + f[0] * (C + G), M + C / 2 + f[1] * (C + G)];

function glyph(cx, cy, size, c, flip, tilt, fill) {
  ctx.save();
  ctx.font = `${CONFIG.font.weight} ${size}px ${CONFIG.font.family}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const m = ctx.measureText(c); // on centre le dessin de la lettre, pas sa boîte de texte
  const dy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  const dx = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2;
  ctx.translate(cx, cy);
  ctx.rotate(tilt);
  ctx.scale(flip[0] ? -1 : 1, flip[1] ? -1 : 1);
  ctx.lineWidth = size * 0.09;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;
  ctx.strokeText(c, dx, dy);
  ctx.fillStyle = fill;
  ctx.fillText(c, dx, dy);
  ctx.restore();
}

// Pastille ✓ (la forme existe) ou ✗ (elle n’existe pas) : la forme du signe aide aussi les daltoniens.
function badge(x, y, ok) {
  ctx.beginPath();
  ctx.arc(x, y, 16, 0, Math.PI * 2);
  ctx.fillStyle = ok ? OK : KO;
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  if (ok) {
    ctx.moveTo(x - 7, y);
    ctx.lineTo(x - 2, y + 6);
    ctx.lineTo(x + 8, y - 6);
  } else {
    ctx.moveTo(x - 6, y - 6);
    ctx.lineTo(x + 6, y + 6);
    ctx.moveTo(x + 6, y - 6);
    ctx.lineTo(x - 6, y + 6);
  }
  ctx.stroke();
}

// p = 0 : une seule grande lettre. p = 1 : le carré des 4 positions, la lettre tirée au sort retrouve sa case.
function draw(p) {
  const c = current;
  ctx.clearRect(0, 0, S, S);
  if (!p)
  {return glyph(
    S / 2,
    S / 2,
    S * 0.52,
    c.ch,
    CONFIG.transforms[c.t].flip,
    c.tilt,
    c.pal.letter,
  );}

  const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
  c.symLetters.forEach((res, i) => {
    const f = CONFIG.transforms[i].flip,
      [cx, cy] = center(f),
      ok = res !== null,
      shown = i === c.t;
    ctx.globalAlpha = e;
    ctx.beginPath();
    ctx.roundRect(cx - C / 2, cy - C / 2, C, C, 24);
    ctx.fillStyle = ok ? '#d8f8e4' : '#ffdadd';
    ctx.fill();
    ctx.lineWidth = shown ? 9 : 4;
    ctx.strokeStyle = ok ? OK : KO;
    ctx.stroke();
    if (!shown) {glyph(cx, cy, C * 0.56, c.ch, f, 0, c.pal.letter);}
    badge(cx + C / 2 - 26, cy - C / 2 + 26, ok);
    if (ok && i && res !== c.ch) {
      // la lettre que cette forme représente
      ctx.font = `700 30px ${CONFIG.font.family}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = INK;
      ctx.fillText(res, cx + C / 2 - 26, cy + C / 2 - 26);
    }
    ctx.globalAlpha = 1;
  });
  const [cx, cy] = center(CONFIG.transforms[c.t].flip);
  glyph(
    lerp(S / 2, cx, e),
    lerp(S / 2, cy, e),
    lerp(S * 0.52, C * 0.56, e),
    c.ch,
    CONFIG.transforms[c.t].flip,
    lerp(c.tilt, 0, e),
    c.pal.letter,
  );
}

/* ================= Démarrage ================= */
async function init() {
  try {
    const r = await fetch('./symetries.json');
    if (!r.ok) {throw new Error(r.status);}
    const json = await r.json();
    symTable = json[CONFIG.defaultTable];
  } catch (e) {
    console.warn(e)
    return;
  }
  await document.fonts.load(`${CONFIG.font.weight} 100px ${CONFIG.font.family}`, 'a');

  $('revealBtn').addEventListener('click', reveal);
  $('nextBtn').addEventListener('click', next);
  document.querySelector('.settings').addEventListener('change', () => {
    save();
    next();
  });
  document.addEventListener('keydown', (e) => {
    if (e.code === 'Space' && e.target === document.body) {
      e.preventDefault();
      revealed ? next() : reveal();
    }
  });
  next();
}

init();
