// game-multiplayer.js

import { firebaseConfig, replayStoredLogs } from "./utils.js";

// Constants
const ANIMATION_DURATION = 600;

// ============================================
// REPLAY STORED LOGS FROM PREVIOUS PAGE
// ============================================
replayStoredLogs();

// Validate session and initialize Firebase
const roomCode = sessionStorage.getItem("roomCode");
const isHost = sessionStorage.getItem("isHost") === "true";
const mySymbol = sessionStorage.getItem("mySymbol");
const opponentSymbol = sessionStorage.getItem("opponentSymbol");
const myRole = isHost ? "host" : "guest";

if (!roomCode || !mySymbol || !opponentSymbol) {
  console.error("[GAME] ❌ Missing session data - redirecting to home");
  console.error("[GAME] Missing:", {
    roomCode: !roomCode,
    mySymbol: !mySymbol,
    opponentSymbol: !opponentSymbol,
  });
  window.location.href = "index.html";
}

if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const db = firebase.database();

// DOM References
const player1Indicator = document.querySelector(".player-indicator:nth-child(1)");
const player2Indicator = document.querySelector(".player-indicator:nth-child(2)");
const player1Emoji = document.getElementById("player1-emoji");
const player2Emoji = document.getElementById("player2-emoji");
const cells = document.querySelectorAll(".cell");
const result = document.getElementById("result");
const resetButton = document.getElementById("reset");
const backToMenuBtn = document.getElementById("backToMenu");
const board = document.getElementById("board");
const player1ScoreEl = document.getElementById("player1-score");
const player2ScoreEl = document.getElementById("player2-score");
const gameTimerEl = document.getElementById("game-timer");
const shareResultBtn = document.getElementById("shareResult");

// Game State
let gameBoard = Array(9).fill(null);
let previousBoard = Array(9).fill(null);
let gameActive = false;
let isMyTurn = isHost;
let roomRef = null;
let isLeavingGame = false;
let winLineOverlay = null;
let scores = { host: 0, guest: 0 };
let gameStartTime = Date.now();
let gameEndTime = null;
let firstPlayerShown = false;
const hostEmoji = isHost ? mySymbol : opponentSymbol;
const guestEmoji = isHost ? opponentSymbol : mySymbol;

function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return minutes + ":" + String(seconds).padStart(2, "0");
}

function updateScoreDisplay() {
  const myScore = scores[myRole] || 0;
  const oppScore = scores[myRole === "host" ? "guest" : "host"] || 0;
  if (player1ScoreEl) player1ScoreEl.textContent = myScore;
  if (player2ScoreEl) player2ScoreEl.textContent = oppScore;
}

function updateTimerDisplay() {
  if (!gameTimerEl) return;
  const end = gameEndTime || Date.now();
  gameTimerEl.textContent = formatDuration(end - gameStartTime);
}
setInterval(updateTimerDisplay, 1000);
updateScoreDisplay();
updateTimerDisplay();

function boardEmojiGrid() {
  return [0, 1, 2].map((row) => {
    return [0, 1, 2].map((col) => {
      const role = gameBoard[row * 3 + col];
      if (role === "host") return hostEmoji;
      if (role === "guest") return guestEmoji;
      return "⬜";
    }).join("");
  }).join("\n");
}

async function shareGameResult() {
  if (!shareResultBtn) return;
  const outcome = result ? result.textContent : "";
  const homeLink = window.location.origin + window.location.pathname.replace("game.html", "");
  const text = "Tic Tac Toe\n" + outcome + "\n" + boardEmojiGrid() + "\nScore: You " + (scores[myRole] || 0) + " - " + (scores[myRole === "host" ? "guest" : "host"] || 0) + " Opponent\nGame time: " + formatDuration((gameEndTime || Date.now()) - gameStartTime) + "\nPlay at " + homeLink;
  const originalText = shareResultBtn.textContent;
  try {
    if (navigator.share) {
      await navigator.share({ title: "Tic Tac Toe result", text });
      shareResultBtn.textContent = "✓ Shared!";
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(text);
      shareResultBtn.textContent = "✓ Copied!";
    } else {
      shareResultBtn.textContent = "Sharing is not available here";
    }
  } catch (error) {
    if (error && error.name !== "AbortError") {
      console.error("[GAME] Share result failed:", error);
      shareResultBtn.textContent = "❌ Share failed";
    }
  }
  setTimeout(() => { shareResultBtn.textContent = originalText; }, 2000);
}
if (shareResultBtn) shareResultBtn.addEventListener("click", shareGameResult);


