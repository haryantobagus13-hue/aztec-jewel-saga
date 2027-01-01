import { isAdjacent } from "./grid.js";
import { findMatches } from "./match.js";

export function findValidHint(board) {
  const rows = board.length;
  const cols = board[0]?.length || 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const nr = row + dr, nc = col + dc;
        if (nr >= rows || nc >= cols) continue;
        const a = board[row][col], b = board[nr][nc];
        if (!a || !b) continue;
        if (a.special === "prism" || b.special === "prism") {
          return { a: { row, col }, b: { row: nr, col: nc } };
        }
        board[row][col] = b;
        board[nr][nc] = a;
        const valid = findMatches(board).length > 0 &&
          isAdjacent({ row, col }, { row: nr, col: nc });
        board[row][col] = a;
        board[nr][nc] = b;
        if (valid) return { a: { row, col }, b: { row: nr, col: nc } };
      }
    }
  }
  return null;
}

export function collectHammerCells(board, row, col) {
  const cells = new Set();
  if (board[row]?.[col]) cells.add(`${row},${col}`);
  return cells;
}

export function collectRowBlastCells(board, row) {
  const cells = new Set();
  const cols = board[0]?.length || 0;
  for (let col = 0; col < cols; col++) {
    if (board[row]?.[col]) cells.add(`${row},${col}`);
  }
  return cells;
}