function bilinear(bl,br,tr,tl,wu,wv) {
    bl *= (1-wu) * (1-wv);
    br *=  (wu)  * (1-wv);
    tr *=  (wu)  *  (wv) ;
    tl *= (1-wu) *  (wv) ;
    return bl + br + tr + tl;
}

function cornerPin(canvasSourceImage,canvasDestinationImage,pins) {
    const ctxSrcImg = canvasSourceImage.getContext('2d');
    const ctxDestImg = canvasDestinationImage.getContext('2d');
    const W = canvasSourceImage.width;
    const H = canvases.srcImg.height;
    
    const srcImgData = ctxSrcImg.getImageData(0, 0, W, H);
    const destImageData = ctxDestImg.createImageData(W, H);
    const srcData = srcImgData.data;
    const destData = destImageData.data;
    
    let Hmat = computeNormalizedHomography(pins.from, pins.to);
    Hmat = invertMatrix(Hmat);
    if (!Hmat) return;

    for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
            const uv = transform2d({x:x,y:y}, Hmat);
            const [u, v] = [uv.x,uv.y];
            if (u < 0 || u >= W - 1 || v < 0 || v >= H - 1)
                continue;  // pixel out of bounds
            const u_ = Math.floor(u);
            const v_ = Math.floor(v);
            const wu = u - u_;
            const wv = v - v_;
            const idx_bl = ( (v_  ) * W + (u_  ) ) * 4;
            const idx_tl = ( (v_+1) * W + (u_  ) ) * 4;
            const idx_tr = ( (v_+1) * W + (u_+1) ) * 4;
            const idx_br = ( (v_  ) * W + (u_+1) ) * 4;

            // Destination index
            const destIdx = (y * W + x) * 4;
            
            // Interpolation pour chaque canal (R, G, B, A)
            for (let c = 0; c < 4; c++) {
                const tl = srcData[idx_tl + c];
                const tr = srcData[idx_tr + c];
                const bl = srcData[idx_bl + c];
                const br = srcData[idx_br + c];
                destData[destIdx + c] = bilinear(bl,br,tr,tl,wu,wv);
            }
        }
    }
    
    ctxDestImg.putImageData(destImageData, 0, 0);
}