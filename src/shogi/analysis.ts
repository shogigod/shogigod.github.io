// Board diagram, position hash, and entering-king analysis.

import { SHOGI_GLYPHS, SHOGI_PROMOTED_GLYPHS, type ShogiBoard } from "./pieces";

const KANJI_NUMERALS = [
  "",
  "",
  "二",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
  "十",
  "十一",
  "十二",
  "十三",
  "十四",
  "十五",
  "十六",
  "十七",
  "十八",
];

// Hand line in BOD order.
export function handText(
  handCounts: ReadonlyMap<string, { sente: number; gote: number }>,
  sente: boolean,
): string {
  const parts: string[] = [];
  for (const type of "RBGSNLP") {
    const count = handCounts.get(type)?.[sente ? "sente" : "gote"] ?? 0;
    if (count > 0) parts.push(`${SHOGI_GLYPHS[type]}${KANJI_NUMERALS[count] ?? count}`);
  }
  return parts.length === 0 ? "なし" : parts.join("　");
}

/**
 * BOD format: gote hand, board with file/rank labels, sente hand.
 * Gote pieces carry a "v" prefix, empty squares are "・".
 */
export function shogiDiagram(
  board: ShogiBoard,
  handCounts: ReadonlyMap<string, { sente: number; gote: number }>,
): string {
  const rows: string[] = [
    `後手の持駒：${handText(handCounts, false)}`,
    "  ９ ８ ７ ６ ５ ４ ３ ２ １",
    "+---------------------------+",
  ];
  for (let y = 0; y < 9; y += 1) {
    let row = "|";
    for (let x = 0; x < 9; x += 1) {
      const piece = board[y * 9 + x] ?? null;
      if (piece === null) row += " ・";
      else {
        const glyph = piece.promoted
          ? (SHOGI_PROMOTED_GLYPHS[piece.type] ?? SHOGI_GLYPHS[piece.type] ?? piece.type)
          : (SHOGI_GLYPHS[piece.type] ?? piece.type);
        row += piece.sente ? (glyph.length === 1 ? ` ${glyph}` : glyph) : `v${glyph}`;
      }
    }
    rows.push(`${row}|${"一二三四五六七八九"[y]}`);
  }
  rows.push("+---------------------------+");
  rows.push(`先手の持駒：${handText(handCounts, true)}`);
  return rows.join("\n");
}

const MASK64 = (1n << 64n) - 1n;

/** splitmix64 stream from a fixed seed: deterministic Zobrist keys. */
function splitmix64(seed: bigint): () => bigint {
  let state = seed & MASK64;
  return () => {
    state = (state + 0x9e3779b97f4a7c15n) & MASK64;
    let z = state;
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64;
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK64;
    return (z ^ (z >> 31n)) & MASK64;
  };
}

function hashHex(hash: bigint): string {
  return hash.toString(16).padStart(16, "0");
}

// Zobrist keys generated once, shared by every hash.
const HASH_KEYS = (() => {
  const next = splitmix64(0x646174612d73686fn); // "data-sho"
  // Board keys: 8 piece types (PLNSGBRK) x promoted x side x 81 squares.
  const board = Array.from({ length: 8 * 2 * 2 * 81 }, () => next());
  // Hand keys: 7 types x side x count up to 18.
  const hand = Array.from({ length: 7 * 2 * 19 }, () => next());
  return { board, hand, side: next() };
})();

export function shogiHash(
  board: ShogiBoard,
  handCounts: ReadonlyMap<string, { sente: number; gote: number }>,
  senteToMove: boolean,
): string {
  const { board: boardKeys, hand: handKeys, side: sideKey } = HASH_KEYS;
  let hash = 0n;
  board.forEach((piece, square) => {
    if (piece === null || piece === undefined) return;
    const index =
      (("PLNSGBRK".indexOf(piece.type) * 2 + (piece.promoted ? 1 : 0)) * 2 +
        (piece.sente ? 0 : 1)) *
        81 +
      square;
    hash ^= boardKeys[index]!;
  });
  for (const [piece, counts] of handCounts) {
    if (counts.sente > 0)
      hash ^= handKeys[("PLNSGBRK".indexOf(piece) * 2 + 0) * 19 + counts.sente]!;
    if (counts.gote > 0) hash ^= handKeys[("PLNSGBRK".indexOf(piece) * 2 + 1) * 19 + counts.gote]!;
  }
  if (!senteToMove) hash ^= sideKey;
  return hashHex(hash);
}

export function shogiDeclarationPoints(
  board: ShogiBoard,
  handCounts: ReadonlyMap<string, { sente: number; gote: number }>,
  sente: boolean,
): number {
  let points = 0;
  board.forEach((piece, i) => {
    if (piece === null || piece.sente !== sente || piece.type === "K") return;
    const y = Math.floor(i / 9);
    if (sente ? y <= 2 : y >= 6) points += piece.type === "R" || piece.type === "B" ? 5 : 1;
  });
  for (const [piece, counts] of handCounts)
    points += (sente ? counts.sente : counts.gote) * (piece === "R" || piece === "B" ? 5 : 1);
  return points;
}

export function shogiKingInCamp(board: ShogiBoard, sente: boolean): boolean {
  const king = board.findIndex((p) => p?.type === "K" && p.sente === sente);
  const y = Math.floor(king / 9);
  return sente ? y <= 2 : y >= 6;
}
