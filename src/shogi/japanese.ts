// Japanese kifu notation, natural suffix grammar.

import type { ShogiMove } from "./moves";
import { promotionChoice, type JapaneseMoveSpec } from "./notation";
import { SHOGI_GLYPHS, SHOGI_PROMOTED_GLYPHS, shogiFileOf, shogiRankOf } from "./pieces";

const KANJI_DIGITS: Readonly<Record<string, number>> = {
  一: 1,
  二: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};
const KANJI_PIECES: Readonly<Record<string, string>> = {
  歩: "P",
  香: "L",
  桂: "N",
  銀: "S",
  金: "G",
  角: "B",
  飛: "R",
  玉: "K",
  王: "K",
};
const KANJI_PROMOTED: Readonly<Record<string, string>> = {
  と: "P",
  杏: "L",
  圭: "N",
  全: "S",
  馬: "B",
  龍: "R",
  竜: "R",
};

export function parseJapaneseMove(token: string): JapaneseMoveSpec | null {
  let rest = token;
  let to: number | null;
  if (rest.startsWith("同")) {
    to = null;
    rest = rest.slice(1);
  } else {
    const dest = rest.match(/^([1-9])([一二三四五六七八九1-9])/);
    if (!dest) return null;
    const file = Number(dest[1]);
    const rank = KANJI_DIGITS[dest[2]!] ?? Number(dest[2]);
    to = (rank - 1) * 9 + (9 - file);
    rest = rest.slice(dest[0].length);
  }
  let pieceType: string | undefined;
  let wasPromoted = false;
  const promotedMatch = rest.match(/^(成香|成桂|成銀)/);
  if (promotedMatch) {
    pieceType = { 成香: "L", 成桂: "N", 成銀: "S" }[promotedMatch[1] as "成香"];
    wasPromoted = true;
    rest = rest.slice(2);
  } else if (rest[0] !== undefined && KANJI_PROMOTED[rest[0]]) {
    pieceType = KANJI_PROMOTED[rest[0]];
    wasPromoted = true;
    rest = rest.slice(1);
  } else if (rest[0] !== undefined && KANJI_PIECES[rest[0]]) {
    pieceType = KANJI_PIECES[rest[0]];
    rest = rest.slice(1);
  }
  if (pieceType === undefined) return null;
  // Natural suffix grammar only: relative position, movement, then
  // 成/不成/打. Parentheses and every other suffix are illegal; exact
  // necessity is checked against the generated suffix when matching.
  const suffix = rest.match(/^(?:右|左|直)?(?:上|寄|引)?(?:不成|成|打)?$/);
  if (suffix === null) return null;
  const promote = rest.endsWith("不成") ? false : rest.endsWith("成") ? true : null;
  const drop = rest.endsWith("打") ? true : null;
  return {
    to,
    pieceType,
    wasPromoted,
    promote,
    declineMark: false,
    drop,
    capture: null,
    fromHint: null,
    japaneseSuffix: rest,
  };
}

/** Movement mark from the mover's side: 上, 寄, or 引. */
function japaneseMovementMark(move: ShogiMove, sente: boolean): string {
  const fromRank = shogiRankOf(move.from!);
  const toRank = shogiRankOf(move.to);
  if (fromRank === toRank) return "寄";
  return (sente ? fromRank > toRank : fromRank < toRank) ? "上" : "引";
}

/**
 * Relative-position mark. Gold/silver and promoted minors compare the
 * origin with the destination (直 only for straight up); bishop/rook
 * kinds compare the two candidate origins with each other and never
 * use 直. Right and left are always from the mover's side.
 */
function japaneseRelativeMark(
  move: ShogiMove,
  candidates: readonly ShogiMove[],
  sente: boolean,
): string | null {
  const fromFile = shogiFileOf(move.from!);
  const toFile = shogiFileOf(move.to);
  const goldLike =
    move.pieceType === "G" ||
    move.pieceType === "S" ||
    (move.wasPromoted && "PLNS".includes(move.pieceType));
  if (goldLike && fromFile === toFile)
    return japaneseMovementMark(move, sente) === "上" ? "直" : null;
  if ("BR".includes(move.pieceType)) {
    const files = candidates.map((candidate) => shogiFileOf(candidate.from!));
    if (files.every((file) => file === fromFile)) return null;
    const leftmost = sente ? Math.max(...files) : Math.min(...files);
    return fromFile === leftmost ? "左" : "右";
  }
  if (fromFile === toFile) return null;
  return (sente ? fromFile > toFile : fromFile < toFile) ? "左" : "右";
}

/**
 * Natural disambiguation: movement first when it alone identifies the
 * piece, otherwise relative position alone, otherwise both in
 * relative-position then movement order.
 */
function japaneseDisambiguation(
  move: ShogiMove,
  legal: readonly ShogiMove[],
  sente: boolean,
): string {
  if (move.drop || move.from === null) return "";
  const candidates = legal.filter(
    (candidate) =>
      !candidate.drop &&
      candidate.to === move.to &&
      candidate.pieceType === move.pieceType &&
      candidate.wasPromoted === move.wasPromoted &&
      candidate.promote === move.promote,
  );
  if (candidates.length <= 1) return "";
  const movement = japaneseMovementMark(move, sente);
  if (candidates.filter((c) => japaneseMovementMark(c, sente) === movement).length === 1)
    return movement;
  const relative = japaneseRelativeMark(move, candidates, sente);
  if (
    relative !== null &&
    candidates.filter((c) => japaneseRelativeMark(c, candidates, sente) === relative).length === 1
  )
    return relative;
  if (relative !== null && relative !== "直") return `${relative}${movement}`;
  return relative ?? movement;
}

/** Full natural suffix after the piece glyph. */
export function japaneseSuffix(
  move: ShogiMove,
  legal: readonly ShogiMove[],
  sente: boolean,
): string {
  // 打 only where a board piece of the same kind could also move there.
  const dropMark =
    move.drop &&
    legal.some(
      (candidate) =>
        !candidate.drop &&
        candidate.to === move.to &&
        candidate.pieceType === move.pieceType &&
        !candidate.wasPromoted,
    )
      ? "打"
      : "";
  const final = move.promote ? "成" : promotionChoice(move, legal) ? "不成" : dropMark;
  return `${japaneseDisambiguation(move, legal, sente)}${final}`;
}

/** Natural Japanese notation: destination, piece, exact suffix. */
export function shogiJapaneseNotation(
  move: ShogiMove,
  legal: readonly ShogiMove[],
  sente: boolean,
): string {
  const file = "987654321"[move.to % 9]!;
  const rank = "一二三四五六七八九"[Math.floor(move.to / 9)]!;
  const glyph = move.wasPromoted
    ? (SHOGI_PROMOTED_GLYPHS[move.pieceType] ?? SHOGI_GLYPHS[move.pieceType]!)
    : SHOGI_GLYPHS[move.pieceType]!;
  return `${file}${rank}${glyph}${japaneseSuffix(move, legal, sente)}`;
}
