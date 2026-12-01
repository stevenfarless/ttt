// computer.js
// Rule-based Computer opponent for single-player Tic Tac Toe (issue #41).
// Pure functions, no side effects, no minimax, no search, no ML.
// The board is an array of 9 cells: null for empty, or a player's mark.
// The functions take the two marks (me, opponent) so they work with
// whatever the app uses (host/guest, 1/2, X/O) instead of hardcoding any.

export const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const CORNERS = [0, 2, 6, 8];
const SIDES = [1, 3, 5, 7];
const OPPOSITE_CORNERS = [[0, 8], [2, 6]];

// The empty cells on the board, in index order.
function openCells(board) {
  const cells = [];
  for (let i = 0; i < 9; i++) {
    if (board[i] === null || board[i] === undefined) cells.push(i);
  }
  return cells;
}

// A random open cell, or null when the board is full.
export function randomOpenCell(board) {
  const cells = openCells(board);
  if (cells.length === 0) return null;
  return cells[Math.floor(Math.random() * cells.length)];
}

// A random open corner, or null when none is open.
export function randomOpenCorner(board) {
  const cells = CORNERS.filter((i) => board[i] === null || board[i] === undefined);
  if (cells.length === 0) return null;
  return cells[Math.floor(Math.random() * cells.length)];
}

// A random open side, or null when none is open.
export function randomOpenSide(board) {
  const cells = SIDES.filter((i) => board[i] === null || board[i] === undefined);
  if (cells.length === 0) return null;
  return cells[Math.floor(Math.random() * cells.length)];
}

// The cell that completes a line for `player`, or null when there is none.
// A line counts when exactly 2 of its cells are `player` and 1 is empty.
export function findWinningMove(board, player) {
  for (const [a, b, c] of LINES) {
    const cells = [board[a], board[b], board[c]];
    const mine = cells.filter((v) => v === player).length;
    const empty = [a, b, c].filter((i) => board[i] === null || board[i] === undefined);
    if (mine === 2 && empty.length === 1) return empty[0];
  }
  return null;
}

// The number of winning threats `player` has: lines with exactly 2 of
// the player and 1 empty cell. Two or more means a fork is on the board.
export function countThreats(board, player) {
  let threats = 0;
  for (const [a, b, c] of LINES) {
    const cells = [board[a], board[b], board[c]];
    const mine = cells.filter((v) => v === player).length;
    const empty = cells.filter((v) => v === null || v === undefined).length;
    if (mine === 2 && empty === 1) threats++;
  }
  return threats;
}

// The cell that creates a fork for `player`: placing there leaves two
// separate lines each one move away from a win. Returns null when no
// fork exists. (Win is checked first by the caller, so no line already
// has 2 of the player plus an empty cell, which means any line counted
// here must run through the placed cell.)
export function findForkMove(board, player) {
  for (const i of openCells(board)) {
    const trial = board.slice();
    trial[i] = player;
    if (countThreats(trial, player) >= 2) return i;
  }
  return null;
}

// Stop the opponent from forking. Only relevant when the opponent can
// actually fork; otherwise there is nothing to stop and this returns
// null so the later steps (center, corner) get their turn. When a fork
// is threatened, first look for a move that creates our own two-in-a-row
// (a winning threat): the opponent must block it instead of forking.
// A threat only counts if the opponent's forced block does not hand
// them a fork of their own. Falls back to taking the opponent's fork
// cell. Taking the fork cell alone is not enough when the opponent has
// two fork threats at once, which is why the threat comes first.
export function findBlockingFork(board, player, opponent) {
  if (findForkMove(board, opponent) === null) return null;
  for (const i of openCells(board)) {
    const trial = board.slice();
    trial[i] = player;
    const myThreats = countThreats(trial, player);
    if (myThreats === 0) continue;
    if (myThreats >= 2) return i; // a fork of our own: wins outright
    const blockCell = findWinningMove(trial, player);
    const reply = trial.slice();
    reply[blockCell] = opponent;
    if (countThreats(reply, opponent) < 2) return i;
  }
  return findForkMove(board, opponent);
}

// The corner opposite the opponent's corner, or null. Pairs are
// (0,8) and (2,6). Keys off the OPPONENT's corner, not ours.
export function getOppositeCorner(board, opponent) {
  for (const [a, b] of OPPOSITE_CORNERS) {
    if (board[a] === opponent && (board[b] === null || board[b] === undefined)) return b;
    if (board[b] === opponent && (board[a] === null || board[a] === undefined)) return a;
  }
  return null;
}

// Pick the Computer's move. Levels:
// easy: 30% of the time take a win if one exists, else a block if one
//   exists; otherwise a random open cell.
// medium: win, block, fork, random open cell.
// hard: win, block, fork, block fork, center, opposite corner,
//   random open corner, random open side.
// Returns a cell index, or null when the board is full. Unknown levels
// play as medium.
export function chooseMove(board, level, me, opponent) {
  const win = findWinningMove(board, me);
  const block = findWinningMove(board, opponent);

  if (level === "easy") {
    if (Math.random() < 0.3) {
      if (win !== null) return win;
      if (block !== null) return block;
    }
    return randomOpenCell(board);
  }

  if (level === "hard") {
    if (win !== null) return win;
    if (block !== null) return block;
    const fork = findForkMove(board, me);
    if (fork !== null) return fork;
    const blockFork = findBlockingFork(board, me, opponent);
    if (blockFork !== null) return blockFork;
    if (board[4] === null || board[4] === undefined) return 4;
    const opposite = getOppositeCorner(board, opponent);
    if (opposite !== null) return opposite;
    const corner = randomOpenCorner(board);
    if (corner !== null) return corner;
    const side = randomOpenSide(board);
    if (side !== null) return side;
    return randomOpenCell(board);
  }

  // Medium (and any unknown level).
  if (win !== null) return win;
  if (block !== null) return block;
  const fork = findForkMove(board, me);
  if (fork !== null) return fork;
  return randomOpenCell(board);
}
