const field = document.getElementById("field");
const pen = field.getContext("2d");
const grass = document.getElementById("grass");
const flag = document.getElementById("flag");
const resetButton = document.getElementById("reset");
const fullscreenButton = document.getElementById("fullscreen");
const position = document.getElementById("position");
const lap = document.getElementById("lap");

const pickleRun = [
    {x: 292, y: 220},
    { x: 349, y: 207 },
    { x: 408, y: 183 },
    { x: 461, y: 143 },
    { x: 481, y: 100 },
    { x: 467, y: 62 },
    { x: 431, y: 48 },
    { x: 385, y: 65 },
    { x: 326, y: 91 },
    { x: 257, y: 99 },
    { x: 196, y: 88 },
    { x: 135, y: 60 },
    { x: 92, y: 54 },
    { x: 57, y: 78 },
    { x: 55, y: 121 },
];

const startX = pickleRun[0].x;
const startY = pickleRun[0].y;
const step = 5;
let flagX = startX;
let flagY = startY;

const track = [];
let lapLength = 0;

function curve(before, start, end, after, t){
    const line = start + (end - start) * t;
    const firstBend = start - (before + end)/2;
    const lastBend = end - (start + after) / 2;
    const bend = firstBend * (1 - t) + lastBend * t;

    return line + bend * t * (1 - t);
}

function buildTrack(){
    const count = pickleRun.length;
    track.length = 0;
    lapLength = 0;
    track.push({x: startX, y: startY, distance: 0});

    for(let i = 0; i < count; i++){
        const before = pickleRun[(i + count - 1) % count];
        const start = pickleRun[i];
        const end = pickleRun[(i +1)% count];
        const after = pickleRun[(i+2) % count];
        const steps = Math.ceil(Math.hypot(end.x - start.x, end.y - start.y / 2));

        for(let j = 1; j <= steps; j++){
            const t = j/steps;
            const x = curve(before.x, start.x, end.x, after.x, t);
            const y = curve(before.y, start.y, end.y, after.y, t);
            const last = track[track.length -1];
            lapLength += Math.hypot(x - last.x, y - last.y);
            track.push({x: x, y: y, distance: lapLength});
        }
    }
    lap.textContent = Math.round(lapLength) + " px";
}

function pointAt(distance){
    let i = 1;
    while(track[i].distance < distance){
        i++;
    }
    const a = track[i - 1];
    const b = track[i];
    const part = (distance - a.distance) / (b.distance - a.distance);
    return{
        x: a.x + (b.x - a.x)*part,
        y: a.y + (b.y - a.y)*part
    };
}

function drawDot(point, color){
    pen.beginPath();
    pen.arc(point.x, point.y, 6, 0, 2 * Math.PI);
    pen.fillStyle = color;
    pen.fill();
    pen.lineWidth = 2.5;
    pen.strokeStyle = "#18243b";
    pen.stroke();
}
function drawTrack(){
    pen.beginPath();
    pen.moveTo(startX, startY);
    for(let i = 1; i < track.length; i++){
        pen.lineTo(track[i].x, track[i].y);
    }
    pen.closePath();
    pen.lineWidth = 7;
    pen.strokeStyle = "#18243b";
    pen.stroke();

    drawDot(track[0], "#ffd33f");
    for(let i = 1; i <= 3; i++){
        drawDot(pointAt(lapLength*i / 4), "#42e6ff");
    }
}

function drawField(){
    pen.drawImage(grass, 0 ,0);
    drawTrack();
    pen.drawImage(flag, flagX - 10, flagY -24, 36, 26);
    position.textContent = "X" + flagX + " . Y " + flagY;
}
function moveFlag(x, y){
    if(x < 10){
        x = 10;
    }
    if(x > field.width - 26){
        x = field.width - 26;
    }
    if(y < 24){
        y = 24;
    }
    flagX = x;
    flagY = y;
    drawField();
}
function placeFlag(event){
    const x = event.offsetX * field.width/field.clientWidth;
    const y = event.offsetY * field.height/field.clientHeight;
    moveFlag(Math.round(x), Math.round(y));
}
function handleKey(event){
    if(event.key === "ArrowLeft"){
        moveFlag(flagX - step, flagY);
    }
    else if (event.key === "ArrowRight"){
        moveFlag(flagX + step, flagY);
    }
    else if (event.key === "ArrowRight"){
        moveFlag(flagX, flagY - step);
    }
    else if (event.key === "ArrowRight"){
        moveFlag(flagX, flagY + step);
    }
    else {
        return;
    }
    event.preventDefault();
}
function resetFlag(){
    moveFlag(startX, startY);
}
function toggleFullscreen(){
    if(document.fullscreenElement){
        document.exitFullscreen();
    }
    else{
        document.documentElement.requestFullscreen();
    }
}
function updateFullscreen(){
    if(document.fullscreenElement){
        fullscreenButton.textContent = "Exit fullscreen";
    }
    else{
        fullscreenButton.textContent = "Fullscreen";
    }
}
function startGame(){
    buildTrack();
    drawField();
    resetButton.disabled = false;
    field.addEventListener("click", placeFlag);
    document.addEventListener("keydown", handleKey);
    resetButton.addEventListener("click", resetFlag);
    if(document.fullscreenEnabled){
        fullscreenButton.hidden = false;
        fullscreenButton.addEventListener("click", toggleFullscreen);
        document.addEventListener("fullscreenchange", updateFullscreen);
    }
}
window.addEventListener("load", startGame);
