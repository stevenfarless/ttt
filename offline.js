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
  var player1El = document.getElementById("offline-player1");
  var player2El = document.getElementById("offline-player2");
  var player1EmojiEl = document.getElementById("offline-player1-emoji");
  var player2EmojiEl = document.getElementById("offline-player2-emoji");
  var player1ScoreEl = document.getElementById("offline-player1-score");
  var player2ScoreEl = document.getElementById("offline-player2-score");
  var modal = document.getElementById("offline-emoji-modal");
  var confirmModal = document.getElementById("confirmModal");
  var confirmYesBtn = document.getElementById("confirmYes");
  var confirmNoBtn = document.getElementById("confirmNo");
  var modalTitleEl = document.getElementById("offline-emoji-modal-title");
  var pickerEl = document.getElementById("offline-emoji-picker");
  var customInput = document.getElementById("offline-custom-emoji-input");
  var useCustomBtn = document.getElementById("offline-use-custom-emoji");
  var hintEl = document.getElementById("offline-custom-emoji-hint");
  var pickingPlayer = 1;
  var setupDone = false;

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
    // The active highlight CSS is keyed on data-player, so set it here;
    // without it the active class has no visible effect.
    if (player1El) player1El.setAttribute("data-player", currentPlayer === 1 ? "self" : "opponent");
    if (player2El) player2El.setAttribute("data-player", currentPlayer === 2 ? "self" : "opponent");
    if (player1El) player1El.classList.toggle("active", gameActive && currentPlayer === 1);
    if (player2El) player2El.classList.toggle("active", gameActive && currentPlayer === 2);
    if (player1ScoreEl) player1ScoreEl.textContent = scores[1];
    if (player2ScoreEl) player2ScoreEl.textContent = scores[2];
    updateTimer();
  }

  // First-player randomizer: the player indicators alternate a bright
  // flash highlight a few times, then settle on the starter, who stays
  // highlighted as the current player. No separate "Starts first" element.
  function runRandomizer() {
    return new Promise(function (resolve) {
      gameActive = false;
      updateDisplay();
      var cycles = 8;
      var current = 0;
      var interval = setInterval(function () {
        var showPlayer1 = current % 2 === 0;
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
          currentPlayer = Math.random() < 0.5 ? 1 : 2;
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
    updateDisplay();
    // Emojis are picked one after the other, before the game starts:
    // after Player 1 picks, Player 2 picks, then the game starts.
    if (pickingPlayer === 1) {
      openModal(2);
    } else {
      setupDone = true;
      closeModal();
      runRandomizer();
    }
    return true;
  }

  function openModal(player) {
    pickingPlayer = player;
    if (modalTitleEl) modalTitleEl.textContent = "Player " + player + ": Choose an emoji 😀";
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
  // No close control during setup: both players must pick before the
  // game starts, so the picker cannot be dismissed early.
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
    // #36: Do not wipe a game in progress without asking. The question
    // is an in-page modal, not a system dialog: system dialogs are
    // auto-dismissed by some browsers, which made Play Again look dead
    // when the game was in progress.
    if (gameActive && boardHasMoves()) {
      if (confirmModal) confirmModal.classList.remove("hidden");
      return;
    }
    await doOfflineReset();
  }

  async function doOfflineReset() {
    board = Array(9).fill(null);
    updateDisplay();
    await runRandomizer();
  }

  if (confirmYesBtn) confirmYesBtn.addEventListener("click", function () {
    if (confirmModal) confirmModal.classList.add("hidden");
    doOfflineReset();
  });
  if (confirmNoBtn) confirmNoBtn.addEventListener("click", function () {
    if (confirmModal) confirmModal.classList.add("hidden");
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

  var resetButton = document.getElementById("reset");
  if (resetButton) resetButton.addEventListener("click", resetGame);
  var backButton = document.getElementById("backToMenu");
  if (backButton) backButton.addEventListener("click", function () { window.location.href = "index.html"; });

  if (player1EmojiEl) player1EmojiEl.textContent = player1Emoji;
  if (player2EmojiEl) player2EmojiEl.textContent = player2Emoji;
  updateDisplay();
  // Emoji selection comes first: Player 1 picks, then Player 2 picks,
  // and only then does the randomizer start the game.
  resultEl.textContent = "Player 1, choose your emoji";
  openModal(1);
})();
