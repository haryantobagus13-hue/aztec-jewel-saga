import { createTile } from "./grid.js";

export function expandSpecialClears(board, initialSet) {
  const rows = board.length, cols = board[0]?.length || 0;
  const queue = [...initialSet].map(key => {
    const [row, col] = key.split(",").map(Number);
    return { row, col };
  });
  const cleared = new Set(initialSet), triggered = new Set();
  while (queue.length) {
    const { row, col } = queue.shift();
    const key = `${row},${col}`;
    const tile = board[row]?.[col];
    if (!tile?.special || triggered.has(key)) continue;
    triggered.add(key);
    const push = (r, c) => {
      const nextKey = `${r},${c}`;
      if (r >= 0 && r < rows && c >= 0 && c < cols && !cleared.has(nextKey)) {
        cleared.add(nextKey); queue.push({ row: r, col: c });
      }
    };
    if (tile.special === "line_h") for (let c = 0; c < cols; c++) push(row, c);
    else if (tile.special === "line_v") for (let r = 0; r < rows; r++) push(r, col);
    else if (tile.special === "bomb") {
      for (let r = row - 1; r <= row + 1; r++) for (let c = col - 1; c <= col + 1; c++) push(r, c);
    } else if (tile.special === "prism") {
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (board[r][c]?.type === tile.type) push(r, c);
    }
  }
  return cleared;
}

export function applyGravityAndRefill(board, clearedSet, specialsToCreate, gemTypes) {
  const rows = board.length, cols = board[0]?.length || 0;
  const specialMap = new Map(specialsToCreate.map(special => [`${special.row},${special.col}`, special]));
  for (const key of clearedSet) {
    const [row, col] = key.split(",").map(Number);
    const special = specialMap.get(key);
    if (special) {
      const tile = createTile(special.type, row, col, special.special);
      tile.scaleX = tile.scaleY = 1.28;
      board[row][col] = tile;
    } else board[row][col] = null;
  }
  for (let col = 0; col < cols; col++) {
    let writeRow = rows - 1;
    for (let row = rows - 1; row >= 0; row--) {
      const tile = board[row][col];
      if (!tile) continue;
      if (row !== writeRow) {
        board[writeRow][col] = tile; board[row][col] = null;
        tile.row = writeRow; tile.col = col; tile.targetX = col; tile.targetY = writeRow; tile.landTimer = 0.14;
      }
      writeRow--;
    }
    let offset = 1;
    for (let row = writeRow; row >= 0; row--) {
      const tile = createTile(gemTypes[Math.floor(Math.random() * gemTypes.length)], row, col);
      tile.y = -offset++; tile.targetX = col; tile.targetY = row; tile.landTimer = 0.16;
      board[row][col] = tile;
    }
  }
}
