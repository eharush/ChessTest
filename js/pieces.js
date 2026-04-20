// הגדרות כלי השחמט: סמלי יוניקוד, שמות עבריים, תיאורים.
// מפתח פנימי: 'K','Q','R','B','N','P' (אותיות גדולות = לבן, קטנות = שחור).

const PIECE_SYMBOLS = {
  K: '\u2654', Q: '\u2655', R: '\u2656', B: '\u2657', N: '\u2658', P: '\u2659',
  k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F',
};

const PIECE_NAMES_HE = {
  K: 'מלך',   Q: 'מלכה', R: 'צריח', B: 'רץ', N: 'פרש', P: 'חייל',
};

const PIECE_DESCRIPTIONS_HE = {
  K: 'המלך זז ריבוע אחד לכל כיוון — קדימה, אחורה, ימינה, שמאלה או באלכסון. הוא הכלי הכי חשוב!',
  Q: 'המלכה היא הכלי הכי חזק. היא זזה לכל כיוון — ישר ובאלכסון — כמה ריבועים שתרצו.',
  R: 'הצריח זז רק בקווים ישרים — קדימה, אחורה, ימינה ושמאלה. לא באלכסון.',
  B: 'הרץ זז רק באלכסון. הוא נשאר תמיד על אותו צבע ריבוע.',
  N: 'הפרש קופץ בצורת האות L — שני ריבועים לכיוון אחד וריבוע נוסף הצידה. הוא הכלי היחיד שיכול לקפוץ מעל כלים!',
  P: 'החייל הולך קדימה בלבד. בצעד הראשון שלו הוא יכול ללכת ריבוע אחד או שניים. הוא לוקח כלים באלכסון.',
};

// סידור התחלתי מלא של הלוח.
// הלוח מיוצג כאובייקט: { 'a1': 'R', 'b1': 'N', ... }
// שורה 1 = לבן; שורה 8 = שחור (כמו שחמט רגיל).
const INITIAL_POSITION = (() => {
  const pos = {};
  const files = ['a','b','c','d','e','f','g','h'];
  const back = ['R','N','B','Q','K','B','N','R'];
  files.forEach((f, i) => {
    pos[`${f}1`] = back[i];
    pos[`${f}2`] = 'P';
    pos[`${f}7`] = 'p';
    pos[`${f}8`] = back[i].toLowerCase();
  });
  return pos;
})();

// עזר: ממיר ריבוע (a1..h8) לקואורדינטות (fileIndex 0..7, rankIndex 0..7)
// fileIndex=0 => a, rankIndex=0 => שורה 1 (צד לבן).
function squareToCoords(sq) {
  return { file: sq.charCodeAt(0) - 97, rank: parseInt(sq[1], 10) - 1 };
}
function coordsToSquare(file, rank) {
  if (file < 0 || file > 7 || rank < 0 || rank > 7) return null;
  return String.fromCharCode(97 + file) + (rank + 1);
}
function isWhitePiece(p) { return p && p === p.toUpperCase(); }
function isBlackPiece(p) { return p && p === p.toLowerCase(); }
function pieceType(p) { return p ? p.toUpperCase() : null; }
function pieceColor(p) { return !p ? null : (isWhitePiece(p) ? 'white' : 'black'); }
