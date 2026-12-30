// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // Uchifuzume: P*5二 would mate (both golds defend 5二, the
    // knight on 5三 covers 4一 and 6一), so the pawn drop is
    // illegal even though pawn drops elsewhere stay legal.
    name: "uchifuzume: a mating pawn drop is illegal",
    sfen: "4k4/9/3GNG3/9/9/9/9/9/4K4 b P",
    status: "normal",
    legalIncludes: ["P*5e"],
    legalExcludes: ["P*5b"],
  },
  {
    // Without the knight the same pawn drop only gives check:
    // the king escapes to 4一 or 6一, so the drop is legal.
    name: "a checking pawn drop that is not mate is legal",
    sfen: "4k4/9/3G1G3/9/9/9/9/9/4K4 b P",
    legalIncludes: ["P*5b"],
    checkingIncludes: ["P*5b"],
    successorStatus: { move: "P*5b", status: "check" },
  },
  {
    // Uchifuzume binds pawns only: the mating gold drop is legal
    // and reaches checkmate.
    name: "a mating gold drop is legal",
    sfen: "4k4/9/3GNG3/9/9/9/9/9/4K4 b G",
    legalIncludes: ["G*5b"],
    checkingIncludes: ["G*5b"],
    successorStatus: { move: "G*5b", status: "checkmate" },
  },
  {
    // Nifu: no second unpromoted pawn on the 7 file.
    name: "nifu: a pawn drop on an occupied pawn file is illegal",
    sfen: "4k4/9/9/9/9/9/2P6/9/4K4 b P",
    legalIncludes: ["P*6e"],
    legalExcludes: ["P*7e", "P*7a"],
  },
  {
    // Dead-square drops: lance and pawn never on the last rank,
    // knight never on the last two ranks.
    name: "drops onto dead squares are illegal",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b L",
    legalIncludes: ["L*5b"],
    legalExcludes: ["L*5a"],
  },
  {
    name: "knight drops onto the last two ranks are illegal",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b N",
    legalIncludes: ["N*5c"],
    legalExcludes: ["N*5a", "N*5b"],
  },
  {
    // Forced promotion: pawn and lance reaching the last rank,
    // knight reaching either of the last two ranks.
    name: "forced promotion: pawn on the last rank",
    sfen: "4k4/2P6/9/9/9/9/9/9/4K4 b -",
    legalIncludes: ["7b7a+"],
    legalExcludes: ["7b7a"],
  },
  {
    name: "forced promotion: lance on the last rank",
    sfen: "4k4/2L6/9/9/9/9/9/9/4K4 b -",
    legalIncludes: ["7b7a+"],
    legalExcludes: ["7b7a"],
  },
  {
    name: "forced promotion: knight on the last two ranks",
    sfen: "4k4/9/2N6/9/9/9/9/9/4K4 b -",
    legalIncludes: ["7c6a+", "7c8a+"],
    legalExcludes: ["7c6a", "7c8a"],
  },
  {
    // Optional promotion: entering the promotion zone may decline.
    name: "optional promotion: pawn entering the zone may decline",
    sfen: "4k4/9/9/2P6/9/9/9/9/4K4 b -",
    legalIncludes: ["7d7c", "7d7c+"],
  },
  {
    // Checkmate: the gold on 5二 is defended by the gold on 5三
    // and covers every neighbouring square of the king on 5一.
    name: "checkmate: defended gold in front of the king",
    sfen: "4k4/4G4/4G4/9/9/9/9/9/4K4 w -",
    status: "checkmate",
    legalMoveCount: 0,
  },
  {
    // The same gold undefended: capturing it is the only move.
    name: "check: capturing the checking gold is the only move",
    sfen: "4k4/4G4/9/9/9/9/9/9/4K4 w -",
    status: "check",
    legalMoveCount: 1,
    legalIncludes: ["5a5b"],
  },
  {
    // Canonical hands: RBGSNLP order, sente before gote, however
    // the input hand field is scrambled.
    name: "canonical SFEN orders hands RBGSNLP, sente first",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b plnsgbrPLNSGBR",
    canonical: "4k4/9/9/9/9/9/9/9/4K4 b RBGSNLPrbgsnlp",
  },
  {
    // Hand counts of ten or more keep both digits.
    name: "canonical SFEN keeps two-digit hand counts",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 10P",
    canonical: "4k4/9/9/9/9/9/9/9/4K4 b 10P",
  },
  {
    // Pin: the gold on 5八 shields the king from the rook on the
    // 5 file, so it may only stay on that file; every sideways or
    // diagonal step exposes the king. The king has its four moves
    // off the occupied 5八.
    name: "pin: a shielding gold may only move along the rook file",
    sfen: "4r3k/9/9/9/9/9/9/4G4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i", "5h5g"],
  },
  {
    // The rook on 9八 covers the whole 8 rank, so the king may
    // only step sideways on the 9 rank.
    name: "king may not step onto a rook-covered rank",
    sfen: "8k/9/9/9/9/9/9/r8/4K4 b -",
    status: "normal",
    legalSet: ["5i4i", "5i6i"],
  },
  {
    // Check from the rook on the 5 file: the gold on 6八 blocks
    // on 5八 or 5七, and the king steps off the file. Nothing
    // else answers the check.
    name: "check is answered by interposition or a king step only",
    sfen: "4r3k/9/9/9/9/9/9/3G5/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i4i", "5i6i", "6h5g", "6h5h"],
  },
  {
    // The same check with a gold in hand: drops answer it only
    // on the 5 file between rook and king.
    name: "check is answered by a blocking drop only on the line",
    sfen: "4r3k/9/9/9/9/9/9/9/4K4 b G",
    status: "check",
    legalIncludes: ["G*5b", "G*5h"],
    legalExcludes: ["G*4g", "G*4h", "G*6h", "G*5a"],
  },
  {
    // Discovered check: every gold move that leaves the 5 file
    // uncovers the rook behind it; stepping straight back along
    // the file (5三 to 5四) keeps the line closed and is no check.
    name: "discovered check: leaving the rook file gives check",
    sfen: "4k4/9/4G4/9/9/9/9/9/4RK3 b -",
    checkingSet: ["5c4b", "5c4c", "5c5b", "5c6b", "5c6c"],
    legalIncludes: ["5c5d"],
  },
];
