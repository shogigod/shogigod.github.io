// SFEN parsing and validation.

import { err, ok, type Result } from "../result";
import type { ShogiData } from "./data";
import { shogiKingAttacked, shogiLegalMoves } from "./moves";
import { SHOGI_PIECES, SHOGI_TOTALS, type ShogiBoard, type ShogiPiece } from "./pieces";
import { pieceCountsFor, positionData, type HandCounts } from "./position";

interface ParsedBoard {
  readonly board: ShogiBoard;
  readonly promotedOnBoard: number;
}

// Board field to board array.
function parseBoardField(boardField: string): Result<ParsedBoard> {
  const ranks = boardField.split("/");
  if (ranks.length !== 9) return err("SFEN board must have nine ranks.");
  const board: ShogiBoard = Array<ShogiPiece | null>(81).fill(null);
  let promotedOnBoard = 0;
  for (let y = 0; y < 9; y += 1) {
    let x = 0;
    let promoted = false;
    for (const ch of ranks[y]!) {
      if (/[1-9]/.test(ch)) {
        x += Number(ch);
        promoted = false;
      } else if (ch === "+") {
        if (promoted) return err("Invalid SFEN promotion marker.");
        promoted = true;
      } else if (/[A-Za-z]/.test(ch) && SHOGI_PIECES.includes(ch.toUpperCase())) {
        if (x > 8) return err("Each SFEN rank must total nine squares.");
        if (promoted && (ch.toUpperCase() === "G" || ch.toUpperCase() === "K"))
          return err("Gold and king cannot be promoted in SFEN.");
        if (promoted) promotedOnBoard += 1;
        board[y * 9 + x] = {
          type: ch.toUpperCase(),
          promoted,
          sente: ch === ch.toUpperCase(),
        };
        x += 1;
        promoted = false;
      } else return err(`Invalid SFEN board character: ${ch}`);
    }
    if (x !== 9 || promoted) return err("Each SFEN rank must total nine squares.");
  }
  return ok({ board, promotedOnBoard });
}

// One hand piece added to the counts.
function bumpHand(handCounts: HandCounts, piece: string, sente: boolean, n: number): void {
  const entry = handCounts.get(piece) ?? { sente: 0, gote: 0 };
  if (sente) entry.sente += n;
  else entry.gote += n;
  handCounts.set(piece, entry);
}

// Hands field to per-side counts.
function parseHandsField(hands: string): Result<HandCounts> {
  const handCounts: HandCounts = new Map();
  if (hands === "-") return ok(handCounts);
  let count = "";
  for (const ch of hands) {
    if (/\d/.test(ch)) {
      // Counts are positive and carry no leading zero.
      if (count === "" && ch === "0") return err("SFEN hand count must not start with zero.");
      count += ch;
    } else if (
      SHOGI_PIECES.includes(ch.toUpperCase()) &&
      ch.toUpperCase() !== "K" &&
      /[A-Za-z]/.test(ch)
    ) {
      bumpHand(
        handCounts,
        ch.toUpperCase(),
        ch === ch.toUpperCase(),
        count === "" ? 1 : Number(count),
      );
      count = "";
    } else return err(`Invalid SFEN hand character: ${ch}`);
  }
  if (count !== "") return err("SFEN hand count must be followed by a piece.");
  return ok(handCounts);
}

// Piece-set totals and one king per side.
function validatePieceCounts(
  pieceCounts: readonly { piece: string; sente: number; gote: number }[],
): string | null {
  for (const { piece, sente, gote } of pieceCounts)
    if (sente + gote > (SHOGI_TOTALS[piece] ?? 0)) return `Too many ${piece} pieces in total.`;
  const kings = pieceCounts.find((p) => p.piece === "K")!;
  if (kings.sente !== 1 || kings.gote !== 1)
    return "Position must contain exactly one king per side.";
  return null;
}

// Nifu and dead pieces.
function validatePlacement(board: ShogiBoard): string | null {
  for (let x = 0; x < 9; x += 1) {
    for (const sente of [true, false]) {
      const pawns = board.filter(
        (p, i) => i % 9 === x && p?.type === "P" && !p.promoted && p.sente === sente,
      ).length;
      if (pawns > 1) return "Two unpromoted pawns on one file (nifu) are illegal.";
    }
  }
  for (let i = 0; i < 81; i += 1) {
    const piece = board[i];
    if (!piece || piece.promoted) continue;
    const y = Math.floor(i / 9);
    const lastRank = piece.sente ? 0 : 8;
    const secondRank = piece.sente ? 1 : 7;
    if ((piece.type === "P" || piece.type === "L") && y === lastRank)
      return "An unpromoted pawn or lance must not stand on the last rank.";
    if (piece.type === "N" && (y === lastRank || y === secondRank))
      return "An unpromoted knight must not stand on the last two ranks.";
  }
  return null;
}

// Hand counts to the move generator's hand map.
function handMapFromCounts(handCounts: HandCounts): Map<string, number> {
  const handMap = new Map<string, number>();
  for (const [piece, counts] of handCounts) {
    if (counts.sente > 0) handMap.set(`b${piece}`, counts.sente);
    if (counts.gote > 0) handMap.set(`w${piece}`, counts.gote);
  }
  return handMap;
}

// SFEN input validated and reported.
export function parseSfen(input: string): Result<ShogiData> {
  const fields = input.trim().split(/\s+/);
  if (fields.length !== 3 && fields.length !== 4)
    return err("Expected an SFEN with three or four fields (board, turn, hands[, move number]).");
  // The trailing ply (move number) defaults to 1 when omitted, and the
  // canonical form omits it: a position permalink names the position,
  // not the path length that reached it.
  const [boardField, turn, hands, moveNumber = "1"] = fields as [string, string, string, string?];
  const parsedBoard = parseBoardField(boardField);
  if (!parsedBoard.ok) return parsedBoard;
  if (turn !== "b" && turn !== "w") return err("SFEN turn must be b (sente) or w (gote).");
  const parsedHands = parseHandsField(hands);
  if (!parsedHands.ok) return parsedHands;
  if (!/^[1-9]\d*$/.test(moveNumber)) return err("SFEN move number must be a positive integer.");
  const { board, promotedOnBoard } = parsedBoard.value;
  const handCounts = parsedHands.value;
  const countError = validatePieceCounts(pieceCountsFor(board, handCounts));
  if (countError !== null) return err(countError);
  const placementError = validatePlacement(board);
  if (placementError !== null) return err(placementError);
  const senteToMove = turn === "b";
  const senteInCheck = shogiKingAttacked(board, true);
  const goteInCheck = shogiKingAttacked(board, false);
  if (senteToMove ? goteInCheck : senteInCheck)
    return err("The side not to move must not be in check.");
  const moves = shogiLegalMoves(board, handMapFromCounts(handCounts), senteToMove, true);
  return ok(
    positionData({
      board,
      turn,
      moveNumber,
      handCounts,
      promotedOnBoard,
      senteToMove,
      senteInCheck,
      goteInCheck,
      moves,
    }),
  );
}
