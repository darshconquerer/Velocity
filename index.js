const field = document.getElementById("field");
const pen = field.getContext("2d");
const grass = document.getElementById("grass");
const flag = document.getElementById("flag");
const resetButton = document.getElementById("reset");
const fullscreenButton = document.getElementById("fullscreen");
const position = document.getElementById("position");

const startX = 292;
const startY = 220;
const step = 5;
let flagX = startX;
let flagY = startY;

function drawField(){
    pen.drawImage(grass, 0 ,0);
    pen.fillStyle = "rgb(0, 0, 0)";
    pen.fillRect(flagX - 5, flagY - 1, 11, 3);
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
