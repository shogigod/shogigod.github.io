// Move generation and attack detection.

import { shogiMovesFor } from "./movement";
import { shogiSquare, type ShogiBoard, type ShogiPiece } from "./pieces";

// One square attacked by one side.
function shogiSquareAttacked(board: ShogiBoard, target: number, bySente: boolean): boolean {
  for (let from = 0; from < 81; from += 1) {
    const piece = board[from];
    if (!piece || piece.sente !== bySente) continue;
    const x = from % 9;
    const y = Math.floor(from / 9);
    const { steps, slides } = shogiMovesFor(piece);
    for (const [dx, dy] of steps)
      if (
        x + dx >= 0 &&
        x + dx <= 8 &&
        y + dy >= 0 &&
        y + dy <= 8 &&
        (y + dy) * 9 + x + dx === target
      )
        return true;
    for (const [dx, dy] of slides) {
      let cx = x + dx;
      let cy = y + dy;
      while (cx >= 0 && cx <= 8 && cy >= 0 && cy <= 8) {
        if (cy * 9 + cx === target) return true;
        if (board[cy * 9 + cx] !== null) break;
        cx += dx;
        cy += dy;
      }
    }
  }
  return false;
}

// King in check.
export function shogiKingAttacked(board: ShogiBoard, sente: boolean): boolean {
  const king = board.findIndex((p) => p?.type === "K" && p.sente === sente);
  return shogiSquareAttacked(board, king, !sente);
}

export interface ShogiMove {
  readonly board: ShogiBoard;
  readonly hands: Map<string, number>;
  readonly pawnDrop: boolean;
  readonly notation: string;
  readonly from: number | null;
  readonly to: number;
  readonly pieceType: string;
  readonly wasPromoted: boolean;
  readonly promote: boolean;
  readonly drop: boolean;
}

interface LegalMoveContext {
  readonly board: ShogiBoard;
  readonly hands: Map<string, number>;
  readonly sente: boolean;
  readonly enforceUchifuzume: boolean;
  readonly results: ShogiMove[];
}

// Promotion zone for one side.
function inZone(y: number, sente: boolean): boolean {
  return sente ? y <= 2 : y >= 6;
}

// Candidate admitted only when the own king stays safe.
function considerMove(context: LegalMoveContext, move: ShogiMove): void {
  if (shogiKingAttacked(move.board, context.sente)) return;
  if (move.pawnDrop && context.enforceUchifuzume && shogiKingAttacked(move.board, !context.sente)) {
    // Uchifuzume: a pawn drop that checkmates is illegal.
    if (shogiLegalMoves(move.board, move.hands, !context.sente, false).length === 0) return;
  }
  context.results.push(move);
}

// Destinations reached by steps and slides.
function destinationsFor(board: ShogiBoard, from: number, piece: ShogiPiece): number[] {
  const x = from % 9;
  const y = Math.floor(from / 9);
  const { steps, slides } = shogiMovesFor(piece);
  const destinations: number[] = [];
  for (const [dx, dy] of steps) {
    const cx = x + dx;
    const cy = y + dy;
    if (cx >= 0 && cx <= 8 && cy >= 0 && cy <= 8) destinations.push(cy * 9 + cx);
  }
  for (const [dx, dy] of slides) {
    let cx = x + dx;
    let cy = y + dy;
    while (cx >= 0 && cx <= 8 && cy >= 0 && cy <= 8) {
      destinations.push(cy * 9 + cx);
      if (board[cy * 9 + cx] !== null) break;
      cx += dx;
      cy += dy;
    }
  }
  return destinations;
}

// Promotion options for one board move.
function promotionOptions(piece: ShogiPiece, from: number, to: number): readonly boolean[] {
  const sente = piece.sente;
  const fromY = Math.floor(from / 9);
  const toY = Math.floor(to / 9);
  const canPromote =
    !piece.promoted &&
    "PLNSBR".includes(piece.type) &&
    (inZone(fromY, sente) || inZone(toY, sente));
  const mustPromote =
    !piece.promoted &&
    (((piece.type === "P" || piece.type === "L") && toY === (sente ? 0 : 8)) ||
      (piece.type === "N" && (sente ? toY <= 1 : toY >= 7)));
  return mustPromote ? [true] : canPromote ? [false, true] : [false];
}

