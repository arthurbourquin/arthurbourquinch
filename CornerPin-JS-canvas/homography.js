// points placement
//  D C
//  A B

function computeHomography( from , to ) {
    const fAx = from[0].x, fAy = from[0].y; // bottom left
    const fBx = from[1].x, fBy = from[1].y; // bottom right
    const fCx = from[2].x, fCy = from[2].y; // top right
    const fDx = from[3].x, fDy = from[3].y; // top left

    const tAx = to[0].x, tAy = to[0].y; // bottom left
    const tBx = to[1].x, tBy = to[1].y; // bottom right
    const tCx = to[2].x, tCy = to[2].y; // top right
    const tDx = to[3].x, tDy = to[3].y; // top left

    const A = [
        // point A relative equations
        [ fAx , fAy ,   1 ,   0 ,   0 ,   0 , -tAx*fAx , -tAx*fAy ],
        [   0 ,   0 ,   0 , fAx , fAy ,   1 , -tAy*fAx , -tAy*fAy ],
        // point B relative equations
        [ fBx , fBy ,   1,    0 ,   0 ,   0 , -tBx*fBx , -tBx*fBy ],
        [   0 ,   0 ,   0 , fBx , fBy ,   1 , -tBy*fBx , -tBy*fBy ],
        // point C relative equations
        [ fCx , fCy ,   1 ,   0 ,   0 ,   0 , -tCx*fCx , -tCx*fCy ],
        [   0 ,   0 ,   0 , fCx , fCy ,   1 , -tCy*fCx , -tCy*fCy ],
        // point D relative equations
        [ fDx , fDy ,   1,    0 ,   0 ,   0 , -tDx*fDx , -tDx*fDy ],
        [   0 ,   0 ,   0 , fDx , fDy ,   1 , -tDy*fDx , -tDy*fDy ],
    ];

    const b = [tAx,tAy,tBx,tBy,tCx,tCy,tDx,tDy];

    // equation system Ab = h
    const h = solveGaussJordan(A,b);
    h.push(1); // h33 = 1

    return [
        [ h[0] , h[1] , h[2] ],
        [ h[3] , h[4] , h[5] ],
        [ h[6] , h[7] , h[8] ]
    ];
}

function computeNormalizedHomography( from , to ) {
    function getCenter(points) {
        const [A,B,C,D] = points;
        return {
            x: (A.x + B.x + C.x + D.x) / 4,
            y: (A.y + B.y + C.y + D.y) / 4
        }
    }
    function getHartleyScale(points) {
        const [A,B,C,D] = points;
        const averageDist = (
            Math.sqrt(A.x*A.x + A.y*A.y) + 
            Math.sqrt(B.x*B.x + B.y*B.y) + 
            Math.sqrt(C.x*C.x + C.y*C.y) + 
            Math.sqrt(D.x*D.x + D.y*D.y) ) / 4;
        if(averageDist !== 0)
            return Math.SQRT2 / averageDist;
        else
            return 1;
    }
    function transformPoints(points,matrix) {
        return points.map(p => transform2d(p,matrix));
    }

    // Normalization
    let fromN = [];
    const fCenter = getCenter(from);
    const fT = getTranslationMatrix({ x: -fCenter.x , y: -fCenter.y });
    fromN = transformPoints(from,fT);
    const fScale = getHartleyScale(fromN);
    const fS = getScaleMatrix(fScale);
    fromN = transformPoints(fromN,fS);
    let toN = [];
    const tCenter = getCenter(to);
    const tT = getTranslationMatrix({ x: -tCenter.x , y: -tCenter.y });
    toN = transformPoints(to,tT);
    const tScale = getHartleyScale(toN);
    const tS = getScaleMatrix(tScale);
    toN = transformPoints(toN,tS);

    // Homography
    const hMatN = computeHomography( fromN , toN );

    // Denormalization: H = T_dst⁻¹ * S_dst⁻¹ * H_n * S_src * T_src
    tT_ = invertMatrix(tT);
    tS_ = invertMatrix(tS);
    let hMat = matMult(tT_,tS_);
    hMat = matMult(hMat,hMatN);
    hMat = matMult(hMat,fS);
    hMat = matMult(hMat,fT);

    return hMat;
}