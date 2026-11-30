// offline.js
// Local two-player (pass and play) Tic Tac Toe. No Firebase, no network.
// Issue #24.

(function () {
  var LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];

  var player1Emoji = sessionStorage.getItem("currentEmojiSelection") || "❌";
  var player2Emoji = player1Emoji === "⭕" ? "❌" : "⭕";

  var cells = document.querySelectorAll(".cell");
  var resultEl = document.getElementById("result");
  var timerEl = document.getElementById("game-timer");
  var player1El = document.getElementById("offline-player1");
  var player2El = document.getElementById("offline-player2");
  var player1EmojiEl = document.getElementById("offline-player1-emoji");
  var player2EmojiEl = document.getElementById("offline-player2-emoji");
  var player1ScoreEl = document.getElementById("offline-player1-score");
  var player2ScoreEl = document.getElementById("offline-player2-score");

  var board = Array(9).fill(null);
  var currentPlayer = Math.random() < 0.5 ? 1 : 2;
  var gameActive = true;
  var scores = { 1: 0, 2: 0 };
  var gameStartTime = Date.now();
  var gameEndTime = null;

  if (player1EmojiEl) player1EmojiEl.textContent = player1Emoji;
  if (player2EmojiEl) player2EmojiEl.textContent = player2Emoji;

  function formatDuration(ms) {
    var totalSeconds = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(totalSeconds / 60) + ":" + String(totalSeconds % 60).padStart(2, "0");
  }

  function updateTimer() {
    if (!timerEl) return;
    timerEl.textContent = formatDuration((gameEndTime || Date.now()) - gameStartTime);
  }
  setInterval(updateTimer, 1000);

  function updateDisplay() {
    cells.forEach(function (cell, index) {
      var value = board[index];
      cell.textContent = value === 1 ? player1Emoji : value === 2 ? player2Emoji : "";
      cell.classList.remove("my-move", "opponent-move");
      cell.removeAttribute("data-player");
      if (value === 1) {
        cell.setAttribute("data-player", "self");
        cell.style.color = "#3B82F6";
        cell.classList.add("my-move");
      } else if (value === 2) {
        cell.setAttribute("data-player", "opponent");
        cell.style.color = "#EF4444";
        cell.classList.add("opponent-move");
      } else {
        cell.style.color = "";
      }
    });
    if (player1El) player1El.classList.toggle("active", gameActive && currentPlayer === 1);
    if (player2El) player2El.classList.toggle("active", gameActive && currentPlayer === 2);
    if (player1El) player1El.setAttribute("data-player", currentPlayer === 1 ? "self" : "opponent");
    if (player2El) player2El.setAttribute("data-player", currentPlayer === 2 ? "self" : "opponent");
    if (player1ScoreEl) player1ScoreEl.textContent = scores[1];
    if (player2ScoreEl) player2ScoreEl.textContent = scores[2];
    updateTimer();
  }

  function checkWinner(b) {
    for (var i = 0; i < LINES.length; i++) {
      var a = LINES[i][0], c = LINES[i][1], d = LINES[i][2];
      if (b[a] && b[a] === b[c] && b[c] === b[d]) return b[a];
    }
    if (b.every(function (cell) { return cell !== null; })) return "draw";
    return null;
  }

  function makeMove(index) {
    if (!gameActive || board[index]) return;
    board[index] = currentPlayer;
    var winner = checkWinner(board);
    if (winner) {
      gameActive = false;
      gameEndTime = Date.now();
      if (winner === "draw") {
        resultEl.textContent = "It's a draw! (" + formatDuration(gameEndTime - gameStartTime) + ")";
      } else {
        scores[winner] += 1;
        resultEl.textContent = "Player " + winner + " wins! (" + formatDuration(gameEndTime - gameStartTime) + ")";
        if (typeof confetti !== "undefined") {
          confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
        }
      }
    } else {
      currentPlayer = currentPlayer === 1 ? 2 : 1;
      resultEl.textContent = "Player " + currentPlayer + "'s turn";
    }
    updateDisplay();
  }

  function resetGame() {
    if (gameActive && !window.confirm("Game is still in progress. Start a new game?")) return;
    board = Array(9).fill(null);
    currentPlayer = Math.random() < 0.5 ? 1 : 2;
    gameActive = true;
    gameStartTime = Date.now();
    gameEndTime = null;
    resultEl.textContent = "Player " + currentPlayer + " starts - Player " + currentPlayer + "'s turn";
    updateDisplay();
  }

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

  var resetButton = document.getElementById("reset");
  if (resetButton) resetButton.addEventListener("click", resetGame);
  var backButton = document.getElementById("backToMenu");
  if (backButton) backButton.addEventListener("click", function () { window.location.href = "index.html"; });

  resultEl.textContent = "Player " + currentPlayer + " starts - Player " + currentPlayer + "'s turn";
  updateDisplay();
})();