// One board move to one destination, with captures into hand.
function addBoardMove(
  context: LegalMoveContext,
  from: number,
  piece: ShogiPiece,
  to: number,
): void {
  const target = context.board[to];
  if (target && (target.sente === context.sente || target.type === "K")) return;
  for (const promote of promotionOptions(piece, from, to)) {
    const next = [...context.board];
    next[from] = null;
    next[to] = { ...piece, promoted: piece.promoted || promote };
    const nextHands = new Map(context.hands);
    if (target) {
      const key = `${context.sente ? "b" : "w"}${target.type}`;
      nextHands.set(key, (nextHands.get(key) ?? 0) + 1);
    }
    considerMove(context, {
      board: next,
      hands: nextHands,
      pawnDrop: false,
      notation: `${shogiSquare(from)}${shogiSquare(to)}${promote ? "+" : ""}`,
      from,
      to,
      pieceType: piece.type,
      wasPromoted: piece.promoted,
      promote,
      drop: false,
    });
  }
}

// All board moves for the side to move.
function addBoardMoves(context: LegalMoveContext): void {
  for (let from = 0; from < 81; from += 1) {
    const piece = context.board[from];
    if (!piece || piece.sente !== context.sente) continue;
    for (const to of destinationsFor(context.board, from, piece))
      addBoardMove(context, from, piece, to);
  }
}

// Drop forbidden by dead square or nifu.
function dropForbidden(context: LegalMoveContext, type: string, to: number): boolean {
  const x = to % 9;
  const y = Math.floor(to / 9);
  if ((type === "P" || type === "L") && y === (context.sente ? 0 : 8)) return true;
  if (type === "N" && (context.sente ? y <= 1 : y >= 7)) return true;
  return (
    type === "P" &&
    context.board.some(
      (p, i) => i % 9 === x && p?.type === "P" && !p.promoted && p.sente === context.sente,
    )
  );
}

// All drops for the side to move.
function addDropMoves(context: LegalMoveContext): void {
  for (const type of "PLNSGBR") {
    const key = `${context.sente ? "b" : "w"}${type}`;
    if ((context.hands.get(key) ?? 0) === 0) continue;
    for (let to = 0; to < 81; to += 1) {
      if (context.board[to] !== null || dropForbidden(context, type, to)) continue;
      const next = [...context.board];
      next[to] = { type, promoted: false, sente: context.sente };
      const nextHands = new Map(context.hands);
      nextHands.set(key, (nextHands.get(key) ?? 0) - 1);
      considerMove(context, {
        board: next,
        hands: nextHands,
        pawnDrop: type === "P",
        notation: `${type}*${shogiSquare(to)}`,
        from: null,
        to,
        pieceType: type,
        wasPromoted: false,
        promote: false,
        drop: true,
      });
    }
  }
}

// Legal moves in full: board moves, drops, uchifuzume.
export function shogiLegalMoves(
  board: ShogiBoard,
  hands: Map<string, number>,
  sente: boolean,
  enforceUchifuzume: boolean,
): ShogiMove[] {
  const context: LegalMoveContext = { board, hands, sente, enforceUchifuzume, results: [] };
  addBoardMoves(context);
  addDropMoves(context);
  return context.results;
}

// Attacked-square count for one side, one pass over its pieces.
export function shogiAttackedCount(board: ShogiBoard, bySente: boolean): number {
  const attacked = new Set<number>();
  for (let from = 0; from < 81; from += 1) {
    const piece = board[from];
    if (!piece || piece.sente !== bySente) continue;
    const x = from % 9;
    const y = Math.floor(from / 9);
    const { steps, slides } = shogiMovesFor(piece);
    for (const [dx, dy] of steps)
      if (x + dx >= 0 && x + dx <= 8 && y + dy >= 0 && y + dy <= 8)
        attacked.add((y + dy) * 9 + x + dx);
    for (const [dx, dy] of slides) {
      let cx = x + dx;
      let cy = y + dy;
      while (cx >= 0 && cx <= 8 && cy >= 0 && cy <= 8) {
        attacked.add(cy * 9 + cx);
        if (board[cy * 9 + cx] !== null) break;
        cx += dx;
        cy += dy;
      }
    }
  }
  return attacked.size;
}
