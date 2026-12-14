function isMatrix(mtx) {
    if(!Array.isArray(mtx) || mtx.length === 0)
        return false;
    if(!Array.isArray(mtx[0]) || mtx[0].length === 0)
        return false;
    const width = mtx[0].length;
    for(let i = 0; i < mtx.length; i++) {
        if(!Array.isArray(mtx[i]) || mtx[i].length !== width)
            return false;
        for(let j = 0; j < width; j++)
            if(typeof(mtx[i][j]) !== "number")
                return false;
    }
    return true;
}

function matricesCompatibility(m1,m2) {
    const result = {};
    result.m1 = {};
    result.m1.isMatrix = isMatrix(m1);
    if(result.m1.isMatrix) {
        result.m1.row = m1.length;
        result.m1.col = m1[0].length;
    }
    result.m2 = {};
    result.m2.isMatrix = isMatrix(m2);
    if(result.m2.isMatrix) {
        result.m2.row = m2.length;
        result.m2.col = m2[0].length;
    }
    if(result.m1.isMatrix && result.m2.isMatrix) {
        result.additive = 
            result.m1.row === result.m2.row &&
            result.m1.col === result.m2.col;
        result.multiplicative = result.m1.col === result.m2.row;
    }
    return result;
}

function transpose(m) {
    if(!isMatrix(m)) return undefined;
    const result = structuredClone(m);
    const length = m[0].length;
    for(let i = 0; i < m.length; i++) {
        if(m[i].length !== length) return undefined;
        for(let j = 0; j < m.length; j++)
            result[i][j] = m[j][i];
    }
    return result;
}

function det2(m2x2) {
    if(!isMatrix(m2x2)) return undefined;
    const a = m2x2[0][0], b = m2x2[0][1];
    const c = m2x2[1][0], d = m2x2[1][1];
    return a*d - b*c;
}

function det3(m3x3) {
    if(!isMatrix(m3x3)) return undefined;
    const a = m3x3[0][0], b = m3x3[0][1], c = m3x3[0][2];
    const d = m3x3[1][0], e = m3x3[1][1], f = m3x3[1][2];
    const g = m3x3[2][0], h = m3x3[2][1], i = m3x3[2][2];
    const A = e*i - h*f;
    const B = d*i - g*f;
    const C = d*h - g*e;
    return a*A - b*B + c*C;
}

function det(m) {
    if(!isMatrix(m)) return undefined;
    if(m.length !== m[0].length) return undefined;
    if(m.length === 1) return m[0][0]
    let result = 0;
    for(let i = 0; i < m.length; i++) {
        const sub_m = structuredClone(m);
        sub_m.splice(0,1);
        sub_m.forEach(row => row.splice(i,1));
        let sign = i % 2 === 0 ? 1 : -1;
        result += m[0][i] * sign * det(sub_m);
    }
    return result;
}

function invertMatrix(m) {
    if(!isMatrix(m)) return undefined;
    const d = det(m);
    if (Math.abs(d) < 1e-10) return undefined;
    const n = m.length;
    const cof = Array.from({length: n}, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
            const sub_m = m
                .filter((_, row) => row !== i)
                .map(row => row.filter((_, col) => col !== j));
            cof[i][j] = ((i + j) % 2 === 0 ? 1 : -1) * det(sub_m);
        }
    }
    const inv = transpose(cof).map(row => row.map(x => x / d));
    return inv;
}

function matScale(mtx,factor) {
    if(!isMatrix(mtx) || typeof(factor) !== "number") return false;
    return mtx.map(row => row.map(e => e * factor));
}

function matAddOrSub(m1,m2,mode) {
    if(!matricesCompatibility(m1,m2).additive) return undefined;
    const m3 = [];
    for(let i = 0; i < m1.length; i++) {
        if(m1[i].length !== m2[i].length) return undefined;
        const row = [];
        for(let j = 0; j < m1[i].length; j++)
            if(mode === "add")
                row.push(m1[i][j] + m2[i][j]);
            else if(mode === "sub")
                row.push(m1[i][j] - m2[i][j]);
            else
                return undefined;
        m3.push(row);
    }
    return m3;
}
function matAdd(m1,m2) { return matAddOrSub(m1,m2,"add") }
function matSub(m1,m2) { return matAddOrSub(m1,m2,"sub") }

function matMult( m1 , m2) {
    if(!matricesCompatibility(m1,m2).multiplicative) return undefined;
    if(m1[0].length !== m2.length) return undefined;
    const m3 = [];
    for(let row = 0; row < m1.length; row++) {
        m3[row] = [];
        for(let col = 0; col < m2[0].length; col++) {
            m3[row][col] = 0
            for(let i = 0; i < m1[0].length; i++)
                m3[row][col] += m1[row][i] * m2[i][col];
        }
    }
    return m3;
}