const field = document.getElementById("field");
const pen = field.getContext("2d");
const grass = document.getElementById("grass");
const flag = document.getElementById("flag");
const resetButton = document.getElementById("reset");
const fullscreenButton = document.getElementById("fullscreen");
const position = document.getElementById("position");
const lap = document.getElementById("lap");
const cars = document.getElementById("cars");
const roadWidth = 36;
let car;

const speed = document.getElementById("speed");
const pedals = {gas: false, brake: false};
const stepsPerSecond = 120;
const timeStep = 1/stepsPerSecond;
const topSpeed = 130;
let lastTick = null;
const background = document.createElement("canvas");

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
    { x: 89, y: 163 },
    { x: 150, y: 197 },
    { x: 218, y: 218 }
];

const startX = pickleRun[0].x;
const startY = pickleRun[0].y;
const step = 5;
let flagX = startX;
const flagStartY = startY - roadWidth/2 - 8;
let flagY = flagStartY;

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

function directionAt(distance){
    const behind = pointAt((distance - 3 + lapLength) % lapLength);
    const ahead = pointAt((distance + 3)% lapLength);
    return Math.atan2(ahead.y - behind.y, ahead.x -behind.x);
}
function paintLine(width, color, pattern){
    pen.lineWidth = width;
    pen.strokeStyle = color;
    pen.setLineDash(pattern);
    pen.stroke();
}
function drawSign(x, y, direction){
    pen.save();
    pen.translate(x, y);
    pen.scale(direction, 1);
    pen.fillStyle = "rgb(24, 36, 59)";
    pen.fillRect(-1, -10, 3, 11);
    pen.fillRect(-9, -18, 19, 13);
    pen.fillStyle = "rgb()";
    pen.fillStyle = "rgb(255, 211, 63)";
    pen.fillRect(-8, -17, 17, 11);
    pen.fillStyle = "rgb(24, 36, 59)";
    for(let row = -4; row <= 4; row++){
        const offset = Math.abs(row);
        pen.fillRect(-2 - offset, row - 12, 4, 1);
        pen.fillRect(4 - offset, row - 12, 4, 1);
    }
    pen.restore();
}
function drawTrack(){
    drawSign(122, 24, -1);
    drawSign(411, 21, -1);
    drawSign(366, 241, 1);

    pen.save();
    pen.beginPath();
    pen.moveTo(startX, startY);
    for(let i = 1; i < track.length; i++){
        pen.lineTo(track[i].x, track[i].y);
    }
    pen.closePath();
    pen.lineJoin = "round";

    const curb = lapLength/104;
    const dash = lapLength/116;
    paintLine(roadWidth + 15, "#285d3866", []);
    paintLine(roadWidth + 11, "#18243b", []);
    paintLine(roadWidth + 8, "#fffdf0", []);
    paintLine(roadWidth + 8, "#fa4e48", [curb, curb]);
    paintLine(roadWidth + 2, "#373b50", []);
    paintLine(roadWidth, "#696f7c", []);
    paintLine(roadWidth - 3, "#5c6370", []);
    paintLine(2, "#fffce0cc", [dash, dash]);
    pen.restore();

    for(let i = 1; i <= 3; i++){
        drawDot(pointAt(lapLength*i/4), "rgb(66, 230, 255)");
    }
}
function drawCone(x, y){
    pen.fillStyle = "rgb(24, 36, 59)";
    pen.fillRect(x - 4, y, 9, 2);
    for(let row = 0; row < 8; row++){
        const size = 1 + Math.floor(row/3);
        pen.fillStyle = "rgb(24, 36, 59)";
        pen.fillRect(x - size - 1, y - 8 + row, size*2 + 3, 1);
        pen.fillStyle = "rgb(255, 211, 63)";
        if(row === 3 || row === 4){
            pen.fillStyle = "rgb(255, 253, 240)";
        }
        pen.fillRect(x - size, y - 8 + row, size*2 + 1, 1);
    }
}

function drawStartLine(){
    pen.save();
    pen.translate(startX, startY);
    pen.rotate(directionAt(0));
    pen.fillStyle = "rgb(24, 36, 59)";
    pen.fillRect(-4, -roadWidth/2, 8, roadWidth);
    pen.fillStyle = "rgb(255, 253, 240)";

    for(let row = 0; row < roadWidth/4; row++){
        const x= (row % 2)*4 - 4;
        pen.fillRect(x, row * 4 - roadWidth/2, 4, 4);
    }
    pen.restore();
    for(let x = startX + 19; x <= startX + 33; x += 14){
        drawCone(x, flagStartY - 3);
        drawCone(x, startY + roadWidth/2 + 15);
    }
}
function parkCar(){
    const distance = lapLength - 22;
    car = pointAt(distance);
    car.angle = directionAt(distance);
    car.distance = distance;
    car.speed = 0;
    car.throttle = 0;
}

