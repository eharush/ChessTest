// חישוב מהלכים חוקיים לכלים. לא כולל אן-פסאן והצרחה (שומרים פשוט לגיל 8).
// מחזיר מערך ריבועים (שמות כמו 'e4').

function slide(board, fromFile, fromRank, df, dr, color) {
  const results = [];
  let f = fromFile + df, r = fromRank + dr;
  while (f >= 0 && f <= 7 && r >= 0 && r <= 7) {
    const sq = coordsToSquare(f, r);
    const occupant = board[sq];
    if (!occupant) {
      results.push(sq);
    } else {
      if (pieceColor(occupant) !== color) results.push(sq); // לקיחה
      break;
    }
    f += df; r += dr;
  }
  return results;
}

function pawnMoves(board, sq, color) {
  const { file, rank } = squareToCoords(sq);
  const dir = color === 'white' ? 1 : -1;
  const startRank = color === 'white' ? 1 : 6;
  const results = [];

  // צעד אחד קדימה
  const oneAhead = coordsToSquare(file, rank + dir);
  if (oneAhead && !board[oneAhead]) {
    results.push(oneAhead);
    // צעד כפול מהעמדה ההתחלתית
    if (rank === startRank) {
      const twoAhead = coordsToSquare(file, rank + 2 * dir);
      if (twoAhead && !board[twoAhead]) results.push(twoAhead);
    }
  }
  // לקיחה באלכסון
  for (const df of [-1, 1]) {
    const diag = coordsToSquare(file + df, rank + dir);
    if (diag && board[diag] && pieceColor(board[diag]) !== color) {
      results.push(diag);
    }
  }
  return results;
}

function knightMoves(board, sq, color) {
  const { file, rank } = squareToCoords(sq);
  const deltas = [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];
  const results = [];
  for (const [df, dr] of deltas) {
    const t = coordsToSquare(file + df, rank + dr);
    if (!t) continue;
    const occ = board[t];
    if (!occ || pieceColor(occ) !== color) results.push(t);
  }
  return results;
}

function rookMoves(board, sq, color) {
  const { file, rank } = squareToCoords(sq);
  return [
    ...slide(board, file, rank, 1, 0, color),
    ...slide(board, file, rank, -1, 0, color),
    ...slide(board, file, rank, 0, 1, color),
    ...slide(board, file, rank, 0, -1, color),
  ];
}

function bishopMoves(board, sq, color) {
  const { file, rank } = squareToCoords(sq);
  return [
    ...slide(board, file, rank, 1, 1, color),
    ...slide(board, file, rank, 1, -1, color),
    ...slide(board, file, rank, -1, 1, color),
    ...slide(board, file, rank, -1, -1, color),
  ];
}

function queenMoves(board, sq, color) {
  return [...rookMoves(board, sq, color), ...bishopMoves(board, sq, color)];
}

function kingMoves(board, sq, color) {
  const { file, rank } = squareToCoords(sq);
  const results = [];
  for (let df = -1; df <= 1; df++) {
    for (let dr = -1; dr <= 1; dr++) {
      if (!df && !dr) continue;
      const t = coordsToSquare(file + df, rank + dr);
      if (!t) continue;
      const occ = board[t];
      if (!occ || pieceColor(occ) !== color) results.push(t);
    }
  }
  return results;
}

function legalMovesFor(sq, board) {
  const piece = board[sq];
  if (!piece) return [];
  const color = pieceColor(piece);
  const type = pieceType(piece);
  switch (type) {
    case 'P': return pawnMoves(board, sq, color);
    case 'N': return knightMoves(board, sq, color);
    case 'R': return rookMoves(board, sq, color);
    case 'B': return bishopMoves(board, sq, color);
    case 'Q': return queenMoves(board, sq, color);
    case 'K': return kingMoves(board, sq, color);
    default: return [];
  }
}

// האם הריבוע target מותקף על ידי צבע attackerColor בלוח הנתון?
function isSquareAttackedBy(target, attackerColor, board) {
  for (const [sq, piece] of Object.entries(board)) {
    if (!piece) continue;
    if (pieceColor(piece) !== attackerColor) continue;
    const moves = legalMovesFor(sq, board);
    if (moves.includes(target)) return true;
  }
  return false;
}

// מחזיר את ריבוע המלך מהצבע המבוקש (או null).
function findKing(board, color) {
  const want = color === 'white' ? 'K' : 'k';
  for (const [sq, piece] of Object.entries(board)) {
    if (piece === want) return sq;
  }
  return null;
}

// האם המלך של color נמצא בשח?
function isInCheck(board, color) {
  const kingSq = findKing(board, color);
  if (!kingSq) return false;
  const enemy = color === 'white' ? 'black' : 'white';
  return isSquareAttackedBy(kingSq, enemy, board);
}
