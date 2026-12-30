// Piece movement tables.

import type { ShogiPiece } from "./pieces";

type Direction = readonly [number, number];

interface Movement {
  readonly steps: readonly Direction[];
  readonly slides: readonly Direction[];
}

const KING_STEPS: readonly Direction[] = [
  [-1, -1],
  [0, -1],
  [1, -1],
  [-1, 0],
  [1, 0],
  [-1, 1],
  [0, 1],
  [1, 1],
];
const BISHOP_SLIDES: readonly Direction[] = [
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];
const ROOK_SLIDES: readonly Direction[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

// Gold movement, shared by gold and promoted minor pieces.
function goldSteps(forward: number): readonly Direction[] {
  return [
    [0, forward],
    [-1, forward],
    [1, forward],
    [-1, 0],
    [1, 0],
    [0, -forward],
  ];
}

// Silver movement.
function silverSteps(forward: number): readonly Direction[] {
  return [
    [0, forward],
    [-1, forward],
    [1, forward],
    [-1, -forward],
    [1, -forward],
  ];
}

// Movement tables cached per kind, promotion, and side.
const MOVEMENT_CACHE = new Map<string, Movement>();

// Movement table for one piece.
export function shogiMovesFor(piece: ShogiPiece): Movement {
  const key = `${piece.type}${piece.promoted ? "+" : ""}${piece.sente ? "b" : "w"}`;
  const cached = MOVEMENT_CACHE.get(key);
  if (cached !== undefined) return cached;
  const movement = computeMovement(piece);
  MOVEMENT_CACHE.set(key, movement);
  return movement;
}

// Movement table computed from the movement rules.
function computeMovement(piece: ShogiPiece): Movement {
  const forward = piece.sente ? -1 : 1;
  if (piece.promoted && "PLNS".includes(piece.type))
    return { steps: goldSteps(forward), slides: [] };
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
      return { steps: silverSteps(forward), slides: [] };
    case "G":
      return { steps: goldSteps(forward), slides: [] };
    case "K":
      return { steps: KING_STEPS, slides: [] };
    case "B":
      return { steps: piece.promoted ? ROOK_SLIDES : [], slides: BISHOP_SLIDES };
    case "R":
      return { steps: piece.promoted ? BISHOP_SLIDES : [], slides: ROOK_SLIDES };
    default:
      return { steps: [], slides: [] };
  }
}
