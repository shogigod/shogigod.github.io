// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // Gote rook in the centre: fifteen rook squares, promotion
    // optional on the 7, 8 and 9 ranks, five king steps. It
    // checks along the 1 file from 1五 and along the 9 rank
    // from 5九, promoted or not.
    name: "gote rook in the centre slides and promotes toward the 9 rank",
    sfen: "4k4/9/9/9/4r4/9/9/9/8K w -",
    status: "normal",
    legalSet: [
      "5a4a",
      "5a6a",
      "5a4b",
      "5a5b",
      "5a6b",
      "5e1e",
      "5e2e",
      "5e3e",
      "5e4e",
      "5e6e",
      "5e7e",
      "5e8e",
      "5e9e",
      "5e5b",
      "5e5c",
      "5e5d",
      "5e5f",
      "5e5g",
      "5e5g+",
      "5e5h",
      "5e5h+",
      "5e5i",
      "5e5i+",
    ],
    checkingSet: ["5e1e", "5e5i", "5e5i+"],
    capturingSet: [],
    attackedSquares: [3, 20],
    material: [0, 10],
    moveKinds: { captures: 0, checks: 3, promotions: 3, drops: 0 },
  },
  {
    // Gote bishop in the centre: sixteen diagonal squares,
    // promotion optional on the 7, 8 and 9 ranks, five king
    // steps. Only 3三 and 7三 stand on a diagonal of the sente
    // king on 5一, and neither promotes.
    name: "gote bishop in the centre slides and promotes toward the 9 rank",
    sfen: "4K4/9/9/9/4b4/9/9/9/4k4 w -",
    status: "normal",
    legalSet: [
      "5i4h",
      "5i5h",
      "5i6h",
      "5i4i",
      "5i6i",
      "5e1a",
      "5e1i",
      "5e1i+",
      "5e2b",
      "5e2h",
      "5e2h+",
      "5e3c",
      "5e3g",
      "5e3g+",
      "5e4d",
      "5e4f",
      "5e6d",
      "5e6f",
      "5e7c",
      "5e7g",
      "5e7g+",
      "5e8b",
      "5e8h",
      "5e8h+",
      "5e9a",
      "5e9i",
      "5e9i+",
    ],
    checkingSet: ["5e3c", "5e7c"],
    capturingSet: [],
    attackedSquares: [5, 21],
    material: [0, 8],
    moveKinds: { captures: 0, checks: 2, promotions: 6, drops: 0 },
  },
  {
    // Gote knight in the centre jumps to 4七 and 6七, each
    // with or without promotion. Unpromoted, both squares
    // attack the sente king on 5九; promoted, the knight
    // moves as gold and no longer reaches it.
    name: "gote knight in the centre jumps toward the 9 rank and checks",
    sfen: "4k4/9/9/9/4n4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["5a4a", "5a6a", "5a4b", "5a5b", "5a6b", "5e4g", "5e4g+", "5e6g", "5e6g+"],
    checkingSet: ["5e4g", "5e6g"],
    capturingSet: [],
    attackedSquares: [5, 7],
    material: [0, 3],
  },
  {
    // Gote lance in the centre slides toward the 9 rank:
    // plain to 5六, optional promotion on 5七 and 5八, forced
    // on 5九. No lance move checks the king on 1九.
    name: "gote lance in the centre slides toward the 9 rank",
    sfen: "4k4/9/9/9/4l4/9/9/9/8K w -",
    status: "normal",
    legalSet: [
      "5a4a",
      "5a6a",
      "5a4b",
      "5a5b",
      "5a6b",
      "5e5f",
      "5e5g",
      "5e5g+",
      "5e5h",
      "5e5h+",
      "5e5i+",
    ],
    checkingSet: [],
    capturingSet: [],
    attackedSquares: [3, 9],
    material: [0, 3],
    moveKinds: { captures: 0, checks: 0, promotions: 3, drops: 0 },
  },
  {
    // A lone sente pawn in the centre steps straight forward
    // only; with the king's five steps, six moves, no check.
    name: "pawn in the centre steps straight forward only",
    sfen: "4k4/9/9/9/4P4/9/9/9/4K4 b -",
    status: "normal",
    legalSet: ["5e5d", "5i4h", "5i5h", "5i6h", "5i4i", "5i6i"],
    checkingSet: [],
    capturingSet: [],
    attackedSquares: [6, 5],
    material: [1, 0],
  },
  {
    // A lone gote pawn in the centre steps toward the 9 rank
    // only; with the king's five steps, six moves, no check.
    name: "gote pawn in the centre steps toward the 9 rank only",
    sfen: "4k4/9/9/9/4p4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["5e5f", "5a4a", "5a6a", "5a4b", "5a5b", "5a6b"],
    checkingSet: [],
    capturingSet: [],
    attackedSquares: [5, 6],
    material: [0, 1],
  },
  {
    // A lone gote gold in the centre has its six gold steps
    // toward the 9 rank; with the king's five, eleven moves.
    name: "gote gold in the centre has six steps",
    sfen: "4k4/9/9/9/4g4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: [
      "5e5f",
      "5e4f",
      "5e6f",
      "5e4e",
      "5e6e",
      "5e5d",
      "5a4a",
      "5a6a",
      "5a4b",
      "5a5b",
      "5a6b",
    ],
    checkingSet: [],
    capturingSet: [],
    attackedSquares: [5, 11],
    material: [0, 6],
  },
  {
    // Horse in the centre: sixteen bishop squares plus the
    // four orthogonal steps, and the king's five. Only the
    // diagonal landings 3三 and 7三 check the king on 5一.
    name: "horse in the centre has twenty moves",
    sfen: "4k4/9/9/9/4+B4/9/9/9/4K4 b -",
    status: "normal",
    legalMoveCount: 25,
    checkingSet: ["5e3c", "5e7c"],
    capturingSet: [],
    attackedSquares: [25, 5],
    material: [12, 0],
    promotedOnBoard: 1,
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 0 },
  },
  {
    // Dragon in the centre: fifteen rook squares (its own
    // king stops the 5 file at 5八) plus the four diagonal
    // steps, and the king's five. It checks from 1五 along
    // the 1 file and from 5一 along the 1 rank.
    name: "dragon in the centre has nineteen moves",
    sfen: "8k/9/9/9/4+R4/9/9/9/4K4 b -",
    status: "normal",
    legalMoveCount: 24,
    checkingSet: ["5e1e", "5e5a"],
    capturingSet: [],
    attackedSquares: [24, 3],
    material: [14, 0],
    promotedOnBoard: 1,
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 0 },
  },
  {
    // The king shields its own rook on the 5 file. Every king
    // step off the file discovers check; the two steps along
    // the file and every rook move keep the line blocked.
    name: "discovered check: the king steps off its rook file",
    sfen: "4k4/9/9/9/4K4/9/9/9/4R4 b -",
    status: "normal",
    legalMoveCount: 19,
    checkingSet: ["5e4d", "5e6d", "5e4e", "5e6e", "5e4f", "5e6f"],
    capturingSet: [],
    material: [10, 0],
  },
  {
    // P*5二 checks and the silver on 6三 defends it, so the
    // king cannot capture; but 4一 and 6一 are both open, so
    // the drop is not mate and uchifuzume does not bar it.
    name: "uchifuzume: a defended pawn drop with open escapes is legal",
    sfen: "4k4/9/3S5/9/9/9/9/9/4K4 b P",
    status: "normal",
    legalIncludes: ["P*5b"],
    checkingIncludes: ["P*5b"],
    handCounts: [1, 0],
  },
];
