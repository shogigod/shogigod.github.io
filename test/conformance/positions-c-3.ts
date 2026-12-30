// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // A knight in hand drops on every empty square except the
    // two dead ranks: 79 empty squares, 17 of them on the dead
    // ranks (the gote king occupies one), leaving 62 drops.
    // Only the drops on 4三 and 6三 check the king on 5一, a
    // knight's jump away. The king has its five steps, for 67
    // moves in all.
    name: "knight in hand drops everywhere except the dead ranks",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b N",
    status: "normal",
    legalMoveCount: 67,
    legalIncludes: ["N*4c", "N*6c", "N*9c"],
    legalExcludes: ["N*5a", "N*5b", "N*9b"],
    checkingSet: ["N*4c", "N*6c"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 62 },
    handCounts: [1, 0],
  },
  {
    // A pawn in hand with a pawn already on the 7 file: drops
    // avoid the dead 1 rank (8 empty squares, the gote king on
    // the ninth) and the rest of the 7 file (7 empty squares
    // below the dead rank), so of 78 empty squares 63 take the
    // drop. Only 5二 checks, the pawn there attacking 5一. The
    // board pawn steps once and the king five times: 69 moves.
    name: "pawn in hand drops avoid nifu and the dead rank",
    sfen: "4k4/9/9/9/9/9/2P6/9/4K4 b P",
    status: "normal",
    legalMoveCount: 69,
    legalIncludes: ["P*5b", "P*6b", "7g7f"],
    legalExcludes: ["P*7b", "P*7c", "P*5a"],
    checkingSet: ["P*5b"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 1, promotions: 0, drops: 63 },
  },
  {
    // Uchifuzume with knight-covered escapes: P*5二 would mate,
    // the knights on 7三 and 3三 covering 6一 and 4一, the
    // golds on 6三 and 4三 covering 6二, 4二 and the capture
    // square 5二 itself. A mating pawn drop is illegal, so the
    // drop is absent while a quiet pawn drop stands.
    name: "uchifuzume: knight-covered escapes still bar the pawn drop",
    sfen: "4k4/9/2NG1GN2/9/9/9/9/9/4K4 b P",
    status: "normal",
    legalIncludes: ["P*5c"],
    legalExcludes: ["P*5b"],
    checkingIncludes: ["6c5b", "4c5b", "7c6a+", "3c4a+"],
  },
  {
    // The same net with a gold in hand: G*5二 mates legally,
    // the gold covering every neighbouring square and both
    // board golds defending the drop square.
    name: "a mating gold drop in the knight net is legal",
    sfen: "4k4/9/2NG1GN2/9/9/9/9/9/4K4 b G",
    status: "normal",
    legalIncludes: ["G*5b"],
    checkingIncludes: ["G*5b"],
    successorStatus: { move: "G*5b", status: "checkmate" },
  },
  {
    // Double check by the gold on 5八 and the silver on 4八,
    // with the gold on 4七 defending both checking pieces: the
    // king has no step, no capture and no interposition, and a
    // gold in hand cannot answer a double check. Mate.
    name: "double check by gold and silver is mate",
    sfen: "4k4/9/9/9/9/9/5g3/4gs3/4K4 b G",
    status: "checkmate",
    legalMoveCount: 0,
    legalSet: [],
    kingInCheck: [true, false],
  },
  {
    // Eighteen pawns in gote's hand, the whole set: drops on
    // every empty square except the dead 9 rank, 79 - 8 = 71,
    // only 5八 checking the king on 5九. The gote king steps
    // five times, for 76 moves.
    name: "eighteen gote pawns in hand drop outside the dead rank",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 w 18p",
    canonical: "4k4/9/9/9/9/9/9/9/4K4 w 18p",
    status: "normal",
    legalMoveCount: 76,
    hands: "18p",
    handCounts: [0, 18],
    checkingSet: ["P*5h"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 1, promotions: 0, drops: 71 },
  },
  {
    // A silver capturing a tokin in the zone may promote or
    // decline; either way the tokin enters the hand as a pawn.
    name: "silver captures a tokin, promotion optional",
    sfen: "8k/9/5+p3/4S4/9/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5d4c", "5d4c+"],
    capturingSet: ["5d4c", "5d4c+"],
    successorCanonical: {
      move: "5d4c+",
      canonical: "8k/9/5+S3/9/9/9/9/9/4K4 w P",
    },
  },
  {
    // A lone gold in the centre has exactly its six gold steps;
    // with the king's five, eleven moves and no check.
    name: "gold in the centre has six steps",
    sfen: "4k4/9/9/9/4G4/9/9/9/4K4 b -",
    status: "normal",
    legalSet: [
      "5e5d",
      "5e4d",
      "5e6d",
      "5e4e",
      "5e6e",
      "5e5f",
      "5i4h",
      "5i5h",
      "5i6h",
      "5i4i",
      "5i6i",
    ],
    checkingSet: [],
    capturingSet: [],
  },
  {
    // A lone gote silver in the centre steps toward the 9 rank
    // and diagonally back: five silver moves, five king moves.
    name: "gote silver in the centre has five steps",
    sfen: "4k4/9/9/9/4s4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["5e5f", "5e4f", "5e6f", "5e4d", "5e6d", "5a4a", "5a6a", "5a4b", "5a5b", "5a6b"],
    checkingSet: [],
    capturingSet: [],
  },
  {
    // Fifteen tokins and three pawns in hand make the full
    // eighteen pawns, the legal boundary. P*5二 would mate:
    // the tokins on 7二 and 3二 cover 6一 and 4一, the rank-3
    // tokins cover 4二, 6二 and the capture square, so the
    // mating pawn drop is uchifuzume and absent.
    name: "fifteen tokins and three pawns in hand is the boundary",
    sfen: "4k4/+P+P+P3+P+P+P/+P+P+P+P+P+P+P+P+P/9/9/9/9/9/4K4 b 3P",
    status: "normal",
    legalExcludes: ["P*5b"],
    handCounts: [3, 0],
    promotedOnBoard: 15,
  },
];
