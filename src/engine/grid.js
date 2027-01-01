export const DEFAULT_GEMS = ["jade", "turquoise", "ruby", "amber", "amethyst", "sunstone"];
let nextTileId = 1;

export function createTile(type, row, col, special = null) {
  return { id: nextTileId++, type, special, row, col, x: col, y: row, targetX: col, targetY: row, scaleX: 1, scaleY: 1, landTimer: 0 };
}

export function createBoard(rows = 8, cols = 8, gemTypes = DEFAULT_GEMS) {
  if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 3 || cols < 3) {
    throw new RangeError("Board harus minimal 3×3.");
  }
  if (!Array.isArray(gemTypes) || gemTypes.length < 3) throw new Error("Minimal tiga jenis gem diperlukan.");
  const board = Array.from({ length: rows }, () => Array(cols).fill(null));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const forbidden = new Set();
      if (c >= 2 && board[r][c - 1]?.type === board[r][c - 2]?.type) forbidden.add(board[r][c - 1].type);
      if (r >= 2 && board[r - 1][c]?.type === board[r - 2][c]?.type) forbidden.add(board[r - 1][c].type);
      const candidates = gemTypes.filter(gem => !forbidden.has(gem));
      const tile = createTile(candidates[Math.floor(Math.random() * candidates.length)] || gemTypes[0], r, c);
      tile.y = r - 4 - (r % 3);
      board[r][c] = tile;
    }
  }
  return board;
}

export function isAdjacent(a, b) {
  return Boolean(a && b && Math.abs(a.row - b.row) + Math.abs(a.col - b.col) === 1);
}

export function swapBoardTiles(board, a, b) {
  if (!board?.[a.row]?.[a.col] || !board?.[b.row]?.[b.col]) return false;
  const first = board[a.row][a.col], second = board[b.row][b.col];
  board[a.row][a.col] = second;
  board[b.row][b.col] = first;
  first.row = b.row; first.col = b.col; first.targetX = b.col; first.targetY = b.row;
  second.row = a.row; second.col = a.col; second.targetX = a.col; second.targetY = a.row;
  return true;
}

export function boardHasMatch(board) {
  const rows = board.length, cols = board[0]?.length || 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const type = board[r][c]?.type;
    if (!type) continue;
    if (c + 2 < cols && board[r][c + 1]?.type === type && board[r][c + 2]?.type === type) return true;
    if (r + 2 < rows && board[r + 1][c]?.type === type && board[r + 2][c]?.type === type) return true;
  }
  return false;
}

export function hasValidMove(board) {
  const rows = board.length, cols = board[0]?.length || 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    for (const [dr, dc] of [[1, 0], [0, 1]]) {
      const nr = r + dr, nc = c + dc;
      if (nr >= rows || nc >= cols) continue;
      const a = board[r][c], b = board[nr][nc];
      if (!a || !b) continue;
      if (a.special || b.special) return true;
      board[r][c] = b; board[nr][nc] = a;
      const matched = boardHasMatch(board);
      board[r][c] = a; board[nr][nc] = b;
      if (matched) return true;
    }
  }
  return false;
}
