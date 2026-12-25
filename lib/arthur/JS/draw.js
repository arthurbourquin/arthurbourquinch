// MARK: CANVAS WRAPPER

class CanvasWrapper {
    static index = 0;
    constructor(width, height, parent) {
        this.index = CanvasWrapper.index++;
        this.canvas = document.createElement('canvas');
        this.canvas.width = width;
        this.canvas.height = height;
        this.parent = typeof parent === 'string'
            ? document.getElementById(parent)
            : parent;
        this.parent.appendChild(this.canvas);
        this.ctx = this.canvas.getContext('2d');

        this.imageData = null;
        this.data = null;
        this. buf32 = null;
        this.pull();
    }

    get W() { return this.canvas.width; }
    get H() { return this.canvas.height; }

    col(color) {
        if (color.startsWith('#')) return color;
        const [base, alpha] = color.split('_');
        if(alpha && alpha.length !== 2 && /[0-9abcdef]/g.test(alpha))
            throw new Error(`invalid alpha value: ${alpha}`);
        const TOHM_COLORS = {
            tblack:      '#000000',
            tdark:       '#222222',
            tdarker:     '#191919',
            tlight:      '#dddddd',
            tlighter:    '#dfdfdf',
            twhite:      '#ffffff',
            tyellow:     '#ffc300',
            tbrown:      '#7a4b38',
            tred:        '#e83b30',
            torange:     '#f16d20',
            tlightgreen: '#67ae40',
            tdarkgreen:  '#1b7e4e',
            tcyan:       '#30bcd1',
            tblue:       '#424dec',
            tpurple:     '#a161cb',
            tpink:       '#ea498b',
        };
        const hex = (TOHM_COLORS[base] ?? base) + (alpha ? alpha.padStart(2, '0') : '');
        return hex;
    }

    mid(A, B) { return A.map((v, i) => (v + B[i]) / 2); }
    center(points) { return [
            points.map(p => p[0]).reduce((acc, v) => acc + v, 0) / points.length,
            points.map(p => p[1]).reduce((acc, v) => acc + v, 0) / points.length]}
    add(A, B) { return A.map((v, i) => v + B[i]); }
    sub(A, B) { return A.map((v, i) => v - B[i]); }
    mul(A, B) { return A.map((v, i) => v * B[i]); }
    div(A, B) { return A.map((v, i) => v / B[i]); }
    mod(A, B) { return A.map((v, i) => v % B[i]); }

    pull() {
        this.imageData = this.ctx.getImageData(0, 0, this.W, this.H);
        this.data = this.imageData.data;
        this.buf32 = new Uint32Array(this.data);
    }

    push() {
        this.ctx.putImageData(this.imageData, 0, 0);
    }

    // MARK: Shape

    fill(color) {
        this.ctx.fillStyle = this.col(color);
        this.ctx.fillRect(0, 0, this.W, this.H);
    }

    polyReg(pos, sides, radius, angleRad=null) {
        const x = i => pos[0] + radius * Math.cos(Math.PI * 2 * i / sides + angleRad);
        const y = i => pos[1] + radius * Math.sin(Math.PI * 2 * i / sides + angleRad);
        this.ctx.beginPath();
        this.ctx.moveTo(x(0), y(0));
        for(let i = 1; i < sides; i ++)
            this.ctx.lineTo(x(i), y(i));
        this.ctx.closePath();
    }

    poly(poss) {
        this.ctx.beginPath();
        this.ctx.moveTo(...poss[0])
        for(let i = 1; i < poss.length; i++)
            this.ctx.lineTo(...poss[i])
        this.closePath();
    }

    cogwheel(pos, teeth, r, R, angleRad=0) {
        const seg = teeth * 4;
        const x = (i, r) => pos[0] + r * Math.cos(Math.PI * 2 * i / seg + angleRad);
        const y = (i, r) => pos[1] + r * Math.sin(Math.PI * 2 * i / seg + angleRad);
        this.ctx.beginPath();
        this.ctx.moveTo(x(0), y(0));
        for(let i = 1; i < seg; i ++) {
            const _r = i % 4 <= 1 ? r : R;
            this.ctx.lineTo(x(i, _r), y(i, _r));
        }
        this.ctx.closePath();
    }