function setupPedal(button, key){
    let keyDown = false;
    let buttonDown = false;

    function updatePedal(){
        pedals[button.id] = keyDown || buttonDown;
        button.classList.toggle("held", pedals[button.id]);
    }

    function readKey(event){
        if(event.key.toLowerCase() === key){
            keyDown = event.type === "keydown";
            updatePedal();
        }
        else if(event.target === button && (event.key === " " || event.key === "Enter")){
            event.preventDefault();
            buttonDown = event.type === "keydown";
            updatePedal();
        }
    }

    function releaseButton(){
        buttonDown = false;
        updatePedal();
    }

    function releasePedal(){
        keyDown = false;
        releaseButton();
        lastTick = null;
    }

    button.addEventListener("pointerdown", function(event){
        if(event.button === 0){
            button.setPointerCapture(event.pointerId);
            buttonDown = true;
            updatePedal();
        }
    });
    button.addEventListener("pointerup", releaseButton);
    button.addEventListener("pointercancel", releaseButton);
    button.addEventListener("lostpointercapture", releaseButton);
    button.addEventListener("blur", releaseButton);
    document.addEventListener("keydown", readKey);
    document.addEventListener("keyup", readKey);
    window.addEventListener("blur", releasePedal);
    document.addEventListener("visibilitychange", releasePedal);
}
function slowDown(rate){
    const amount = rate*timeStep;
    if(car.speed > 0){
        car.speed = Math.max(0, car.speed - amount);
    }
    else{
        car.speed = Math.min(0, car.speed + amount);
    }
}

function updateEngine(){
    const gas = pedals.gas;
    const brake = pedals.brake;

    if((brake && car.speed > 0) || (gas && car.speed < 0) || (gas && brake)){
        car.throttle = 0;
        slowDown(245);
    }
    else if(gas){
        car.throttle += (1 - car.throttle)*18*timeStep;
        const power = Math.min(155, (topSpeed - car.speed)*5);
        car.speed += power*car.throttle*timeStep;
    }
    else if(brake){
        car.throttle += (1 - car.throttle)*15*timeStep;
        car.speed = Math.max(-44, car.speed - 62*car.throttle*timeStep);
    }
    else{
        car.throttle -= car.throttle * 15* timeStep;
        slowDown(24*(1 - 0.6*car.throttle));
    }
    car.distance += car.speed*timeStep;
    car.distance = (car.distance + lapLength) % lapLength;
}
function followTrack(){
    const point = pointAt(car.distance);
    car.x = point.x;
    car.y = point.y;
    car.angle = directionAt(car.distance);
}
function gameLoop(time){
    const tick = Math.round(time * stepsPerSecond/1000);
    if(lastTick === null){
        lastTick = tick;
    }
    const steps = Math.min(tick - lastTick, 12);
    lastTick = tick;
    if(car.speed !== 0 || pedals.gas || pedals.brake){
        for(let i = 0; i < steps; i++){
            updateEngine();
        }
        followTrack();
        drawField();
    }
    window.requestAnimationFrame(gameLoop);
}

function drawCar(){
    pen.save();
    pen.translate(car.x, car.y);
    pen.rotate(car.angle);
    pen.imageSmoothingEnabled = false;
    pen.fillStyle = "rgba(22, 33, 60, 0.659)";
    pen.fillRect(-13, -5, 26, 15);
    pen.drawImage(cars, 0, 0, 28, 17, -14, -8, 28, 17);
    pen.restore();
}

function drawBackground(){
    pen.drawImage(grass, 0, 0);
    drawTrack();
    drawStartLine();
    background.width = field.width;
    background.height = field.height;
    background.getContext("2d").drawImage(field, 0, 0);
}

function drawField(){
    pen.drawImage(background, 0 ,0);
    drawCar();
    pen.drawImage(flag, flagX - 10, flagY -24, 36, 26);

    const kmh = Math.round(Math.abs(car.speed));
    let reading = kmh + " km/h";
    if(car.speed < 0 && kmh > 0){
        reading = "R " + reading;
    }
    if(speed.textContent !== reading){
        speed.textContent = reading;
    }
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
    if(y > field.height - 2){
        y = field.height - 2;
    }
    flagX = x;
    flagY = y;
    position.textContent = "X "+ flagX + " . Y " + flagY;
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
    else if (event.key === "ArrowUp"){
        moveFlag(flagX, flagY - step);
    }
    else if (event.key === "ArrowDown"){
        moveFlag(flagX, flagY + step);
    }
    else {
        return;
    }
    event.preventDefault();
}
function resetFlag(){
    moveFlag(startX, flagStartY);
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
    parkCar();
    drawBackground();
    resetFlag();
    setupPedal(document.getElementById("gas"), "w");
    setupPedal(document.getElementById("brake"), "s");
    window.requestAnimationFrame(gameLoop);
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