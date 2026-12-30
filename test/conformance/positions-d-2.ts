// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // One pawn in hand between bare kings: drops on ranks
    // 二 to 九 except the king's square, seventy-one, plus
    // five king steps. Only P*5二 checks.
    name: "pawn in hand drops everywhere except the dead rank",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b P",
    status: "normal",
    legalMoveCount: 76,
    checkingSet: ["P*5b"],
    capturingSet: [],
    handCounts: [1, 0],
    moveKinds: { captures: 0, checks: 1, promotions: 0, drops: 71 },
  },
  {
    // One lance in hand: the same seventy-one drop squares
    // as the pawn, and every drop on the 5 file checks along
    // the file, seven of them.
    name: "lance in hand drops check only on the king file",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b L",
    status: "normal",
    legalMoveCount: 76,
    checkingSet: ["L*5b", "L*5c", "L*5d", "L*5e", "L*5f", "L*5g", "L*5h"],
    capturingSet: [],
    handCounts: [1, 0],
    moveKinds: { captures: 0, checks: 7, promotions: 0, drops: 71 },
  },
  {
    // One knight in hand: drops on ranks 三 to 九 except the
    // king's square, sixty-two, plus five king steps. Only
    // the drops on 4三 and 6三 attack 5一.
    name: "knight in hand drops check only from the third rank",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b N",
    status: "normal",
    legalMoveCount: 67,
    checkingSet: ["N*4c", "N*6c"],
    capturingSet: [],
    handCounts: [1, 0],
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 62 },
  },
  {
    // One silver in hand drops on any of the seventy-nine
    // empty squares; only 4二, 5二 and 6二 attack 5一.
    name: "silver in hand drops check only beside the king",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b S",
    status: "normal",
    legalMoveCount: 84,
    checkingSet: ["S*4b", "S*5b", "S*6b"],
    capturingSet: [],
    handCounts: [1, 0],
    moveKinds: { captures: 0, checks: 3, promotions: 0, drops: 79 },
  },
  {
    // One gold in hand drops on any empty square; 4一 and
    // 6一 check sideways and 4二, 5二, 6二 check forward or
    // diagonally, five checking drops in all.
    name: "gold in hand drops check from five squares",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b G",
    status: "normal",
    legalMoveCount: 84,
    checkingSet: ["G*4a", "G*6a", "G*4b", "G*5b", "G*6b"],
    capturingSet: [],
    handCounts: [1, 0],
    moveKinds: { captures: 0, checks: 5, promotions: 0, drops: 79 },
  },
  {
    // One bishop in hand drops on any empty square; the
    // eight squares on the two diagonals of 5一 check.
    name: "bishop in hand drops check only on the king diagonals",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b B",
    status: "normal",
    legalMoveCount: 84,
    checkingSet: ["B*1e", "B*2d", "B*3c", "B*4b", "B*6b", "B*7c", "B*8d", "B*9e"],
    capturingSet: [],
    handCounts: [1, 0],
    moveKinds: { captures: 0, checks: 8, promotions: 0, drops: 79 },
  },
  {
    // One rook in hand drops on any empty square; the seven
    // drops on the 5 file and the eight on the 1 rank check,
    // fifteen in all.
    name: "rook in hand drops check on the king file and rank",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b R",
    status: "normal",
    legalMoveCount: 84,
    checkingSet: [
      "R*1a",
      "R*2a",
      "R*3a",
      "R*4a",
      "R*6a",
      "R*7a",
      "R*8a",
      "R*9a",
      "R*5b",
      "R*5c",
      "R*5d",
      "R*5e",
      "R*5f",
      "R*5g",
      "R*5h",
    ],
    capturingSet: [],
    handCounts: [1, 0],
    moveKinds: { captures: 0, checks: 15, promotions: 0, drops: 79 },
  },
  {
    // The same rook in gote's hand: drops on the 5 file and
    // the 9 rank check the sente king, fifteen in all.
    name: "gote rook in hand drops check on the king file and rank",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 w r",
    status: "normal",
    legalMoveCount: 84,
    checkingSet: [
      "R*1i",
      "R*2i",
      "R*3i",
      "R*4i",
      "R*6i",
      "R*7i",
      "R*8i",
      "R*9i",
      "R*5b",
      "R*5c",
      "R*5d",
      "R*5e",
      "R*5f",
      "R*5g",
      "R*5h",
    ],
    capturingSet: [],
    handCounts: [0, 1],
    moveKinds: { captures: 0, checks: 15, promotions: 0, drops: 79 },
  },
  {
    // One knight in gote's hand: drops on ranks 一 to 七
    // except the king's square, sixty-two, plus five king
    // steps. Only 4七 and 6七 attack 5九.
    name: "gote knight in hand drops check only from the seventh rank",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 w n",
    status: "normal",
    legalMoveCount: 67,
    checkingSet: ["N*4g", "N*6g"],
    capturingSet: [],
    handCounts: [0, 1],
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 62 },
  },
  {
    // Two rooks in hand is the whole set and legal; R*5二
    // checks along the file.
    name: "two rooks in hand is the legal boundary",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 2R",
    status: "normal",
    legalIncludes: ["R*5b"],
    checkingIncludes: ["R*5b"],
    handCounts: [2, 0],
    pieceCounts: {
      P: [0, 0],
      L: [0, 0],
      N: [0, 0],
      S: [0, 0],
      G: [0, 0],
      B: [0, 0],
      R: [2, 0],
      K: [1, 1],
    },
  },
  {
    // Two bishops in hand is the whole set and legal; B*4二
    // checks on the diagonal.
    name: "two bishops in hand is the legal boundary",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 2B",
    status: "normal",
    legalIncludes: ["B*4b"],
    checkingIncludes: ["B*4b"],
    handCounts: [2, 0],
  },
  {
    // Four silvers in hand is the whole set and legal; S*5二
    // checks straight forward.
    name: "four silvers in hand is the legal boundary",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 4S",
    status: "normal",
    legalIncludes: ["S*5b"],
    checkingIncludes: ["S*5b"],
    handCounts: [4, 0],
  },
  {
    // Four knights in hand is the whole set and legal; N*4三
    // checks by the knight jump.
    name: "four knights in hand is the legal boundary",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 4N",
    status: "normal",
    legalIncludes: ["N*4c"],
    checkingIncludes: ["N*4c"],
    handCounts: [4, 0],
  },
  {
    // Four lances in hand is the whole set and legal; L*5二
    // checks along the file.
    name: "four lances in hand is the legal boundary",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 4L",
    status: "normal",
    legalIncludes: ["L*5b"],
    checkingIncludes: ["L*5b"],
    handCounts: [4, 0],
  },
];
