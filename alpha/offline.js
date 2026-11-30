// offline.js
// Local two-player (pass and play) Tic Tac Toe. No Firebase, no network.
// Issue #24, with emoji picking and a first-player randomizer.

(function () {
  var LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  var EMOJIS = [
    "❌", "⭕", "❤️", "💲", "😀", "💀", "🤖", "👽", "🐶", "😺",
    "💩", "🦐", "🍕", "🍣", "🍓", "🍤", "🌙", "☀️", "⭐", "🚀",
  ];

  var player1Emoji = sessionStorage.getItem("currentEmojiSelection") || "❌";
  var player2Emoji = player1Emoji === "⭕" ? "❌" : "⭕";

  var cells = document.querySelectorAll(".cell");
  var resultEl = document.getElementById("result");
  var timerEl = document.getElementById("game-timer");
  var randomizerEl = document.getElementById("offline-randomizer");
  var player1El = document.getElementById("offline-player1");
  var player2El = document.getElementById("offline-player2");
  var player1EmojiEl = document.getElementById("offline-player1-emoji");
  var player2EmojiEl = document.getElementById("offline-player2-emoji");
  var player1ScoreEl = document.getElementById("offline-player1-score");
  var player2ScoreEl = document.getElementById("offline-player2-score");
  var player1ChooseBtn = document.getElementById("offline-player1-choose");
  var player2ChooseBtn = document.getElementById("offline-player2-choose");
  var modal = document.getElementById("offline-emoji-modal");
  var pickerEl = document.getElementById("offline-emoji-picker");
  var customInput = document.getElementById("offline-custom-emoji-input");
  var useCustomBtn = document.getElementById("offline-use-custom-emoji");
  var hintEl = document.getElementById("offline-custom-emoji-hint");
  var closeModalBtn = document.getElementById("offline-close-emoji-modal");
  var pickingPlayer = 1;

  var board = Array(9).fill(null);
  var currentPlayer = 1;
  var gameActive = false;
  var scores = { 1: 0, 2: 0 };
  var gameStartTime = Date.now();
  var gameEndTime = null;

  function formatDuration(ms) {
    var totalSeconds = Math.max(0, Math.floor(ms / 1000));
    return Math.floor(totalSeconds / 60) + ":" + String(totalSeconds % 60).padStart(2, "0");
  }

  function updateTimer() {
    if (!timerEl) return;
    timerEl.textContent = formatDuration((gameEndTime || Date.now()) - gameStartTime);
  }
  setInterval(updateTimer, 1000);

  function boardHasMoves() {
    return board.some(function (cell) { return cell !== null; });
  }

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
    if (player1ScoreEl) player1ScoreEl.textContent = scores[1];
    if (player2ScoreEl) player2ScoreEl.textContent = scores[2];
    // Emojis can only change before any move is made, otherwise pieces
    // already on the board would change identity mid-game.
    var canChange = !boardHasMoves();
    if (player1ChooseBtn) player1ChooseBtn.disabled = !canChange;
    if (player2ChooseBtn) player2ChooseBtn.disabled = !canChange;
    updateTimer();
  }

  // First-player randomizer: flashes both emojis, then shows the starter.
  function runRandomizer() {
    return new Promise(function (resolve) {
      gameActive = false;
      updateDisplay();
      if (!randomizerEl) {
        currentPlayer = Math.random() < 0.5 ? 1 : 2;
        gameActive = true;
        resolve(currentPlayer);
        return;
      }
      var hostSpan = document.createElement("span");
      hostSpan.textContent = player1Emoji;
      hostSpan.className = "randomizer-emoji";
      var guestSpan = document.createElement("span");
      guestSpan.textContent = player2Emoji;
      guestSpan.className = "randomizer-emoji";
      randomizerEl.innerHTML = "";
      var label = document.createElement("div");
      label.textContent = "Deciding who starts...";
      randomizerEl.appendChild(label);
      var row = document.createElement("div");
      row.appendChild(hostSpan);
      row.appendChild(guestSpan);
      randomizerEl.appendChild(row);
      var cycles = 6;
      var current = 0;
      var interval = setInterval(function () {
        hostSpan.style.opacity = current % 2 === 0 ? "1" : "0.3";
        guestSpan.style.opacity = current % 2 === 1 ? "1" : "0.3";
        current++;
        if (current >= cycles) {
          clearInterval(interval);
          currentPlayer = Math.random() < 0.5 ? 1 : 2;
          randomizerEl.innerHTML = "";
          var winnerSpan = document.createElement("span");
          winnerSpan.textContent = currentPlayer === 1 ? player1Emoji : player2Emoji;
          winnerSpan.className = "randomizer-emoji randomizer-selected";
          randomizerEl.appendChild(document.createTextNode("Starts first: "));
          randomizerEl.appendChild(winnerSpan);
          gameActive = true;
          gameStartTime = Date.now();
          gameEndTime = null;
          resultEl.textContent = "Player " + currentPlayer + "'s turn";
          updateDisplay();
          resolve(currentPlayer);
        }
      }, 300);
    });
  }

  function validateCustomEmoji(input) {
    var trimmed = input.trim();
    if (!trimmed) return { valid: false, error: "Please enter an emoji" };
    if (/<|>|&|"|'|`|\/|\|script/gi.test(trimmed)) return { valid: false, error: "Invalid characters detected" };
    var emojiRegex = /^(\p{Emoji_Presentation}|\p{Emoji}\uFE0F)(\u200D(\p{Emoji_Presentation}|\p{Emoji}\uFE0F))*$/u;
    if (!emojiRegex.test(trimmed)) return { valid: false, error: "Please enter a valid emoji" };
    if (Array.from(trimmed).length > 7) return { valid: false, error: "Emoji too complex, please use a simpler one" };
    return { valid: true, emoji: trimmed, error: "" };
  }

  function applyEmojiChoice(emoji) {
    var otherEmoji = pickingPlayer === 1 ? player2Emoji : player1Emoji;
    if (emoji === otherEmoji) {
      if (hintEl) {
        hintEl.textContent = "✗ That emoji is already taken by the other player";
        hintEl.style.color = "var(--danger)";
      }
      return false;
    }
    if (pickingPlayer === 1) {
      player1Emoji = emoji;
      sessionStorage.setItem("currentEmojiSelection", emoji);
    } else {
      player2Emoji = emoji;
    }
    if (player1EmojiEl) player1EmojiEl.textContent = player1Emoji;
    if (player2EmojiEl) player2EmojiEl.textContent = player2Emoji;
    closeModal();
    updateDisplay();
    return true;
  }

  function openModal(player) {
    pickingPlayer = player;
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
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "emoji-option";
      btn.textContent = emoji;
      btn.addEventListener("click", function () { applyEmojiChoice(emoji); });
      pickerEl.appendChild(btn);
    });
  }
  if (player1ChooseBtn) player1ChooseBtn.addEventListener("click", function () { openModal(1); });
  if (player2ChooseBtn) player2ChooseBtn.addEventListener("click", function () { openModal(2); });
  if (closeModalBtn) closeModalBtn.addEventListener("click", closeModal);
  if (modal) modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  if (useCustomBtn) useCustomBtn.addEventListener("click", function () {
    var result = validateCustomEmoji(customInput ? customInput.value : "");
    if (!result.valid) {
      if (hintEl) {
        hintEl.textContent = "✗ " + result.error;
        hintEl.style.color = "var(--danger)";
      }
      return;
    }
    applyEmojiChoice(result.emoji);
  });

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

  async function resetGame() {
    if (gameActive && boardHasMoves() && !window.confirm("Game is still in progress. Start a new game?")) return;
    board = Array(9).fill(null);
    updateDisplay();
    await runRandomizer();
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

  if (player1EmojiEl) player1EmojiEl.textContent = player1Emoji;
  if (player2EmojiEl) player2EmojiEl.textContent = player2Emoji;
  updateDisplay();
  runRandomizer();
})();
