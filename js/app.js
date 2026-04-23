// ניווט בין מסכים + הרכבה של כל שיעור.

const SCREENS = ['home', 'setup', 'moves', 'capture', 'check', 'checkmate', 'stalemate', 'castling'];
const SCREEN_TITLES = {
  home: 'לומדים שחמט',
  setup: 'סידור הלוח',
  moves: 'מהלכי הכלים',
  capture: 'לקיחת כלי',
  check: 'שח',
  checkmate: 'שח־מט',
  stalemate: 'פט',
  castling: 'הצרחה',
};

function showScreen(name) {
  SCREENS.forEach(s => {
    const el = document.getElementById('screen-' + s);
    if (el) el.classList.toggle('active', s === name);
  });
  document.getElementById('screen-title').textContent = SCREEN_TITLES[name] || 'לומדים שחמט';
  const homeBtn = document.getElementById('home-btn');
  homeBtn.classList.toggle('hidden', name === 'home');

  // טעינה עצלה של כל מסך
  if (name === 'setup') initSetupLesson();
  if (name === 'moves') initMovesLesson();
  if (name === 'capture') initCaptureLesson();
  if (name === 'check') initCheckLesson();
  if (name === 'checkmate') initCheckmateLesson();
  if (name === 'stalemate') initStalemateLesson();
  if (name === 'castling') initCastlingLesson();
}

// ניווט מהתפריט
document.querySelectorAll('.lesson-card').forEach(btn => {
  btn.addEventListener('click', () => showScreen(btn.dataset.screen));
});
document.getElementById('home-btn').addEventListener('click', () => showScreen('home'));

// =========================================================================
// שיעור: סידור הלוח
// =========================================================================
function initSetupLesson() {
  const tray = document.getElementById('setup-tray');
  const celebrate = document.getElementById('setup-celebrate');
  celebrate.classList.add('hidden');
  document.getElementById('setup-status').classList.remove('hidden');

  // בונה את לוח היעד (ריק)
  buildEmptyBoardEl('setup-board');

  // בונה 32 כלים במגש: 16 לבנים + 16 שחורים, מבולבלים.
  tray.innerHTML = '';
  const trayItems = [];
  let idCounter = 0;
  const trayOrder = [
    // לבנים
    'R','N','B','Q','K','B','N','R',
    'P','P','P','P','P','P','P','P',
    // שחורים
    'r','n','b','q','k','b','n','r',
    'p','p','p','p','p','p','p','p',
  ];
  // ערבוב קל
  for (let i = trayOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [trayOrder[i], trayOrder[j]] = [trayOrder[j], trayOrder[i]];
  }
  trayOrder.forEach(code => {
    const el = document.createElement('span');
    el.className = 'piece ' + (isWhitePiece(code) ? 'white' : 'black');
    el.textContent = PIECE_SYMBOLS[code];
    el.dataset.piece = code;
    el.dataset.trayId = 'tr' + (idCounter++);
    tray.appendChild(el);
    trayItems.push(el);
  });

  let remaining = 32;
  document.getElementById('setup-remaining').textContent = remaining;

  enableSetupDragAndDrop('setup-tray', 'setup-board', (targetSquare, pieceCode, trayItem) => {
    if (!trayItem || trayItem.classList.contains('used')) return;
    const correctSquare = findCorrectStartSquare(pieceCode);
    // מציאת הריבוע הנכון הזמין (יש חיילים/צריחים כפולים)
    const acceptable = acceptableSquaresFor(pieceCode);
    const cell = document.querySelector(`#setup-board [data-square="${targetSquare}"]`);
    if (acceptable.includes(targetSquare) && !cell.firstChild) {
      // נכון!
      placePiece('setup-board', targetSquare, pieceCode);
      trayItem.classList.add('used');
      trayItem.draggable = false;
      cell.classList.add('drop-good');
      setTimeout(() => cell.classList.remove('drop-good'), 400);
      remaining--;
      document.getElementById('setup-remaining').textContent = remaining;
      if (remaining === 0) {
        celebrate.classList.remove('hidden');
        document.getElementById('setup-status').classList.add('hidden');
      }
    } else {
      cell.classList.add('drop-bad');
      setTimeout(() => cell.classList.remove('drop-bad'), 500);
    }
  });

  document.getElementById('setup-restart').onclick = initSetupLesson;
}