// Set player emojis
if (player1Emoji) {
  player1Emoji.textContent = mySymbol;
}

if (player2Emoji) {
  player2Emoji.textContent = opponentSymbol;
}

/**
 * Updates the turn indicator highlight
 */
function updateTurnHighlight() {
  try {
    if (isMyTurn) {
      player1Indicator.classList.add("active");
      player1Indicator.setAttribute("data-player", "self");
      player2Indicator.classList.remove("active");
      player2Indicator.removeAttribute("data-player");
    } else {
      player1Indicator.classList.remove("active");
      player1Indicator.removeAttribute("data-player");
      player2Indicator.classList.add("active");
      player2Indicator.setAttribute("data-player", "opponent");
    }
  } catch (error) {
    console.error("[GAME] ❌ Error updating turn highlight:", error);
  }
}

/**
 * Checks for a winner on the board
 * @param {Array} board - The game board with 'host'/'guest' values
 * @returns {Object|null} Object with winner role and winning line, or null
 */
function checkWinner(board) {
  const lines = [
    [0, 1, 2], // Top row
    [3, 4, 5], // Middle row
    [6, 7, 8], // Bottom row
    [0, 3, 6], // Left column
    [1, 4, 7], // Middle column
    [2, 5, 8], // Right column
    [0, 4, 8], // Diagonal top-left to bottom-right
    [2, 4, 6], // Diagonal top-right to bottom-left
  ];

  for (let line of lines) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return { winner: board[a], winningLine: line };
    }
  }

  const isDraw = board.every((cell) => cell !== null);
  if (isDraw) {
    return { winner: "draw", winningLine: null };
  }

  return null;
}

/**
 * Updates the visual board display
 */
function updateBoard() {
  try {
    cells.forEach((cell, index) => {
      const role = gameBoard[index];
      let displaySymbol = "";
      if (role === "host") {
        displaySymbol = isHost ? mySymbol : opponentSymbol;
      } else if (role === "guest") {
        displaySymbol = isHost ? opponentSymbol : mySymbol;
      }

      cell.textContent = displaySymbol;
      cell.classList.remove("my-move", "opponent-move");
      cell.style.color = "";

      if (role === myRole) {
        cell.setAttribute("data-player", "self");
        cell.style.color = "#3B82F6";
        cell.classList.add("my-move");
      } else if (role && role !== myRole) {
        cell.setAttribute("data-player", "opponent");
        cell.style.color = "#EF4444";
        cell.classList.add("opponent-move");
      } else {
        cell.removeAttribute("data-player");
      }
    });
  } catch (error) {
    console.error("[GAME] ❌ Error updating board:", error);
  }
}

/**
 * Plays animation for a cell move
 * @param {number} index - The cell index
 */
function playMoveAnimation(index) {
  try {
    const cell = cells[index];
    cell.classList.add("clicked");
    setTimeout(() => {
      cell.classList.remove("clicked");
    }, ANIMATION_DURATION);
  } catch (error) {
    console.error("[GAME] ❌ Error playing animation:", error);
  }
}

/**
 * Creates and animates the win line overlay
 * @param {Array} winningLine - Array of three cell indices
 * @param {boolean} iWon - Whether the current player won
 */
function drawWinLine(winningLine, iWon) {
  if (!winningLine || winningLine.length !== 3) return;

  // Remove any existing win line
  if (winLineOverlay) {
    winLineOverlay.remove();
  }

  // Get board position
  const boardRect = board.getBoundingClientRect();

  // Create SVG overlay
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "win-line-overlay");
  svg.style.position = "absolute";
  svg.style.top = "0";
  svg.style.left = "0";
  svg.style.width = "100%";
  svg.style.height = "100%";
  svg.style.pointerEvents = "none";
  svg.style.zIndex = "10";

  // Calculate start and end positions
  const startCell = cells[winningLine[0]];
  const endCell = cells[winningLine[2]];

  const startRect = startCell.getBoundingClientRect();
  const endRect = endCell.getBoundingClientRect();

  const startX = startRect.left + startRect.width / 2 - boardRect.left;
  const startY = startRect.top + startRect.height / 2 - boardRect.top;
  const endX = endRect.left + endRect.width / 2 - boardRect.left;
  const endY = endRect.top + endRect.height / 2 - boardRect.top;

  // Create line element
  const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
  line.setAttribute("x1", startX);
  line.setAttribute("y1", startY);
  line.setAttribute("x2", startX);
  line.setAttribute("y2", startY);
  line.setAttribute("stroke", iWon ? "#3B82F6" : "#EF4444");
  line.setAttribute("stroke-width", "6");
  line.setAttribute("stroke-linecap", "round");
  line.setAttribute("class", "win-line");

  svg.appendChild(line);
  board.style.position = "relative";
  board.appendChild(svg);
  winLineOverlay = svg;

  // Animate the line drawing
  setTimeout(() => {
    line.style.transition = "all 0.8s cubic-bezier(0.4, 0, 0.2, 1)";
    line.setAttribute("x2", endX);
    line.setAttribute("y2", endY);
  }, 100);
}

