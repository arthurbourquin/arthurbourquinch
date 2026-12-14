function clearCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
}

function drawCursor(canvas,x,y) {
    clearCanvas(canvas);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = "black";
    ctx.beginPath();
    ctx.arc(x+1,y+1,2,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.arc(x,y,2,0,Math.PI*2);
    ctx.fill();
}

function drawPinA(canvas,x,y,color) {
    const ctx = canvas.getContext('2d');
    const size = 12; const s2=size/2;
    ctx.save();
    ctx.fillStyle = "black"
    ctx.fillRect(x-s2+1,y-s2+1,size,size)
    ctx.fillStyle = color
    ctx.fillRect(x-s2,y-s2,size,size)
    ctx.globalCompositeOperation = "destination-out"
    ctx.fillRect(x-s2+1,y-s2+1,size-2,size-2)
    ctx.globalCompositeOperation = "source-over"
    ctx.fillStyle = "#fff"
    ctx.fillRect(x,y,1,1)
    ctx.restore();
}

function drawPinB(canvas,x,y,color) {
    const ctx = canvas.getContext('2d');
    const size = 12;
    ctx.save();
    ctx.strokeStyle = 'black'
    ctx.beginPath();
    ctx.arc(x+1,y+1,size/2,0,Math.PI*2);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.arc(x,y,size/2,0,Math.PI*2);
    ctx.stroke();
    ctx.fillStyle = "#fff"
    ctx.fillRect(x,y,1,1)
    ctx.restore();
}

function drawPins(canvas,pins,colors = ['tomato','seagreen','steelblue','goldenrod']) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    let c = 0;
    for(const pin of pins.from)
        drawPinA(canvas,pin.x,pin.y,colors[c++])
    c = 0;
    for(const pin of pins.to)
        drawPinB(canvas,pin.x,pin.y,colors[c++])
    }