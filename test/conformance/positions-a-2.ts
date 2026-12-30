// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // Tokin moves exactly as gold: six steps from 5五, never the
    // two backward diagonals.
    name: "tokin moves exactly as gold",
    sfen: "8k/9/9/9/4+P4/9/9/9/4K4 b -",
    attackedSquares: [11, 3],
    legalSet: [
      "5i4h",
      "5i4i",
      "5i5h",
      "5i6h",
      "5i6i",
      "5e4d",
      "5e4e",
      "5e5d",
      "5e5f",
      "5e6d",
      "5e6e",
    ],
  },
  {
    // Silver: the five diagonal/forward steps from 5五, never
    // sideways or straight back.
    name: "silver steps diagonally and straight forward only",
    sfen: "8k/9/9/9/4S4/9/9/9/4K4 b -",
    attackedSquares: [10, 3],
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i", "5e4d", "5e4f", "5e5d", "5e6d", "5e6f"],
  },
  {
    // Knight jumps two forward and one sideways, over anything;
    // landing on the 3 rank it may promote or not.
    name: "knight jumps forward-sideways and may promote on the 3 rank",
    sfen: "8k/9/9/9/4N4/9/9/9/4K4 b -",
    attackedSquares: [7, 3],
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i", "5e4c", "5e4c+", "5e6c", "5e6c+"],
  },
  {
    // Lance slides straight forward only; promotion is optional
    // inside the zone and forced on the last rank.
    name: "lance slides forward, promotion forced only on the last rank",
    sfen: "8k/9/9/9/4L4/9/9/9/4K4 b -",
    attackedSquares: [9, 3],
    legalSet: [
      "5i4h",
      "5i4i",
      "5i5h",
      "5i6h",
      "5i6i",
      "5e5a+",
      "5e5b",
      "5e5b+",
      "5e5c",
      "5e5c+",
      "5e5d",
    ],
  },
  {
    // An enemy pawn on 6四 may be captured, but the bishop stops
    // there; squares beyond stay unreachable.
    name: "capture stops a sliding bishop",
    sfen: "4k4/9/9/3p5/4B4/9/9/9/4K4 b -",
    legalIncludes: ["5e6d"],
    legalExcludes: ["5e7c", "5e8b", "5e9a"],
    capturingSet: ["5e6d"],
  },
  {
    // Nifu and dead squares bind gote drops too: no pawn on the
    // 7 file beside the board pawn, none on the 9 rank.
    name: "nifu and dead-square drops bind gote",
    sfen: "4k4/9/9/9/9/9/2p6/9/4K4 w p",
    legalIncludes: ["P*6e"],
    legalExcludes: ["P*7e", "P*5i", "P*7i"],
  },
  {
    // Kings alone: each king attacks the five squares it can
    // reach from the middle of its back rank, nothing else is on
    // the board, and rotation swaps the kings exactly.
    name: "derived: kings alone",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b -",
    status: "normal",
    legalMoveCount: 5,
    material: [0, 0],
    declarationPoints: [0, 0],
    attackedSquares: [5, 5],
    handCounts: [0, 0],
    hands: "-",
    pieceCounts: {
      P: [0, 0],
      L: [0, 0],
      N: [0, 0],
      S: [0, 0],
      G: [0, 0],
      B: [0, 0],
      R: [0, 0],
      K: [1, 1],
    },
    kingInCamp: [false, false],
    kingInCheck: [false, false],
    rotationSymmetric: true,
    promotedOnBoard: 0,
    capturingSet: [],
    checkingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // Horse 12 + gold in hand 6 + pawn in hand 1 = 19 against a
    // rook 10 + pawn 1 in hand = 11. The horse attacks its sixteen
    // diagonal squares plus four orthogonal steps; the king adds
    // five disjoint squares. Declaration counts only the hands
    // (rook 5, the rest 1) because no board piece is in a camp.
    // Drops: gold on any of 78 empty squares, pawn on 70 (the
    // last rank is dead). Checks: the horse reaching 3三 or 7三
    // on the king's diagonals, five gold drops around 5一, and
    // the pawn drop on 5二.
    name: "derived: horse and hands",
    sfen: "4k4/9/9/9/4+B4/9/9/9/4K4 b GPrp",
    status: "normal",
    material: [19, 11],
    declarationPoints: [2, 6],
    attackedSquares: [25, 5],
    handCounts: [2, 2],
    hands: "GPrp",
    pieceCounts: {
      P: [1, 1],
      L: [0, 0],
      N: [0, 0],
      S: [0, 0],
      G: [1, 0],
      B: [1, 0],
      R: [0, 1],
      K: [1, 1],
    },
    kingInCamp: [false, false],
    kingInCheck: [false, false],
    rotationSymmetric: false,
    promotedOnBoard: 1,
    capturingSet: [],
    moveKinds: { captures: 0, checks: 8, promotions: 0, drops: 148 },
  },
  {
    // No legal move loses even without check: the pawns on 9七
    // and 8七 cover 9八 and 8八, the knight on 7七 covers 8九,
    // and none of them attacks the king on 9九 itself.
    name: "no legal move without check still loses",
    sfen: "4k4/9/9/9/9/9/ppn6/9/K8 b -",
    status: "checkmate",
    legalSet: [],
    checkingSet: [],
    capturingSet: [],
    kingInCheck: [false, false],
  },
  {
    // Double check from the rook on the 5 file and the bishop on
    // 2六: interposing or capturing answers only one line, so
    // the gold in hand is useless and only king steps remain.
    // The rook covers 5八, the bishop covers 4八.
    name: "double check is answered by a king step only",
    sfen: "k8/9/4r4/9/9/7b1/9/9/4K4 b G",
    status: "check",
    legalSet: ["5i4i", "5i6h", "5i6i"],
    kingInCheck: [true, false],
  },
];
