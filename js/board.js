// רינדור לוח ופעולות אינטראקציה.
// הלוח נבנה מ-8 שורות × 8 טורים. השורה העליונה במסך = שורה 8 (השחור).
// כל תא מקבל data-square="e4".

function buildEmptyBoardEl(containerId) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';
  for (let rank = 7; rank >= 0; rank--) {
    for (let file = 0; file <= 7; file++) {
      const sq = coordsToSquare(file, rank);
      const cell = document.createElement('div');
      cell.className = 'square ' + ((file + rank) % 2 === 0 ? 'dark' : 'light');
      cell.dataset.square = sq;
      container.appendChild(cell);
    }
  }
  return container;
}

function clearHighlights(containerId) {
  const container = document.getElementById(containerId);
  container.querySelectorAll('.square').forEach(sq => {
    sq.classList.remove('highlight', 'highlight-capture', 'selected', 'check-marker', 'drop-target', 'drop-good', 'drop-bad');
  });
}

function placePiece(containerId, square, pieceCode) {
  const cell = document.querySelector(`#${containerId} [data-square="${square}"]`);
  if (!cell) return;
  cell.innerHTML = '';
  if (!pieceCode) return;
  const span = document.createElement('span');
  span.className = 'piece ' + (isWhitePiece(pieceCode) ? 'white' : 'black');
  span.textContent = PIECE_SYMBOLS[pieceCode];
  span.dataset.piece = pieceCode;
  cell.appendChild(span);
}

// מצייר לוח מלא מאובייקט מצב.
function renderPosition(containerId, board) {
  const container = document.getElementById(containerId);
  if (!container.firstChild) buildEmptyBoardEl(containerId);
  container.querySelectorAll('.square').forEach(cell => { cell.innerHTML = ''; });
  for (const [sq, code] of Object.entries(board)) {
    if (code) placePiece(containerId, sq, code);
  }
}

function highlightSquares(containerId, squares, cls = 'highlight') {
  const container = document.getElementById(containerId);
  squares.forEach(sq => {
    const cell = container.querySelector(`[data-square="${sq}"]`);
    if (cell) cell.classList.add(cls);
  });
}

// מדגיש את ריבוע המלך בשח
function markKingInCheck(containerId, board, color) {
  const kingSq = findKing(board, color);
  if (!kingSq) return;
  if (!isInCheck(board, color)) return;
  const cell = document.querySelector(`#${containerId} [data-square="${kingSq}"]`);
  if (cell) cell.classList.add('check-marker');
}

// מחבר קליקים לפונקציה handler(square, event).
function attachSquareClick(containerId, handler) {
  const container = document.getElementById(containerId);
  container.onclick = (e) => {
    const cell = e.target.closest('.square');
    if (!cell) return;
    handler(cell.dataset.square, e);
  };
}

// ===== גרירה ושחרור עבור שיעור סידור הלוח =====
// מקבל tray (div של כלים) + board (div של הלוח) + callback onDrop(square, pieceCode, trayItem)
function enableSetupDragAndDrop(trayId, boardId, onDrop) {
  const tray = document.getElementById(trayId);
  const board = document.getElementById(boardId);

  // מאפשר גרירה של כלים במגש
  tray.querySelectorAll('.piece').forEach(el => {
    el.draggable = true;
    el.addEventListener('dragstart', e => {
      if (el.classList.contains('used')) { e.preventDefault(); return; }
      e.dataTransfer.setData('text/piece', el.dataset.piece);
      e.dataTransfer.setData('text/tray-id', el.dataset.trayId);
      el.classList.add('dragging');
    });
    el.addEventListener('dragend', () => el.classList.remove('dragging'));
  });

  // כל ריבוע יכול לקבל שחרור
  board.querySelectorAll('.square').forEach(cell => {
    cell.addEventListener('dragover', e => {
      e.preventDefault();
      cell.classList.add('drop-target');
    });
    cell.addEventListener('dragleave', () => cell.classList.remove('drop-target'));
    cell.addEventListener('drop', e => {
      e.preventDefault();
      cell.classList.remove('drop-target');
      const piece = e.dataTransfer.getData('text/piece');
      const trayId = e.dataTransfer.getData('text/tray-id');
      const trayItem = tray.querySelector(`[data-tray-id="${trayId}"]`);
      onDrop(cell.dataset.square, piece, trayItem);
    });
  });
}
