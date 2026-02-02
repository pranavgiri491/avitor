
  
/* -------- AUDIO -------- */
const takeoffSound = new Audio("audio/mixkit-game-level-completed-2059.wav");
const cashoutSound = new Audio("audio/mixkit-game-bonus-reached-2065.wav");
const crashSound = new Audio("/audio/mixkit-video-game-bomb-alert-2803.wav");

/* -------- CANVAS -------- */
const canvas = document.getElementById("graph");
const ctx = canvas.getContext("2d");

/* -------- STATE -------- */
let multiplier = 1;
let crashPoint;
let interval;
let time = 0;
let points = [];
let balance = 1000;
let bet = 0;
let cashedOut = false;

/* -------- ELEMENTS -------- */
const multiplierEl = document.getElementById("multiplier");
const plane = document.getElementById("plane");
const statusEl = document.getElementById("status");
const startBtn = document.getElementById("startBtn");
const cashoutBtn = document.getElementById("cashoutBtn");
const balanceEl = document.getElementById("balance");
const betInput = document.getElementById("betAmount");
const historyList = document.getElementById("historyList");

/* -------- EVENTS -------- */
startBtn.onclick = startGame;
cashoutBtn.onclick = cashOut;

/* -------- GAME LOGIC -------- */
function startGame() {
  bet = parseInt(betInput.value);
  if (!bet || bet <= 0 || bet > balance) return alert("Invalid bet");

  takeoffSound.play();

  balance -= bet;
  updateBalance();
  resetGame();

  cashedOut = false;
  crashPoint = (Math.random() * 5 + 1.2).toFixed(2);

  statusEl.innerText = "Flying...";
  startBtn.disabled = true;
  cashoutBtn.disabled = false;
  betInput.disabled = true;

  interval = setInterval(updateGame, 50);
}

function updateGame() {
  time += 0.05;
  multiplier = Math.exp(time / 3);

  if (multiplier >= crashPoint) {
    crash();
    return;
  }

  drawGraph(multiplier);
  multiplierEl.innerText = multiplier.toFixed(2) + "x";
}

function cashOut() {
  if (cashedOut) return;
  cashedOut = true;

  cashoutSound.play();
  clearInterval(interval);

  const win = Math.floor(bet * multiplier);
  balance += win;
  updateBalance();

  addHistory(multiplier.toFixed(2), true);
  statusEl.innerText = `✅ Cashed out at ${multiplier.toFixed(2)}x`;
  endRound();
}

function crash() {
  clearInterval(interval);
  crashSound.play();

  plane.innerText = "💥";
  multiplierEl.style.color = "red";
  multiplierEl.style.textShadow = "0 0 15px red";

  addHistory(multiplier.toFixed(2), false);
  statusEl.innerText = `💥 Crashed at ${multiplier.toFixed(2)}x`;
  endRound();
}

/* -------- GRAPH -------- */
function drawGraph(value) {
  const x = time * 40;
  const y = canvas.height - value * 25;

  points.push({ x, y });

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.beginPath();
  ctx.strokeStyle = "#00ffcc";
  ctx.lineWidth = 2;

  points.forEach((p, i) => {
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  });

  ctx.stroke();
  plane.style.left = `${x + 10}px`;
  plane.style.top = `${y - 10}px`;
}

/* -------- HELPERS -------- */
function resetGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  points = [];
  time = 0;
  multiplier = 1;
  plane.innerText = "✈️";
  plane.style.left = "10px";
  plane.style.top = "180px";
  multiplierEl.style.color = "#00ffcc";
  multiplierEl.style.textShadow = "0 0 15px #00ffcc";
}

function endRound() {
  startBtn.disabled = false;
  cashoutBtn.disabled = true;
  betInput.disabled = false;
}

function updateBalance() {
  balanceEl.innerText = balance;
}

function addHistory(value, win) {
  const item = document.createElement("div");
  item.className = "history-item " + (win ? "win" : "crash");
  item.innerText = value + "x";

  historyList.prepend(item);
  if (historyList.children.length > 8) {
    historyList.removeChild(historyList.lastChild);
  }
}

