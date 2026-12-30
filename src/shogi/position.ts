// Position data assembly from a validated position.

import {
  handText,
  shogiDeclarationPoints,
  shogiDiagram,
  shogiHash,
  shogiKingInCamp,
} from "./analysis";
import { normalizeSfen } from "./canonical";
import type { ShogiData } from "./data";
import { shogiJapaneseNotation } from "./japanese";
import { canonicalKifuToken } from "./notation";
import { shogiAttackedCount, shogiKingAttacked, type ShogiMove } from "./moves";
import {
  SHOGI_GLYPHS,
  SHOGI_PIECES,
  SHOGI_PROMOTED_GLYPHS,
  handCountsFromMap,
  shogiPieceValue,
  type ShogiBoard,
} from "./pieces";

export type HandCounts = Map<string, { sente: number; gote: number }>;

export interface PositionContext {
  readonly board: ShogiBoard;
  readonly turn: string;
  readonly moveNumber: string;
  readonly handCounts: HandCounts;
  readonly promotedOnBoard: number;
  readonly senteToMove: boolean;
  readonly senteInCheck: boolean;
  readonly goteInCheck: boolean;
  readonly moves: readonly ShogiMove[];
}

// Piece totals by side, board plus hands.
export function pieceCountsFor(
  board: ShogiBoard,
  handCounts: HandCounts,
): { piece: string; sente: number; gote: number }[] {
  return [...SHOGI_PIECES].map((piece) => ({
    piece,
    sente:
      board.filter((p) => p?.type === piece && p.sente).length +
      (handCounts.get(piece)?.sente ?? 0),
    gote:
      board.filter((p) => p?.type === piece && !p.sente).length +
      (handCounts.get(piece)?.gote ?? 0),
  }));
}

// Destination-square order: 11, 12, …, 19, 21, …, 99.
function destinationOrder(move: ShogiMove): number {
  return (9 - (move.to % 9)) * 10 + Math.floor(move.to / 9) + 1;
}

// Piece order for legal moves: pawn first, king last.
const PIECE_ORDER = "PLNSGBRK";

// Legal moves sorted by piece kind, then destination square.
function sortedMoves(moves: readonly ShogiMove[]): ShogiMove[] {
  // Piece order, promoted after its base piece; destination order
  // within a kind; promotion before declining promotion.
  return moves.toSorted(
    (a, b) =>
      PIECE_ORDER.indexOf(a.pieceType) - PIECE_ORDER.indexOf(b.pieceType) ||
      Number(a.wasPromoted) - Number(b.wasPromoted) ||
      destinationOrder(a) - destinationOrder(b) ||
      Number(b.promote) - Number(a.promote) ||
      (a.notation < b.notation ? -1 : 1),
  );
}

// Material totals including hands.
function materialTotals(
  board: ShogiBoard,
  handCounts: HandCounts,
): { sente: number; gote: number } {
  let sente = 0;
  let gote = 0;
  for (const piece of board) {
    if (piece === null) continue;
    const value = shogiPieceValue(piece.type, piece.promoted);
    if (piece.sente) sente += value;
    else gote += value;
  }
  for (const [piece, counts] of handCounts) {
    sente += counts.sente * shogiPieceValue(piece, false);
    gote += counts.gote * shogiPieceValue(piece, false);
  }
  return { sente, gote };
}

// Rotation symmetry with sides swapped.
function rotationSymmetric(board: ShogiBoard, handCounts: HandCounts): boolean {
  return (
    board.every((piece, i) => {
      const opposite = board[80 - i];
      if (piece === null || opposite === null || opposite === undefined)
        return piece === (opposite ?? null);
      return (
        piece.type === opposite.type &&
        piece.promoted === opposite.promoted &&
        piece.sente !== opposite.sente
      );
    }) && [...handCounts.values()].every((counts) => counts.sente === counts.gote)
  );
}

// Legal move counts by kind; checks counted once by the caller.
function moveKinds(context: PositionContext, checks: number): ShogiData["moveKinds"] {
  return {
    captures: context.moves.filter((move) => !move.drop && context.board[move.to] !== null).length,
    checks,
    promotions: context.moves.filter((move) => move.promote).length,
    drops: context.moves.filter((move) => move.drop).length,
  };
}

// Checking and capturing move notations.
function specialMoves(context: PositionContext): {
  checkingMoves: string[];
  capturingMoves: string[];
} {
  return {
    checkingMoves: context.moves
      .filter((move) => shogiKingAttacked(move.board, !context.senteToMove))
      .map((move) => move.notation)
      .toSorted(),
    capturingMoves: context.moves
      .filter((move) => !move.drop && context.board[move.to] !== null)
      .map((move) => move.notation)
      .toSorted(),
  };
}

