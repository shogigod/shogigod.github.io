// Kifu replay from the initial position.

import { err, ok, type Result } from "../result";
import type { ShogiData } from "./data";
import { japaneseSuffix, parseJapaneseMove, shogiJapaneseNotation } from "./japanese";
import { shogiLegalMoves, type ShogiMove } from "./moves";
import { canonicalKifuToken, kifuTokens, parseCompactMove, promotionChoice } from "./notation";
import {
  SHOGI_GLYPHS,
  SHOGI_PROMOTED_GLYPHS,
  handCountsFromMap,
  shogiInitialState,
} from "./pieces";
import { normalizeSfen, parseSfen } from "./sfen";

export function parseShogiKifu(input: string): Result<ShogiData> {
  const tokens = kifuTokens(input);
  if (tokens.length === 0)
    return err(
      "Expected an SFEN, kifu (P-76 P-34 / P7f P3d / 7g7f 3c3d), or Japanese kifu (☗7六歩☖3四歩).",
    );
  const isJapanese = tokens.some((token) => /[^ -~]/.test(token));
  const isCompact = tokens.some((token) => parseCompactMove(token) !== null);
  let { board, hands } = shogiInitialState();
  let sente = true;
  let previousTo: number | null = null;
  const played: string[] = [];
  const playedMoves: {
    move: ShogiMove;
    sente: boolean;
    previousTo: number | null;
    legal: readonly ShogiMove[];
  }[] = [];
  for (const token of tokens) {
    const legal = shogiLegalMoves(board, hands, sente, true);
    let move: ShogiMove | undefined;
    if (/^[1-9][a-i][1-9][a-i]\+?$/.test(token) || /^[PLNSGBR]\*[1-9][a-i]$/.test(token)) {
      move = legal.find((candidate) => candidate.notation === token);
    } else {
      const spec = parseCompactMove(token) ?? parseJapaneseMove(token);
      if (spec === null) return err(`Cannot parse kifu move: ${token}`);
      const to = spec.to ?? previousTo;
      if (to === null) return err(`同 has no previous move: ${token}`);
      let candidates = legal.filter(
        (candidate) =>
          candidate.to === to &&
          candidate.pieceType === spec.pieceType &&
          candidate.wasPromoted === spec.wasPromoted,
      );
      if (spec.japaneseSuffix !== null) {
        // Japanese input must carry exactly the natural suffix: no
        // parentheses, no redundant or missing disambiguation, and
        // 不成 whenever declining promotion was a real choice.
        candidates = candidates.filter(
          (candidate) => japaneseSuffix(candidate, legal, sente) === spec.japaneseSuffix,
        );
      } else {
        candidates = candidates.filter(
          (candidate) =>
            (spec.promote === null || candidate.promote === spec.promote) &&
            // "=" is only for declining a promotion that was available.
            (!spec.declineMark || promotionChoice(candidate, legal)) &&
            (spec.drop === null || candidate.drop === spec.drop) &&
            (spec.capture === null ||
              (!candidate.drop && board[candidate.to] !== null) === spec.capture) &&
            (spec.fromHint === null || candidate.from === spec.fromHint),
        );
      }
      if (candidates.length > 1)
        return err(
          `Ambiguous kifu move: ${token} (${candidates.map((c) => c.notation).join(", ")})`,
        );
      move = candidates[0];
    }
    if (move === undefined) return err(`Illegal kifu move: ${token}`);
    playedMoves.push({ move, sente, previousTo, legal });
    played.push(canonicalKifuToken(move, legal, !move.drop && board[move.to] !== null));
    board = move.board;
    hands = move.hands;
    previousTo = move.to;
    sente = !sente;
  }
  const handCounts = handCountsFromMap(hands);
  // Feed the ply through so move number and diagram keep the real count;
  // the canonical SFEN in the result omits it.
  const sfen = `${normalizeSfen(board, sente ? "b" : "w", handCounts)} ${played.length + 1}`;
  const result = parseSfen(sfen);
  if (!result.ok) return result;
  return ok({
    ...result.value,
    inputKind: isJapanese ? "japanese-kifu" : isCompact ? "kif" : "usi-kifu",
    movesApplied: played.length,
    kifu: played.join(" "),
    kifuJapanese: playedMoves
      .map(({ move, sente: moveSente, previousTo: prev, legal }) => {
        const marker = moveSente ? "\u2617" : "\u2616";
        const suffix = japaneseSuffix(move, legal, moveSente);
        if (prev !== null && move.to === prev && !move.drop) {
          const glyph = move.wasPromoted
            ? (SHOGI_PROMOTED_GLYPHS[move.pieceType] ?? SHOGI_GLYPHS[move.pieceType]!)
            : SHOGI_GLYPHS[move.pieceType]!;
          return `${marker}同${glyph}${suffix}`;
        }
        return `${marker}${shogiJapaneseNotation(move, legal, moveSente)}`;
      })
      .join(""),
  });
}
