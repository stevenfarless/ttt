// computer-game.js
// Single-player Tic Tac Toe: you against the Computer (issue #41).
// Local only, no Firebase, no network. The Computer's moves come from
// the pure rule-based functions in computer.js. Mirrors offline.js.

import { chooseMove } from "./computer.js";
import { validateCustomEmoji } from "./utils.js";

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];
const EMOJIS = [
  "❌", "⭕", "❤️", "💲", "😀", "💀", "🤖", "👽", "🐶", "😺",
  "💩", "🦐", "🍕", "🍣", "🍓", "🍤", "🌙", "☀️", "⭐", "🚀",
];
const COMPUTER_EMOJI = "💻";
const COMPUTER_DELAY_MS = 600;
const HUMAN = 1;
const COMPUTER = 2;

// The Computer's piece is fixed, so the human cannot pick it here.
// (The home page picker does not know about it, so a stored 💻 is
// swapped for ❌ on load too.)
let humanEmoji = sessionStorage.getItem("currentEmojiSelection") || "❌";
if (humanEmoji === COMPUTER_EMOJI) humanEmoji = "❌";
const computerEmoji = COMPUTER_EMOJI;

const storedDifficulty = sessionStorage.getItem("computerDifficulty");
const difficulty = ["easy", "medium", "hard"].includes(storedDifficulty) ? storedDifficulty : "medium";

const cells = document.querySelectorAll(".cell");
const resultEl = document.getElementById("result");
const difficultyLabelEl = document.getElementById("difficultyLabel");
const player1El = document.getElementById("computer-player1");
const player2El = document.getElementById("computer-player2");
const player1EmojiEl = document.getElementById("computer-player1-emoji");
const player2EmojiEl = document.getElementById("computer-player2-emoji");
const player1ScoreEl = document.getElementById("computer-player1-score");
const player2ScoreEl = document.getElementById("computer-player2-score");
const modal = document.getElementById("computer-emoji-modal");
const confirmModal = document.getElementById("confirmModal");
const confirmYesBtn = document.getElementById("confirmYes");
const confirmNoBtn = document.getElementById("confirmNo");
const pickerEl = document.getElementById("computer-emoji-picker");
const customInput = document.getElementById("computer-custom-emoji-input");
const useCustomBtn = document.getElementById("computer-use-custom-emoji");
const hintEl = document.getElementById("computer-custom-emoji-hint");

let board = Array(9).fill(null);
let currentPlayer = HUMAN;
let gameActive = false;
let scores = { 1: 0, 2: 0 };
let gameStartTime = Date.now();
let gameEndTime = null;
// Generation counter: a pending Computer move only runs if the game
// has not been reset since it was scheduled.
let gameId = 0;

function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  return Math.floor(totalSeconds / 60) + ":" + String(totalSeconds % 60).padStart(2, "0");
}

function boardHasMoves() {
  return board.some(function (cell) { return cell !== null; });
}

function turnText() {
  return currentPlayer === HUMAN ? "Your turn" : "Computer's turn";
}

function updateDisplay() {
  cells.forEach(function (cell, index) {
    const value = board[index];
    cell.textContent = value === HUMAN ? humanEmoji : value === COMPUTER ? computerEmoji : "";
    cell.classList.remove("my-move", "opponent-move");
    cell.removeAttribute("data-player");
    if (value === HUMAN) {
      cell.setAttribute("data-player", "self");
      cell.style.color = "#3B82F6";
      cell.classList.add("my-move");
    } else if (value === COMPUTER) {
      cell.setAttribute("data-player", "opponent");
      cell.style.color = "#EF4444";
      cell.classList.add("opponent-move");
    } else {
      cell.style.color = "";
    }
  });
  // The active highlight CSS is keyed on data-player, so set it here;
  // without it the active class has no visible effect.
  if (player1El) player1El.setAttribute("data-player", currentPlayer === HUMAN ? "self" : "opponent");
  if (player2El) player2El.setAttribute("data-player", currentPlayer === COMPUTER ? "self" : "opponent");
  if (player1El) player1El.classList.toggle("active", gameActive && currentPlayer === HUMAN);
  if (player2El) player2El.classList.toggle("active", gameActive && currentPlayer === COMPUTER);
  if (player1ScoreEl) player1ScoreEl.textContent = scores[1];
  if (player2ScoreEl) player2ScoreEl.textContent = scores[2];
}

// First-player randomizer: the player indicators alternate a bright
// flash highlight a few times, then settle on the starter, who stays
// highlighted as the current player. No separate "Starts first" element.
function runRandomizer() {
  return new Promise(function (resolve) {
    gameActive = false;
    updateDisplay();
    let cycles = 8;
    let current = 0;
    const interval = setInterval(function () {
      const showPlayer1 = current % 2 === 0;
      if (player1El) {
        player1El.classList.toggle("randomizer-flash", showPlayer1);
        player1El.classList.toggle("active", showPlayer1);
      }
      if (player2El) {
        player2El.classList.toggle("randomizer-flash", !showPlayer1);
        player2El.classList.toggle("active", !showPlayer1);
      }
      current++;
      if (current >= cycles) {
        clearInterval(interval);
        if (player1El) player1El.classList.remove("randomizer-flash");
        if (player2El) player2El.classList.remove("randomizer-flash");
        currentPlayer = Math.random() < 0.5 ? HUMAN : COMPUTER;
        gameActive = true;
        gameStartTime = Date.now();
        gameEndTime = null;
        resultEl.textContent = turnText();
        updateDisplay();
        resolve(currentPlayer);
      }
    }, 300);
  });
}

