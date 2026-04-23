# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the App

No build process — pure static site. Open directly or serve locally:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

No package manager, no dependencies, no environment variables needed.

## Architecture

Single-page Hebrew chess learning app for children (ages 8+) with 6 sequential lessons. Full RTL layout.

**JS loading order matters** (defined in `index.html`):
1. `js/pieces.js` — piece metadata (Unicode symbols, Hebrew names), initial board position object
2. `js/moves.js` — legal move calculation engine (`legalMovesFor(square, board)`, `isInCheck()`, `isSquareAttackedBy()`, `findKing()`)
3. `js/board.js` — DOM rendering (`renderPosition()`, `buildEmptyBoardEl()`) and drag-and-drop / click event handling
4. `js/lessons.js` — lesson content: position arrays for each lesson type (CAPTURE_PUZZLES, CHECK_POSITIONS, etc.)
5. `js/app.js` — screen navigation, lesson initialization, user interaction callbacks

**Board representation**: plain JS objects mapping square names (`'e4'`, `'a1'`) to piece codes (`'K'`, `'p'`, `'r'`). Uppercase = white, lowercase = black.

**Lesson screens** (in `index.html`): setup (drag pieces to starting squares), moves (click to highlight legal moves), capture, check, checkmate, stalemate, castling (diagram-only explanation).

**Move engine scope**: does not implement en passant, castling, or promotion — intentional for a beginner teaching tool. The castling lesson uses static board diagrams instead of interactive moves.

## Key Conventions

- CSS variables for all colors are defined at the top of `styles.css` (`--primary`, `--light-sq`, `--dark-sq`, etc.)
- Board is rendered as an 8×8 CSS Grid; squares get `.light` / `.dark` classes
- Hebrew is the display language throughout; all user-facing strings live in `js/pieces.js` and `js/lessons.js`
