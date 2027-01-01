export function findMatches(board) {
  if (!Array.isArray(board) || !board.length || !Array.isArray(board[0])) return [];
  const rows = board.length, cols = board[0].length, groups = [];
  for (let r = 0; r < rows; r++) {
    let c = 0;
    while (c < cols) {
      const base = board[r][c];
      if (!base) { c++; continue; }
      let end = c + 1;
      while (end < cols && board[r][end]?.type === base.type) end++;
      if (end - c >= 3) groups.push({ orientation: "h", type: base.type, cells: Array.from({ length: end - c }, (_, k) => ({ row: r, col: c + k })) });
      c = end;
    }
  }
  for (let c = 0; c < cols; c++) {
    let r = 0;
    while (r < rows) {
      const base = board[r][c];
      if (!base) { r++; continue; }
      let end = r + 1;
      while (end < rows && board[end][c]?.type === base.type) end++;
      if (end - r >= 3) groups.push({ orientation: "v", type: base.type, cells: Array.from({ length: end - r }, (_, k) => ({ row: r + k, col: c })) });
      r = end;
    }
  }
  return groups;
}

function pickAnchor(cells, swapAnchor) {
  if (swapAnchor && cells.some(cell => cell.row === swapAnchor.row && cell.col === swapAnchor.col)) return { row: swapAnchor.row, col: swapAnchor.col };
  return cells[Math.floor(cells.length / 2)];
}

export function planMatchResolution(board, groups, swapAnchor = null) {
  const toClear = new Set(), specialsToCreate = [], used = new Set();
  for (let i = 0; i < groups.length; i++) {
    if (used.has(i)) continue;
    const group = groups[i];
    const groupSet = new Set(group.cells.map(cell => `${cell.row},${cell.col}`));
    const partner = groups.findIndex((candidate, j) => j !== i && !used.has(j) && group.orientation !== candidate.orientation && candidate.cells.some(cell => groupSet.has(`${cell.row},${cell.col}`)));
    if (partner >= 0) {
      used.add(i); used.add(partner);
      const combined = [...group.cells, ...groups[partner].cells];
      combined.forEach(cell => toClear.add(`${cell.row},${cell.col}`));
      specialsToCreate.push({ ...pickAnchor(combined, swapAnchor), type: group.type, special: "bomb" });
      continue;
    }
    used.add(i);
    group.cells.forEach(cell => toClear.add(`${cell.row},${cell.col}`));
    if (group.cells.length >= 5) specialsToCreate.push({ ...pickAnchor(group.cells, swapAnchor), type: group.type, special: "prism" });
    else if (group.cells.length === 4) specialsToCreate.push({ ...pickAnchor(group.cells, swapAnchor), type: group.type, special: group.orientation === "h" ? "line_v" : "line_h" });
  }
  // A special gem is placed only on a cell that is part of the clear set.
  return { toClear, specialsToCreate };
}
