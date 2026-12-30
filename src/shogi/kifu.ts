// Kifu replay from the initial position.

import { err, ok, type Result } from "../result";
import { normalizeSfen } from "./canonical";
import type { ShogiData } from "./data";
import { japaneseSuffix, parseJapaneseMove, shogiJapaneseNotation } from "./japanese";
import { shogiLegalMoves, type ShogiMove } from "./moves";
import {
  canonicalKifuToken,
  kifuTokens,
  parseCompactMove,
  promotionChoice,
  type JapaneseMoveSpec,
} from "./notation";
import {
  SHOGI_GLYPHS,
  SHOGI_PROMOTED_GLYPHS,
  handCountsFromMap,
  shogiInitialState,
  type ShogiBoard,
} from "./pieces";
import { parseSfen } from "./sfen";

interface PlayedMove {
  readonly move: ShogiMove;
  readonly sente: boolean;
  readonly previousTo: number | null;
  readonly legal: readonly ShogiMove[];
}

interface ReplayState {
  board: ShogiBoard;
  hands: Map<string, number>;
  sente: boolean;
  previousTo: number | null;
  readonly played: string[];
  readonly playedMoves: PlayedMove[];
}

// Candidates matching one parsed move specification.
function candidatesForSpec(
  state: ReplayState,
  spec: JapaneseMoveSpec,
  to: number,
  legal: readonly ShogiMove[],
): ShogiMove[] {
  const candidates = legal.filter(
    (candidate) =>
      candidate.to === to &&
      candidate.pieceType === spec.pieceType &&
      candidate.wasPromoted === spec.wasPromoted,
  );
  if (spec.japaneseSuffix !== null) {
    // Japanese input must carry exactly the natural suffix: no
    // parentheses, no redundant or missing disambiguation, and
    // 不成 whenever declining promotion was a real choice.
    return candidates.filter(
      (candidate) => japaneseSuffix(candidate, legal, state.sente) === spec.japaneseSuffix,
    );
  }
  return candidates.filter(
    (candidate) =>
      (spec.promote === null || candidate.promote === spec.promote) &&
      // "=" is only for declining a promotion that was available.
      (!spec.declineMark || promotionChoice(candidate, legal)) &&
      (spec.drop === null || candidate.drop === spec.drop) &&
      (spec.capture === null ||
        (!candidate.drop && state.board[candidate.to] !== null) === spec.capture) &&
      (spec.fromHint === null || candidate.from === spec.fromHint),
  );
}

// One token resolved to exactly one legal move.
function selectMove(
  state: ReplayState,
  token: string,
  legal: readonly ShogiMove[],
): Result<ShogiMove> {
  if (/^[1-9][a-i][1-9][a-i]\+?$/.test(token) || /^[PLNSGBR]\*[1-9][a-i]$/.test(token)) {
    const move = legal.find((candidate) => candidate.notation === token);
    return move === undefined ? err(`Illegal kifu move: ${token}`) : ok(move);
  }
  const spec = parseCompactMove(token) ?? parseJapaneseMove(token);
  if (spec === null) return err(`Cannot parse kifu move: ${token}`);
  const to = spec.to ?? state.previousTo;
  if (to === null) return err(`同 has no previous move: ${token}`);
  const candidates = candidatesForSpec(state, spec, to, legal);
  if (candidates.length > 1)
    return err(`Ambiguous kifu move: ${token} (${candidates.map((c) => c.notation).join(", ")})`);
  const move = candidates[0];
  return move === undefined ? err(`Illegal kifu move: ${token}`) : ok(move);
}

// One played move recorded and applied.
function applyMove(state: ReplayState, move: ShogiMove, legal: readonly ShogiMove[]): void {
  state.playedMoves.push({ move, sente: state.sente, previousTo: state.previousTo, legal });
  state.played.push(canonicalKifuToken(move, legal, !move.drop && state.board[move.to] !== null));
  state.board = move.board;
  state.hands = move.hands;
  state.previousTo = move.to;
  state.sente = !state.sente;
}

// Canonical Japanese kifu for the played moves.
function canonicalJapanese(playedMoves: readonly PlayedMove[]): string {
  return playedMoves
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
    .join("");
}

// Kifu input replayed from the initial position.
export function parseShogiKifu(input: string): Result<ShogiData> {
  const tokens = kifuTokens(input);
  if (tokens.length === 0)
    return err(
      "Expected an SFEN, kifu (P-76 P-34 / P7f P3d / 7g7f 3c3d), or Japanese kifu (☗7六歩☖3四歩).",
    );
  const isJapanese = tokens.some((token) => /[^ -~]/.test(token));
  const isCompact = tokens.some((token) => parseCompactMove(token) !== null);
  const initial = shogiInitialState();
  const state: ReplayState = {
    board: initial.board,
    hands: initial.hands,
    sente: true,
    previousTo: null,
    played: [],
    playedMoves: [],
  };
  for (const token of tokens) {
    const legal = shogiLegalMoves(state.board, state.hands, state.sente, true);
    const selected = selectMove(state, token, legal);
    if (!selected.ok) return selected;
    applyMove(state, selected.value, legal);
  }
  const handCounts = handCountsFromMap(state.hands);
  // Feed the ply through so move number and diagram keep the real count;
  // the canonical SFEN in the result omits it.
  const sfen = `${normalizeSfen(state.board, state.sente ? "b" : "w", handCounts)} ${state.played.length + 1}`;
  const result = parseSfen(sfen);
  if (!result.ok) return result;
  // Legal move labels keep the destination and add 同 where the
  // move lands on the previous move's square: 3三同角.
  const legalMoveSuccessors = result.value.legalMoveSuccessors.map((successor) => {
    const dest = successor.move.includes("*") ? null : successor.move.slice(2, 4);
    const prev =
      state.previousTo === null
        ? null
        : `${9 - (state.previousTo % 9)}${"abcdefghi"[Math.floor(state.previousTo / 9)]}`;
    return dest !== null && dest === prev
      ? {
          ...successor,
          japanese: `${successor.japanese.slice(0, 2)}同${successor.japanese.slice(2)}`,
        }
      : successor;
  });
  return ok({
    ...result.value,
    legalMoveSuccessors,
    inputKind: isJapanese ? "japanese-kifu" : isCompact ? "kif" : "usi-kifu",
    movesApplied: state.played.length,
    kifu: state.played.join(" "),
    kifuJapanese: canonicalJapanese(state.playedMoves),
  });
}
