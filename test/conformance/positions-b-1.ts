// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // Diagonal pin: the gold on 6八 shields the king from the
    // bishop on 9五, so only the step that stays on that
    // diagonal (6八 to 7七) is legal beside the king steps.
    name: "pin: a shielding gold may only move along the bishop diagonal",
    sfen: "8k/9/9/9/b8/9/9/3G5/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6i", "6h7g"],
  },
  {
    // A knight shielding its king from a rook can never move:
    // both jumps leave the 5 file and uncover the rook.
    name: "pin: a shielding knight may not jump away",
    sfen: "4r3k/9/9/9/9/9/9/4N4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i"],
  },
  {
    // Knight check cannot be blocked, and a drop cannot capture
    // the knight: with a gold in hand the only answers are the
    // five king steps, none of which the knight on 4七 covers
    // (it attacks 3九 and the king's own 5九).
    name: "knight check is answered by a king step only",
    sfen: "8k/9/9/9/9/9/5n3/9/4K4 b G",
    status: "check",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i"],
    kingInCheck: [true, false],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // Drops land only on empty squares: a gold in hand with the
    // kings alone drops on any of the 79 empty squares, five of
    // them giving check around the king on 5一 (4一, 6一, 4二,
    // 5二, 6二). Drops do not count as attacked squares.
    name: "derived: gold drop onto any empty square",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b G",
    status: "normal",
    legalMoveCount: 84,
    legalIncludes: ["G*5e", "G*5b"],
    legalExcludes: ["G*5a", "G*5i"],
    checkingSet: ["G*4a", "G*4b", "G*5b", "G*6a", "G*6b"],
    capturingSet: [],
    material: [6, 0],
    declarationPoints: [1, 0],
    attackedSquares: [5, 5],
    handCounts: [1, 0],
    hands: "G",
    moveKinds: { captures: 0, checks: 5, promotions: 0, drops: 79 },
  },
  {
    // Uchifuzume binds gote too: the pawn drop on 5八 would mate
    // (both golds defend it, the knight on 5七 covers 4九 and
    // 6九), so it is illegal while pawn drops elsewhere stand.
    name: "uchifuzume: a mating gote pawn drop is illegal",
    sfen: "4k4/9/9/9/9/9/3gng3/9/4K4 w p",
    status: "normal",
    legalIncludes: ["P*5e"],
    legalExcludes: ["P*5h"],
  },
  {
    // Kings two ranks apart: the sente king may not step onto
    // the rank between them, where the gote king attacks every
    // square, so only the five sideways and backward steps stand.
    name: "king may not step next to the opposing king",
    sfen: "9/9/4k4/9/4K4/9/9/9/9 b -",
    status: "normal",
    legalSet: ["5e4e", "5e6e", "5e4f", "5e5f", "5e6f"],
  },
  {
    // A pinned rook keeps the pin line: it slides along the
    // 5 file, promoting or not inside the zone, captures the
    // pinning rook on 5一 giving check along the rank, and the
    // king steps anywhere off the occupied 5九, including 5八
    // behind its own rook.
    name: "pin: a shielding rook captures the pinning rook",
    sfen: "4r2k1/9/9/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalSet: [
      "5e5a",
      "5e5a+",
      "5e5b",
      "5e5b+",
      "5e5c",
      "5e5c+",
      "5e5d",
      "5e5f",
      "5e5g",
      "5e5h",
      "5i4h",
      "5i5h",
      "5i6h",
      "5i4i",
      "5i6i",
    ],
    checkingIncludes: ["5e5a", "5e5a+"],
    capturingSet: ["5e5a", "5e5a+"],
    successorCanonical: { move: "5e5a", canonical: "4R2k1/9/9/9/9/9/9/9/4K4 w R" },
  },
  {
    // Double check from rook and knight: no block or capture
    // answers both, so the king steps off the 5 file to a square
    // neither attacker covers.
    name: "double check by rook and knight is answered by a king step only",
    sfen: "k3r4/9/9/9/9/9/5n3/9/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i6h", "5i4i", "5i6i"],
  },
  {
    // A pawn capturing on the last rank promotes, and the
    // captured silver enters the hand unpromoted.
    name: "promotion capture puts the captured piece in hand",
    sfen: "2s1k4/2P6/9/9/9/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["7b7a+"],
    legalExcludes: ["7b7a"],
    capturingSet: ["7b7a+"],
    successorCanonical: { move: "7b7a+", canonical: "2+P1k4/9/9/9/9/9/9/9/4K4 w S" },
  },
  {
    // Uchifuzume exception: the pawn drop on 5二 would mate as
    // in the first case, but the gote gold on 4二 can capture
    // the dropped pawn, so the drop is legal and only checks.
    name: "uchifuzume: a pawn drop the opponent can capture is legal",
    sfen: "4k4/5g3/3GNG3/9/9/9/9/9/4K4 b P",
    status: "normal",
    legalIncludes: ["P*5b"],
    checkingIncludes: ["P*5b"],
    successorStatus: { move: "P*5b", status: "check" },
  },
  {
    // Discovered check on a diagonal: the gold on 5五 shields
    // the gote king on 9一 from the bishop on 1九. Every gold
    // step except 6四, which stays on the diagonal, uncovers
    // the bishop; the bishop itself stops at the gold.
    name: "discovered check: leaving the bishop diagonal gives check",
    sfen: "k8/9/9/9/4G4/9/9/9/4K3B b -",
    status: "normal",
    legalIncludes: ["5e6d", "1i4f"],
    legalExcludes: ["1i5e"],
    checkingSet: ["5e4d", "5e5d", "5e4e", "5e6e", "5e5f"],
  },
];