// כל הריבועים שבהם הכלי הזה יכול להיות בלוח ההתחלתי (תומך חיילים/צריחים כפולים).
function acceptableSquaresFor(pieceCode) {
  const result = [];
  for (const [sq, code] of Object.entries(INITIAL_POSITION)) {
    if (code === pieceCode) result.push(sq);
  }
  // ניטרול ריבועים שכבר מאוכלסים בלוח היעד.
  return result.filter(sq => {
    const cell = document.querySelector(`#setup-board [data-square="${sq}"]`);
    return cell && !cell.firstChild;
  });
}

function findCorrectStartSquare(pieceCode) {
  for (const [sq, code] of Object.entries(INITIAL_POSITION)) {
    if (code === pieceCode) return sq;
  }
  return null;
}

// =========================================================================
// שיעור: מהלכי הכלים
// =========================================================================
function initMovesLesson() {
  const picker = document.getElementById('piece-picker');
  picker.innerHTML = '';
  const pieces = ['K', 'Q', 'R', 'B', 'N', 'P'];
  pieces.forEach(code => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.dataset.piece = code;
    btn.innerHTML = `<span class="big">${PIECE_SYMBOLS[code]}</span><span>${PIECE_NAMES_HE[code]}</span>`;
    btn.addEventListener('click', () => selectPieceForMoves(code));
    picker.appendChild(btn);
  });

  buildEmptyBoardEl('moves-board');
  document.getElementById('moves-piece-name').textContent = 'בחרו כלי';
  document.getElementById('moves-piece-desc').textContent = 'לחצו על אחד הכלים למעלה, ואז על הכלי בלוח כדי לראות לאן הוא יכול לזוז.';
}

function selectPieceForMoves(code) {
  document.querySelectorAll('#piece-picker button').forEach(b => {
    b.classList.toggle('active', b.dataset.piece === code);
  });
  const board = { ...PIECE_DEMO_POSITIONS[code] };
  renderPosition('moves-board', board);
  clearHighlights('moves-board');
  document.getElementById('moves-piece-name').textContent = PIECE_NAMES_HE[code];
  document.getElementById('moves-piece-desc').textContent = PIECE_DESCRIPTIONS_HE[code] + ' לחצו על הכלי לראות את המהלכים.';

  attachSquareClick('moves-board', (sq) => {
    clearHighlights('moves-board');
    const piece = board[sq];
    if (!piece || pieceColor(piece) !== 'white') return;
    const moves = legalMovesFor(sq, board);
    const cell = document.querySelector(`#moves-board [data-square="${sq}"]`);
    cell.classList.add('selected');
    moves.forEach(m => {
      const target = document.querySelector(`#moves-board [data-square="${m}"]`);
      const isCapture = board[m] && pieceColor(board[m]) !== 'white';
      target.classList.add(isCapture ? 'highlight-capture' : 'highlight');
    });
  });
}

// =========================================================================
// שיעורים עם דוגמאות מנווטות (לקיחה / שח / מט / פט)
// =========================================================================
function makeBrowser(listId, prefix, data, onShow) {
  let idx = 0;
  const total = data.length;
  const titleEl = document.getElementById(prefix + '-title');
  const descEl = document.getElementById(prefix + '-desc');
  const prevBtn = document.getElementById(prefix + '-prev');
  const nextBtn = document.getElementById(prefix + '-next');

  function render() {
    const item = data[idx];
    titleEl.textContent = `${item.title} (${idx + 1}/${total})`;
    descEl.textContent = item.desc;
    onShow(item);
  }

  prevBtn.onclick = () => { idx = (idx - 1 + total) % total; render(); };
  nextBtn.onclick = () => { idx = (idx + 1) % total; render(); };
  render();
}