/**
 * Triggers confetti celebration
 * @param {boolean} iWon - Whether the current player won
 */
function triggerConfetti(iWon) {
  if (!iWon) {
    // Add a subtle losing effect, e.g. red board glow or fade
    board.classList.add("loser-effect");
    setTimeout(() => {
      board.classList.remove("loser-effect");
    }, 3000);
    return;
  }

  if (typeof confetti === "undefined") {
    console.warn("[GAME] ⚠️ canvas-confetti library not loaded");
    return;
  }

  // Use player colors for confetti
  const colors = iWon
    ? ["#3B82F6", "#60A5FA", "#93C5FD", "#DBEAFE"] // Blue gradient for winner
    : ["#EF4444", "#F87171", "#FCA5A5", "#FEE2E2"]; // Red gradient for loser

  // Fire confetti from multiple angles
  const duration = 2500;
  const animationEnd = Date.now() + duration;
  const defaults = {
    startVelocity: 30,
    spread: 360,
    ticks: 60,
    zIndex: 1000,
    colors: colors
  };

  function randomInRange(min, max) {
    return Math.random() * (max - min) + min;
  }

  const interval = setInterval(function () {
    const timeLeft = animationEnd - Date.now();

    if (timeLeft <= 0) {
      return clearInterval(interval);
    }

    const particleCount = 50 * (timeLeft / duration);

    // Fire confetti from random positions
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
    });
    confetti({
      ...defaults,
      particleCount,
      origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
    });
  }, 250);
}

/**
 * Handles a cell click for making a move
 * @param {number} index - The cell index
 */
function makeMove(index) {
  if (!gameActive || !isMyTurn || gameBoard[index]) {
    return;
  }

  playMoveAnimation(index);
  roomRef.transaction(
    (room) => {
      try {
        if (!room) {
          return;
        }

        if (room.turn !== myRole) {
          return;
        }

        // Normalize board from Firebase
        let board = [];
        if (room.board) {
          for (let i = 0; i < 9; i++) {
            board[i] = room.board[i] || null;
          }
        } else {
          board = Array(9).fill(null);
        }

        if (board[index] !== null) {
          return;
        }

        // Make move - store role instead of emoji
        board[index] = myRole;

        // Convert back to Firebase format
        room.board = Object.fromEntries(board.map((val, i) => [i, val]));
        room.turn = isHost ? "guest" : "host";

        const winResult = checkWinner(board);
        if (winResult) {
          room.winner = winResult.winner;
          room.winningLine = winResult.winningLine;
          // #12: Increment the winner's score once, here in the move
          // transaction, so both clients cannot double-count it.
          if (winResult.winner === "host" || winResult.winner === "guest") {
            if (!room.scores) room.scores = { host: 0, guest: 0 };
            room.scores[winResult.winner] = (room.scores[winResult.winner] || 0) + 1;
          }
        }

        return room;
      } catch (error) {
        console.error("[GAME] ❌ Transaction error:", error);
        return;
      }
    },
    (error, committed, snapshot) => {
      if (error) {
        console.error("[GAME] ❌ Transaction failed:", error);
      } else if (committed && roomRef) {
        // #16: Keep lastUpdated fresh on every committed move.
        roomRef.update({ lastUpdated: firebase.database.ServerValue.TIMESTAMP }).catch(() => {});
      }
    }
  );
}

/**
 * Listens to Firebase game changes and updates local state
 */