function checkWinner(b) {
  for (let i = 0; i < LINES.length; i++) {
    const a = LINES[i][0], c = LINES[i][1], d = LINES[i][2];
    if (b[a] && b[a] === b[c] && b[c] === b[d]) return b[a];
  }
  if (b.every(function (cell) { return cell !== null; })) return "draw";
  return null;
}

// Shared end-of-move step: score and end the game on a win or a draw,
// otherwise hand the turn over.
function afterMove() {
  const winner = checkWinner(board);
  if (winner) {
    gameActive = false;
    gameEndTime = Date.now();
    if (winner === "draw") {
      resultEl.textContent = "It's a draw! (" + formatDuration(gameEndTime - gameStartTime) + ")";
    } else {
      scores[winner] += 1;
      if (winner === HUMAN) {
        resultEl.textContent = "You win! (" + formatDuration(gameEndTime - gameStartTime) + ")";
        if (typeof confetti !== "undefined") {
          confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
        }
      } else {
        resultEl.textContent = "Computer wins! (" + formatDuration(gameEndTime - gameStartTime) + ")";
      }
    }
  } else {
    currentPlayer = currentPlayer === HUMAN ? COMPUTER : HUMAN;
    resultEl.textContent = turnText();
  }
  updateDisplay();
}

function scheduleComputerMove() {
  const id = gameId;
  setTimeout(function () {
    if (id !== gameId || !gameActive || currentPlayer !== COMPUTER) return;
    makeComputerMove();
  }, COMPUTER_DELAY_MS);
}

function makeComputerMove() {
  const index = chooseMove(board, difficulty, COMPUTER, HUMAN);
  if (index === null) return;
  board[index] = COMPUTER;
  afterMove();
}

function makeMove(index) {
  if (!gameActive || currentPlayer !== HUMAN || board[index]) return;
  board[index] = HUMAN;
  afterMove();
  if (gameActive && currentPlayer === COMPUTER) scheduleComputerMove();
}

async function resetGame() {
  // Do not wipe a game in progress without asking. The question is an
  // in-page modal, not a system dialog: system dialogs are
  // auto-dismissed by some browsers, which made Play Again look dead
  // when the game was in progress.
  if (gameActive && boardHasMoves()) {
    if (confirmModal) confirmModal.classList.remove("hidden");
    return;
  }
  await doComputerReset();
}

async function doComputerReset() {
  gameId++;
  board = Array(9).fill(null);
  updateDisplay();
  const starter = await runRandomizer();
  if (starter === COMPUTER) scheduleComputerMove();
}

if (confirmYesBtn) confirmYesBtn.addEventListener("click", function () {
  if (confirmModal) confirmModal.classList.add("hidden");
  doComputerReset();
});
if (confirmNoBtn) confirmNoBtn.addEventListener("click", function () {
  if (confirmModal) confirmModal.classList.add("hidden");
});

// Emoji picking: the human picks once, before the game starts. The
// Computer's piece is fixed, so a duplicate pick is blocked here.
function applyEmojiChoice(emoji) {
  if (emoji === computerEmoji) {
    if (hintEl) {
      hintEl.textContent = "✗ That emoji is already taken by the Computer";
      hintEl.style.color = "var(--danger)";
    }
    return false;
  }
  humanEmoji = emoji;
  sessionStorage.setItem("currentEmojiSelection", emoji);
  if (player1EmojiEl) player1EmojiEl.textContent = humanEmoji;
  if (player2EmojiEl) player2EmojiEl.textContent = computerEmoji;
  updateDisplay();
  closeModal();
  runRandomizer().then(function (starter) {
    if (starter === COMPUTER) scheduleComputerMove();
  });
  return true;
}

function openModal() {
  if (hintEl) {
    hintEl.textContent = "Paste a single emoji character";
    hintEl.style.color = "var(--info)";
  }
  if (customInput) customInput.value = "";
  if (modal) modal.classList.remove("hidden");
}

function closeModal() {
  if (modal) modal.classList.add("hidden");
}

// Build the preset emoji grid.
if (pickerEl) {
  EMOJIS.forEach(function (emoji) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "emoji-option";
    btn.textContent = emoji;
    btn.addEventListener("click", function () { applyEmojiChoice(emoji); });
    pickerEl.appendChild(btn);
  });
}
// No close control during setup: the human must pick before the game
// starts, so the picker cannot be dismissed early.
if (useCustomBtn) useCustomBtn.addEventListener("click", function () {
  const result = validateCustomEmoji(customInput ? customInput.value : "");
  if (!result.valid) {
    if (hintEl) {
      hintEl.textContent = "✗ " + result.error;
      hintEl.style.color = "var(--danger)";
    }
    return;
  }
  applyEmojiChoice(result.emoji);
});

cells.forEach(function (cell, index) {
  cell.setAttribute("role", "button");
  cell.setAttribute("tabindex", "0");
  cell.addEventListener("click", function () { makeMove(index); });
  cell.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      makeMove(index);
    }
  });
});

const resetButton = document.getElementById("reset");
if (resetButton) resetButton.addEventListener("click", resetGame);
const backButton = document.getElementById("backToMenu");
if (backButton) backButton.addEventListener("click", function () { window.location.href = "index.html"; });

if (difficultyLabelEl) {
  difficultyLabelEl.textContent = "Difficulty: " + difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
}
if (player1EmojiEl) player1EmojiEl.textContent = humanEmoji;
if (player2EmojiEl) player2EmojiEl.textContent = computerEmoji;
updateDisplay();
// Emoji selection comes first: the human picks, and only then does the
// randomizer start the game.
resultEl.textContent = "Choose your emoji";
openModal();