// Successor permalinks for every legal move.
function legalMoveSuccessors(
  context: PositionContext,
  sorted: readonly ShogiMove[],
): ShogiData["legalMoveSuccessors"] {
  return sorted.map((move) => ({
    move: move.notation,
    japanese: shogiJapaneseNotation(move, context.moves, context.senteToMove),
    token: canonicalKifuToken(move, context.moves, !move.drop && context.board[move.to] !== null),
    canonical: normalizeSfen(
      move.board,
      context.senteToMove ? "w" : "b",
      handCountsFromMap(move.hands),
    ),
  }));
}

// Board cells for display: ranks 一 to 九, files 9 to 1.
function boardCells(board: ShogiBoard): ShogiData["board"] {
  return Array.from({ length: 9 }, (_, y) =>
    Array.from({ length: 9 }, (_, x) => {
      const piece = board[y * 9 + x] ?? null;
      if (piece === null) return null;
      const glyph = piece.promoted
        ? (SHOGI_PROMOTED_GLYPHS[piece.type] ?? SHOGI_GLYPHS[piece.type] ?? piece.type)
        : (SHOGI_GLYPHS[piece.type] ?? piece.type);
      return { glyph, sente: piece.sente };
    }),
  );
}

// Hand pieces of one side for the piece stand, RBGSNLP order.
function handPieces(
  handCounts: HandCounts,
  sente: boolean,
): { type: string; glyph: string; count: number }[] {
  const pieces: { type: string; glyph: string; count: number }[] = [];
  for (const type of "RBGSNLP") {
    const counts = handCounts.get(type);
    const count = counts === undefined ? 0 : sente ? counts.sente : counts.gote;
    if (count > 0) pieces.push({ type, glyph: SHOGI_GLYPHS[type] ?? type, count });
  }
  return pieces;
}

// Hand display text per side.
function handsText(handCounts: HandCounts): ShogiData["handsText"] {
  return { sente: handText(handCounts, true), gote: handText(handCounts, false) };
}

// Hand pieces per side.
function handsPieces(handCounts: HandCounts): ShogiData["handPieces"] {
  return { sente: handPieces(handCounts, true), gote: handPieces(handCounts, false) };
}

// Position data assembled from the validated position.
export function positionData(context: PositionContext): ShogiData {
  const sorted = sortedMoves(context.moves);
  const material = materialTotals(context.board, context.handCounts);
  const special = specialMoves(context);
  const sideInCheck = context.senteToMove ? context.senteInCheck : context.goteInCheck;
  const canonical = normalizeSfen(context.board, context.turn, context.handCounts);
  return {
    canonical,
    sideToMove: context.senteToMove ? "sente" : "gote",
    moveNumber: Number(context.moveNumber),
    // The canonical hand field, whatever order the input used.
    hands: canonical.split(" ")[2]!,
    pieceCounts: pieceCountsFor(context.board, context.handCounts),
    promotedOnBoard: context.promotedOnBoard,
    materialSente: material.sente,
    materialGote: material.gote,
    materialBalance: material.sente - material.gote,
    senteKingInCheck: context.senteInCheck,
    goteKingInCheck: context.goteInCheck,
    legalMoveCount: context.moves.length,
    legalMoves: sorted.map((move) => move.notation),
    legalMoveSuccessors: legalMoveSuccessors(context, sorted),
    boardDiagram: shogiDiagram(context.board, context.handCounts),
    board: boardCells(context.board),
    handsText: handsText(context.handCounts),
    handPieces: handsPieces(context.handCounts),
    status: context.moves.length === 0 ? "checkmate" : sideInCheck ? "check" : "normal",
    positionHash: shogiHash(context.board, context.handCounts, context.senteToMove),
    inputKind: "sfen",
    movesApplied: 0,
    kifu: null,
    kifuJapanese: null,
    attackedSquaresSente: shogiAttackedCount(context.board, true),
    attackedSquaresGote: shogiAttackedCount(context.board, false),
    declarationPointsSente: shogiDeclarationPoints(context.board, context.handCounts, true),
    declarationPointsGote: shogiDeclarationPoints(context.board, context.handCounts, false),
    senteKingInCamp: shogiKingInCamp(context.board, true),
    goteKingInCamp: shogiKingInCamp(context.board, false),
    handCountSente: [...context.handCounts.values()].reduce((acc, c) => acc + c.sente, 0),
    handCountGote: [...context.handCounts.values()].reduce((acc, c) => acc + c.gote, 0),
    moveKinds: moveKinds(context, special.checkingMoves.length),
    checkingMoves: special.checkingMoves,
    capturingMoves: special.capturingMoves,
    rotationSymmetric: rotationSymmetric(context.board, context.handCounts),
  };
}
