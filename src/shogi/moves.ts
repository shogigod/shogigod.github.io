// Move generation and attack detection.

import { shogiSquare, type ShogiBoard, type ShogiPiece } from "./pieces";

function shogiMovesFor(piece: ShogiPiece): {
  steps: readonly (readonly [number, number])[];
  slides: readonly (readonly [number, number])[];
} {
  const forward = piece.sente ? -1 : 1;
  const goldSteps: readonly (readonly [number, number])[] = [
    [0, forward],
    [-1, forward],
    [1, forward],
    [-1, 0],
    [1, 0],
    [0, -forward],
  ];
  if (piece.promoted && "PLNS".includes(piece.type)) return { steps: goldSteps, slides: [] };
  switch (piece.type) {
    case "P":
      return { steps: [[0, forward]], slides: [] };
    case "L":
      return { steps: [], slides: [[0, forward]] };
    case "N":
      return {
        steps: [
          [-1, 2 * forward],
          [1, 2 * forward],
        ],
        slides: [],
      };
    case "S":
      return {
        steps: [
          [0, forward],
          [-1, forward],
          [1, forward],
          [-1, -forward],
          [1, -forward],
        ],
        slides: [],
      };
    case "G":
      return { steps: goldSteps, slides: [] };
    case "K":
      return {
        steps: [
          [-1, -1],
          [0, -1],
          [1, -1],
          [-1, 0],
          [1, 0],
          [-1, 1],
          [0, 1],
          [1, 1],
        ],
        slides: [],
      };
    case "B":
      return {
        steps: piece.promoted
          ? [
              [0, -1],
              [0, 1],
              [-1, 0],
              [1, 0],
            ]
          : [],
        slides: [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ],
      };
    case "R":
      return {
        steps: piece.promoted
          ? [
              [1, 1],
              [1, -1],
              [-1, 1],
              [-1, -1],
            ]
          : [],
        slides: [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ],
      };
    default:
      return { steps: [], slides: [] };
  }
}

export function shogiSquareAttacked(board: ShogiBoard, target: number, bySente: boolean): boolean {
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

export function shogiLegalMoves(
  board: ShogiBoard,
  hands: Map<string, number>,
  sente: boolean,
  enforceUchifuzume: boolean,
): ShogiMove[] {
  const results: ShogiMove[] = [];
  const inZone = (y: number) => (sente ? y <= 2 : y >= 6);
  const consider = (
    next: ShogiBoard,
    nextHands: Map<string, number>,
    pawnDrop: boolean,
    notation: string,
    meta: Omit<ShogiMove, "board" | "hands" | "pawnDrop" | "notation">,
  ) => {
    if (shogiKingAttacked(next, sente)) return;
    if (pawnDrop && enforceUchifuzume && shogiKingAttacked(next, !sente)) {
      // Uchifuzume: a pawn drop that checkmates is illegal.
      if (shogiLegalMoves(next, nextHands, !sente, false).length === 0) return;
    }
    results.push({ board: next, hands: nextHands, pawnDrop, notation, ...meta });
  };
  for (let from = 0; from < 81; from += 1) {
    const piece = board[from];
    if (!piece || piece.sente !== sente) continue;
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
    for (const to of destinations) {
      const target = board[to];
      if (target && (target.sente === sente || target.type === "K")) continue;
      const toY = Math.floor(to / 9);
      const canPromote =
        !piece.promoted && "PLNSBR".includes(piece.type) && (inZone(y) || inZone(toY));
      const mustPromote =
        !piece.promoted &&
        (((piece.type === "P" || piece.type === "L") && toY === (sente ? 0 : 8)) ||
          (piece.type === "N" && (sente ? toY <= 1 : toY >= 7)));
      for (const promote of mustPromote ? [true] : canPromote ? [false, true] : [false]) {
        const next = [...board];
        next[from] = null;
        next[to] = { ...piece, promoted: piece.promoted || promote };
        const nextHands = new Map(hands);
        if (target) {
          const key = `${sente ? "b" : "w"}${target.type}`;
          nextHands.set(key, (nextHands.get(key) ?? 0) + 1);
        }
        consider(
          next,
          nextHands,
          false,
          `${shogiSquare(from)}${shogiSquare(to)}${promote ? "+" : ""}`,
          {
            from,
            to,
            pieceType: piece.type,
            wasPromoted: piece.promoted,
            promote,
            drop: false,
          },
        );
      }
    }
  }
  // Drops.
  for (const type of "PLNSGBR") {
    const key = `${sente ? "b" : "w"}${type}`;
    if ((hands.get(key) ?? 0) === 0) continue;
    for (let to = 0; to < 81; to += 1) {
      if (board[to] !== null) continue;
      const x = to % 9;
      const y = Math.floor(to / 9);
      if ((type === "P" || type === "L") && y === (sente ? 0 : 8)) continue;
      if (type === "N" && (sente ? y <= 1 : y >= 7)) continue;
      if (
        type === "P" &&
        board.some((p, i) => i % 9 === x && p?.type === "P" && !p.promoted && p.sente === sente)
      )
        continue;
      const next = [...board];
      next[to] = { type, promoted: false, sente };
      const nextHands = new Map(hands);
      nextHands.set(key, (nextHands.get(key) ?? 0) - 1);
      consider(next, nextHands, type === "P", `${type}*${shogiSquare(to)}`, {
        from: null,
        to,
        pieceType: type,
        wasPromoted: false,
        promote: false,
        drop: true,
      });
    }
  }
  return results;
}

export function shogiAttackedCount(board: ShogiBoard, bySente: boolean): number {
  let total = 0;
  for (let i = 0; i < 81; i += 1) if (shogiSquareAttacked(board, i, bySente)) total += 1;
  return total;
}
