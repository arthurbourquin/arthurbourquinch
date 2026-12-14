function op2Dadd(A,B) { return { x: A.x+B.x , y: A.y+B.y}; }
function op2Dsub(A,B) { return { x: A.x-B.x , y: A.y-B.y}; }
function op2DMult(A,B) { return { x: A.x*B.x , y: A.y*B.y}; }
function op2DDiv(A,B) { return { x: A.x/B.x , y: A.y/B.y}; }
function op2DScale(A,s) { return { x: A.x*s , y: A.y*s}; }

function transform2d(A,mtx) {
    const den = mtx[2][0]*A.x + mtx[2][1]*A.y + mtx[2][2];
    return {
        x: ( mtx[0][0]*A.x + mtx[0][1]*A.y + mtx[0][2] ) / den,
        y: ( mtx[1][0]*A.x + mtx[1][1]*A.y + mtx[1][2] ) / den
    };
}
function getTranslationMatrix(offset) {
    return [
        [ 1 , 0 , -offset.x ],
        [ 0 , 1 , -offset.y ],
        [ 0 , 0 ,         1 ]
    ];
}
function getScaleMatrix(scale) {
    return [
        [ scale ,     0 , 0 ],
        [     0 , scale , 0 ],
        [     0 ,     0 , 1 ]
    ];
}
function getRotationMatrix(angle) {
    const c = Math.cos(angle);
    const s = Math.sin(angle);
    return [
        [ c , -s , 0 ],
        [ s ,  c , 0 ],
        [ 0 ,  0 , 1 ]
    ];
}
function getSkewMatrix(x,y) {
    const tx = Math.tan(x);
    const ty = Math.tan(y);
    return [
        [  1 , tx , 0 ],
        [ ty ,  1 , 0 ],
        [  0 ,  0 , 1 ]
    ];
}
