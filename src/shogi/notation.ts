// Compact kifu notation and kifu tokenisation.

import type { ShogiMove } from "./moves";
import { shogiFileOf, shogiRankOf } from "./pieces";

/**
 * Fullwidth digits/letters fold to halfwidth, so Japanese kifu accepts
 * ▲/△ or ☗/☖ markers with fullwidth or halfwidth digits in any
 * combination. Parentheses are never folded or accepted in Japanese
 * kifu. It canonicalises to the compact form ("P-76 P-34") like every
 * other kifu spelling.
 */
function normalizeKifuText(input: string): string {
  return input
    .replace(/[０-９]/g, (ch) => String(ch.charCodeAt(0) - 0xff10))
    .replace(/[Ａ-Ｚａ-ｚ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
}

/** Splits kifu text into move tokens (USI or Japanese), dropping markers. */
export function kifuTokens(input: string): string[] {
  const spaced = normalizeKifuText(input)
    .replace(/([▲△☗☖])/g, " $1")
    // Markerless Japanese concatenation: a new move starts at a file digit
    // or 同 right after a piece/suffix character.
    .replace(
      /(?<=[歩香桂銀金角飛玉王と杏圭全馬龍竜成打右左直上引寄])(?=[1-9][一二三四五六七八九]|同[歩香桂銀金角飛玉王と杏圭全馬龍竜])/g,
      " ",
    );
  const tokens: string[] = [];
  for (const raw of spaced.split(/[\s,、/_]+/)) {
    const token = raw.replace(/^[▲△☗☖]/, "").replace(/^\d+[.．:：]/, "");
    if (token === "" || /^(投了|中断|千日手|持将棋|詰み|切れ負け|反則)/.test(token)) continue;
    // Concatenated USI without separators is unambiguous (fixed move
    // shapes), so accept and split it too.
    if (/^(?:[1-9][a-i][1-9][a-i]\+?|[PLNSGBR]\*[1-9][a-i])+$/.test(token) && token.length > 5) {
      tokens.push(...token.match(/[1-9][a-i][1-9][a-i]\+?|[PLNSGBR]\*[1-9][a-i]/g)!);
    } else {
      tokens.push(token);
    }
  }
  return tokens;
}

export interface JapaneseMoveSpec {
  readonly to: number | null; // null means 同 (same square as previous)
  readonly pieceType: string;
  readonly wasPromoted: boolean;
  readonly promote: boolean | null;
  readonly declineMark: boolean; // explicit "=" in compact moves
  readonly drop: boolean | null;
  readonly capture: boolean | null;
  readonly fromHint: number | null;
  readonly japaneseSuffix: string | null;
}

/**
 * Compact kifu move, in either accepted spelling: piece, hyphen,
 * destination file/rank digits ("P-76", canonical) or piece plus
 * destination square ("P7f"). The hyphen may be omitted on input
 * ("P76") and redirects to the canonical form. "*" marks a drop,
 * "x" a capture (canonical on captures, omittable on input,
 * forbidden otherwise, and replacing the hyphen), a leading "+"
 * a promoted piece, a
 * trailing "+" promotion, a trailing "=" declining an available
 * promotion (canonical; omitting it redirects), and a full origin
 * written out before the hyphen ("G69-58") disambiguates.
 * No parentheses.
 */
// File/rank text to board index.
function squareIndex(file: string, rank: string): number {
  return (
    ((/[a-i]/.test(rank) ? rank.charCodeAt(0) - 96 : Number(rank)) - 1) * 9 + (9 - Number(file))
  );
}

export function parseCompactMove(token: string): JapaneseMoveSpec | null {
  const match = token.match(
    /^(\+)?([PLNSGBRK])(?:([1-9][1-9a-i])([x-])?|([x*-]))?([1-9][1-9a-i])([+=])?$/,
  );
  if (match === null) return null;
  const [, promotedMark, pieceType, originText, originMark, kindMark, destText, suffix] =
    match as unknown as (string | undefined)[];
  // Origin, when written, precedes the hyphen: "G69-58".
  const mark = originMark ?? kindMark;
  const fileText = destText![0];
  const rankText = destText![1];
  const wasPromoted = promotedMark === "+";
  const drop = mark === "*";
  const capture = mark === "x" ? true : null;
  if (wasPromoted && !"PLNSBR".includes(pieceType!)) return null;
  if (drop && (wasPromoted || suffix !== undefined || originText !== undefined)) return null;
  if (suffix !== undefined && (wasPromoted || !"PLNSBR".includes(pieceType!))) return null;
  return {
    to: squareIndex(fileText!, rankText!),
    pieceType: pieceType!,
    wasPromoted,
    promote: suffix === "+",
    declineMark: suffix === "=",
    drop,
    capture,
    fromHint: originText === undefined ? null : squareIndex(originText[0]!, originText[1]!),
    japaneseSuffix: null,
  };
}

/** Declining promotion was a real choice for this move. */
export function promotionChoice(move: ShogiMove, legal: readonly ShogiMove[]): boolean {
  return !move.promote && legal.some((c) => c.from === move.from && c.to === move.to && c.promote);
}

/** Another piece could have made the same destination-only token. */
function ambiguousOrigin(move: ShogiMove, legal: readonly ShogiMove[]): boolean {
  return legal.some(
    (c) =>
      c !== move &&
      c.to === move.to &&
      c.pieceType === move.pieceType &&
      c.wasPromoted === move.wasPromoted &&
      c.promote === move.promote &&
      c.drop === move.drop &&
      c.from !== move.from,
  );
}

/** Canonical compact token for a played move, given the legal moves then. */
export function canonicalKifuToken(
  move: ShogiMove,
  legal: readonly ShogiMove[],
  capture: boolean,
): string {
  // Origin written out in full only where another piece could have
  // made the same token; declining an available promotion is "=".
  const origin =
    ambiguousOrigin(move, legal) && move.from !== null
      ? `${shogiFileOf(move.from)}${shogiRankOf(move.from)}`
      : "";
  const suffix = move.promote ? "+" : promotionChoice(move, legal) ? "=" : "";
  return `${move.wasPromoted ? "+" : ""}${move.pieceType}${origin}${move.drop ? "*" : capture ? "x" : "-"}${shogiFileOf(move.to)}${shogiRankOf(move.to)}${suffix}`;
}