function listenToGameChanges() {
  roomRef = db.ref("rooms/" + roomCode);
  roomRef.on(
    "value",
    (snapshot) => {
      try {
        // Skip processing if we're already leaving
        if (isLeavingGame) {
          return;
        }

        const room = snapshot.val();
        if (!room) {
          if (!isLeavingGame) {
            result.textContent = "Opponent left the game";
            setTimeout(() => {
              isLeavingGame = true;
              roomRef.off("value");
              window.location.href = "index.html";
            }, 2000);
          }
          return;
        }

        // Check if opponent wants to go back to menu
        if (room.playerLeftRequested) {
          if (!isLeavingGame) {
            isLeavingGame = true;
            roomRef.off("value");
            alert("Your opponent quit the game.");
            // #15: The player who is told the opponent left deletes the
            // room, so finished rooms do not linger in Firebase.
            roomRef.remove().catch(() => {});
            sessionStorage.clear();
            window.location.href = "index.html";
          }
          return;
        }

        // Normalize board
        if (room.board) {
          gameBoard = Array.isArray(room.board)
            ? room.board
            : Array.from({ length: 9 }, (_, i) => room.board[i] || null);
        } else {
          gameBoard = Array(9).fill(null);
        }

        // Detect opponent move and play animation
        for (let i = 0; i < 9; i++) {
          const changed = previousBoard[i] !== gameBoard[i];
          const isNewMove = gameBoard[i] !== null && gameBoard[i] !== undefined;
          if (changed && isNewMove) {
            playMoveAnimation(i);
          }
        }

        // A fresh board after a game had moves means the other player hit
        // Play Again: restart the timer on this client too.
        if (gameBoard.every((cell) => cell === null) && previousBoard.some((cell) => cell !== null) && !room.winner) {
          gameStartTime = Date.now();
          gameEndTime = null;
        }

        // Update previousBoard for next comparison
        previousBoard = gameBoard.map((cell) => cell);

        // Update game state
        isMyTurn = room.turn === myRole;
        if (room.scores) {
          scores = { host: room.scores.host || 0, guest: room.scores.guest || 0 };
          updateScoreDisplay();
        }
        updateBoard();
        updateTurnHighlight();

        // #29: Show the first-player animation once, for the starter the
        // room already recorded, on a fresh board.
        if (!firstPlayerShown && !room.winner && gameBoard.every((cell) => cell === null)) {
          firstPlayerShown = true;
          animateFirstPlayer(room.turn);
        }

        // Check for winner
        if (room.winner) {
          gameActive = false;
          if (gameEndTime === null) {
            gameEndTime = Date.now();
            updateTimerDisplay();
          }
          if (shareResultBtn) shareResultBtn.style.display = "";

          if (room.winner === "draw") {
            result.textContent = "It's a draw! (" + formatDuration(gameEndTime - gameStartTime) + ")";
          } else {
            const iWon = room.winner === myRole;
            result.textContent = (iWon ? "You win! 🎉" : "You lose") + " (" + formatDuration(gameEndTime - gameStartTime) + ")";

            // ✅ NEW: Draw win line and trigger confetti
            if (room.winningLine) {
              drawWinLine(room.winningLine, iWon);
            }
            triggerConfetti(iWon);
          }
        } else {
          gameActive = true;
          if (shareResultBtn) shareResultBtn.style.display = "none";
          result.textContent = isMyTurn ? "Your turn" : "Opponent's turn";
        }
      } catch (error) {
        console.error("[GAME] ❌ Error in listener:", error);
      }
    },
    (error) => {
      console.error("[GAME] ❌ Firebase listener error:", error);
    }
  );
}

/**
 * Resets the game state
 */
async function resetGame() {
  try {
    // #36: Do not wipe a game in progress without asking. A game with no
    // moves yet is not in progress, so Play Again there needs no prompt.
    // The old check asked even on an empty board, which made Play Again
    // look dead: the prompt was the only thing happening.
    const inProgress = gameBoard.some((cell) => cell !== null);
    if (inProgress && !window.confirm("Game is still in progress. Start a new game?")) {
      return;
    }
    gameActive = false;
    // Remove win line overlay
    if (winLineOverlay) {
      winLineOverlay.remove();
      winLineOverlay = null;
    }
    // #37 / #29: Randomize who starts the new game, with the animation.
    // The animation resolves to the chosen role ("host" or "guest").
    const starter = await randomizeFirstPlayer(hostEmoji, guestEmoji);
    const emptyBoard = Object.fromEntries(
      Array.from({ length: 9 }, (_, i) => [i, null])
    );
    await roomRef.update({
      board: emptyBoard,
      turn: starter,
      winner: null,
      winningLine: null,
      lastUpdated: firebase.database.ServerValue.TIMESTAMP,
    });
    gameBoard = Array(9).fill(null);
    previousBoard = Array(9).fill(null);
    isMyTurn = starter === myRole;
    gameActive = true;
    gameStartTime = Date.now();
    gameEndTime = null;
    firstPlayerShown = true;
    updateBoard();
    updateTurnHighlight();
    updateTimerDisplay();
    if (result) result.textContent = isMyTurn ? "Your turn" : "Opponent's turn";
    if (shareResultBtn) shareResultBtn.style.display = "none";
  } catch (error) {
    console.error("[GAME] ❌ Reset error:", error);
    gameActive = true;
  }
}