    dot(pos, radius, color) {
        color = this.col(color);
        this.ctx.beginPath();
        this.ctx.arc(pos[0], pos[1], radius, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.fill();
    }

    circle(pos, radius, strokeStyle, lineWidth) {
        color = this.col(color);
        this.ctx.beginPath();
        this.ctx.arc(pos[0], pos[1], radius, 0, Math.PI * 2);
        this.ctx.strokeStyle = strokeStyle;
        this.ctx.lineWidth = lineWidth;
        this.ctx.stroke();
    }

    line(from, to, color, lineWidth) {
        color = this.col(color);
        this.ctx.beginPath();
        this.ctx.moveTo(...from);
        this.ctx.lineTo(...to);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = lineWidth;
        this.ctx.stroke();
    }

    arrow(from, to, color, lineWidth, headSize=null) {
        color = this.col(color);
        const [dx, dy] = this.sub(to, from);
        const a = Math.atan2(dy, dx);
        const r = headSize ?? thickness * 3;
        const len = Math.hypot(dx, dy);
        const u = [dx, dy].map(r * d / len);
        const lineEnd = this.sub(to, u);
        this.line(from, lineEnd, color, lineWidth);
        this.polyReg(lineEnd, 3, headSize, a);
    }

    updateFont(family, size, weight, style) {
        this.ctx.font = `${style} ${weight} ${size}px ${family}`;
    }

    // MARK: Color

    invert(mode='rgb') {
        const chan =
            ['r', 'g', 'b', 'a']
            .map((c, i) => mode.includes(c) ? i : null)
            .filter(v => v !== null);
        if(chan.length === 0) return
        this.pull()
        for(const c of chan)
            for(let i = c; i < this.data.length; i += 4)
                this.data[i] = 255 - this.data[i];
        this.push();
    }

}



// MARK: MATH CANVAS

class MathCanvas extends CanvasWrapper {
    constructor(...args) {
        super(...args);

        this.GREEK = {
            _alpha: 'α', _beta: 'β', _gamma: 'γ', _delta: 'δ',
            _epsilon: 'ε', _zeta: 'ζ', _eta: 'η', _theta: 'θ',
            _iota: 'ι', _kappa: 'κ', _lambda: 'λ', _mu: 'μ',
            _nu: 'ν', _xi: 'ξ', _omicron: 'ο', _pi: 'π',
            _rho: 'ρ', _sigma: 'σ', _tau: 'τ', _upsilon: 'υ',
            _phi: 'φ', _chi: 'χ', _psi: 'ψ', _omega: 'ω',

            _Alpha: 'Α', _Beta: 'Β', _Gamma: 'Γ', _Delta: 'Δ',
            _Epsilon: 'Ε', _Zeta: 'Ζ', _Eta: 'Η', _Theta: 'Θ',
            _Iota: 'Ι', _Kappa: 'Κ', _Lambda: 'Λ', _Mu: 'Μ',
            _Nu: 'Ν', _Xi: 'Ξ', _Omicron: 'Ο', _Pi: 'Π',
            _Rho: 'Ρ', _Sigma: 'Σ', _Tau: 'Τ', _Upsilon: 'Υ',
            _Phi: 'Φ', _Chi: 'Χ', _Psi: 'Ψ', _Omega: 'Ω',
        };
    }

    lPoint(letter, pos, color='tlight') {
        color = this.col(color);
        const text = letter.startsWith('_') ? this.GREEK[letter] : letter;
        this.ctx.save();
        this.ctx.font = '14px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.translate(...pos);
        this.ctx.lineWidth = 4;
        this.ctx.strokeStyle = '#000';
        this.ctx.lineCap = this.ctx.lineJoin = 'round'
        this.ctx.strokeText(text, 0, 0);
        this.ctx.fillStyle = color;
        this.ctx.fillText(text, 0, 0);
        this.ctx.restore();
    }
}