// --------- לקיחה ---------
function initCaptureLesson() {
  buildEmptyBoardEl('capture-board');
  const feedback = document.getElementById('capture-feedback');

  makeBrowser('capture-list', 'capture', CAPTURE_PUZZLES, (puzzle) => {
    const board = { ...puzzle.board };
    renderPosition('capture-board', board);
    clearHighlights('capture-board');
    feedback.textContent = '';
    feedback.className = 'feedback';
    let selected = null;

    attachSquareClick('capture-board', (sq) => {
      const cell = document.querySelector(`#capture-board [data-square="${sq}"]`);
      if (!selected) {
        // בחירת הכלי הלבן
        if (board[sq] && pieceColor(board[sq]) === 'white') {
          selected = sq;
          clearHighlights('capture-board');
          cell.classList.add('selected');
          const moves = legalMovesFor(sq, board);
          moves.forEach(m => {
            const t = document.querySelector(`#capture-board [data-square="${m}"]`);
            t.classList.add(board[m] ? 'highlight-capture' : 'highlight');
          });
        }
        return;
      }

      // ניסיון לקיחה / תנועה
      const moves = legalMovesFor(selected, board);
      if (sq === selected) {
        selected = null;
        clearHighlights('capture-board');
        return;
      }
      if (moves.includes(sq)) {
        const capturedEnemy = !!board[sq];
        board[sq] = board[selected];
        delete board[selected];
        renderPosition('capture-board', board);
        clearHighlights('capture-board');
        if (sq === puzzle.target && capturedEnemy) {
          feedback.textContent = 'יפה! לקחת את הכלי! 🎉';
          feedback.className = 'feedback ok';
        } else {
          feedback.textContent = 'זזת למקום חוקי, אבל לא לקחת את הכלי היריב. נסו שוב.';
          feedback.className = 'feedback err';
        }
        selected = null;
      } else {
        feedback.textContent = 'לשם אי אפשר לזוז. בחרו ריבוע ירוק או אדום.';
        feedback.className = 'feedback err';
      }
    });
  });
}

// --------- שח ---------
function initCheckLesson() {
  buildEmptyBoardEl('check-board');
  makeBrowser('check-list', 'check', CHECK_POSITIONS, (item) => {
    const board = { ...item.board };
    renderPosition('check-board', board);
    clearHighlights('check-board');
    // מדגיש את המלך בשח ואת הכלי התוקף
    markKingInCheck('check-board', board, item.kingColor);
    // מדגיש את מקור התקיפה
    const kingSq = findKing(board, item.kingColor);
    const enemy = item.kingColor === 'white' ? 'black' : 'white';
    for (const [sq, piece] of Object.entries(board)) {
      if (!piece || pieceColor(piece) !== enemy) continue;
      if (legalMovesFor(sq, board).includes(kingSq)) {
        const cell = document.querySelector(`#check-board [data-square="${sq}"]`);
        if (cell) cell.classList.add('selected');
      }
    }
  });
}

// --------- שח-מט ---------
function initCheckmateLesson() {
  buildEmptyBoardEl('checkmate-board');
  makeBrowser('checkmate-list', 'checkmate', CHECKMATE_POSITIONS, (item) => {
    const board = { ...item.board };
    renderPosition('checkmate-board', board);
    clearHighlights('checkmate-board');
    markKingInCheck('checkmate-board', board, item.losingColor);
  });
}

// --------- פט ---------
function initStalemateLesson() {
  buildEmptyBoardEl('stalemate-board');
  makeBrowser('stalemate-list', 'stalemate', STALEMATE_POSITIONS, (item) => {
    const board = { ...item.board };
    renderPosition('stalemate-board', board);
    clearHighlights('stalemate-board');
    // אין שח — מדגיש את המלך רק לציון, לא באדום.
    const kingSq = findKing(board, item.stuckColor);
    if (kingSq) {
      const cell = document.querySelector(`#stalemate-board [data-square="${kingSq}"]`);
      if (cell) cell.classList.add('selected');
    }
  });
}

// --------- הצרחה ---------
function initCastlingLesson() {
  buildEmptyBoardEl('castling-board');
  makeBrowser('castling-list', 'castling', CASTLING_POSITIONS, (item) => {
    const board = { ...item.board };
    renderPosition('castling-board', board);
    clearHighlights('castling-board');
    item.highlightSquares.forEach(sq => {
      const cell = document.querySelector(`#castling-board [data-square="${sq}"]`);
      if (cell) cell.classList.add('selected');
    });
  });
}

// התחלה
showScreen('home');