/**
 * Navigates back to menu and notifies opponent
 */
function goBackToMenu() {
  try {
    // Prevent re-entrance
    if (isLeavingGame) {
      return;
    }

    isLeavingGame = true;

    // Stop listening BEFORE updating Firebase
    roomRef.off("value");

    // Set flag to notify opponent
    roomRef
      .update({
        playerLeftRequested: true,
        lastUpdated: firebase.database.ServerValue.TIMESTAMP,
      })
      .then(() => {
        sessionStorage.clear();
        // Give opponent time to see notification before we completely leave,
        // then remove the room so it does not linger (#15).
        setTimeout(() => {
          roomRef.remove().catch(() => {});
          window.location.href = "index.html";
        }, 500);
      })
      .catch((error) => {
        console.error("[GAME] ❌ Error notifying opponent:", error);
        // Leave anyway if notification fails
        sessionStorage.clear();
        window.location.href = "index.html";
      });
  } catch (error) {
    console.error("[GAME] ❌ Navigation error:", error);
    sessionStorage.clear();
    window.location.href = "index.html";
  }
}

// Event Listeners
cells.forEach((cell, index) => {
  cell.setAttribute("role", "button");
  cell.setAttribute("tabindex", "0");
  cell.addEventListener("click", () => makeMove(index));
  cell.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      makeMove(index);
    }
  });
});

resetButton?.addEventListener("click", resetGame);
backToMenuBtn?.addEventListener("click", goBackToMenu);

// Initialize
listenToGameChanges();
updateTurnHighlight();

const randomizerContainer = document.getElementById("randomizer-container");

function animateFirstPlayer(forcedStarter) {
  return randomizeFirstPlayer(hostEmoji, guestEmoji, forcedStarter);
}

function randomizeFirstPlayer(hostEmoji, guestEmoji, forcedStarter) {
  return new Promise((resolve) => {
    randomizerContainer.style.color = "var(--info)";

    // Create emoji spans for animation
    const hostSpan = document.createElement("span");
    hostSpan.textContent = hostEmoji;
    hostSpan.className = "randomizer-emoji";

    const guestSpan = document.createElement("span");
    guestSpan.textContent = guestEmoji;
    guestSpan.className = "randomizer-emoji";

    // Show the label AND the emojis. The old code set the label text and
    // then cleared the container in the same tick, so the label was never
    // visible and only the emoji pair flashed.
    randomizerContainer.innerHTML = '';
    const label = document.createElement("div");
    label.textContent = "Deciding who starts...";
    randomizerContainer.appendChild(label);
    const row = document.createElement("div");
    row.appendChild(hostSpan);
    row.appendChild(guestSpan);
    randomizerContainer.appendChild(row);

    // Animation cycles count and interval
    let cycles = 6;
    let current = 0;
    let activeEmoji = null;

    const interval = setInterval(() => {
      // Alternate highlighting host and guest emoji
      hostSpan.style.opacity = current % 2 === 0 ? "1" : "0.3";
      guestSpan.style.opacity = current % 2 === 1 ? "1" : "0.3";
      current++;

      if (current >= cycles) {
        clearInterval(interval);

        // Randomly select starter, unless the caller forced one (the
        // starter already recorded in Firebase for a fresh game).
        activeEmoji = forcedStarter || (Math.random() < 0.5 ? "host" : "guest");
        randomizerContainer.innerHTML = '';

        // Show final result with highlight
        const winnerSpan = document.createElement("span");
        winnerSpan.textContent = activeEmoji === "host" ? hostEmoji : guestEmoji;
        winnerSpan.className = "randomizer-emoji randomizer-selected";

        randomizerContainer.appendChild(document.createTextNode("Starts first: "));
        randomizerContainer.appendChild(winnerSpan);

        // Resolve with selection result
        resolve(activeEmoji);
      }
    }, 300);
  });
}
