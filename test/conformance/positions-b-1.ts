// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // A tokin on the last rank is not a dead piece: it still
    // steps sideways and straight back as gold (never the
    // backward diagonals), three moves from 5一.
    name: "tokin on the last rank still moves as gold",
    sfen: "k3+P4/9/9/9/9/9/9/9/4K4 b -",
    legalMoveCount: 8,
    legalIncludes: ["5a4a", "5a6a", "5a5b"],
    legalExcludes: ["5a4b", "5a6b"],
    attackedSquares: [8, 3],
    material: [6, 0],
    promotedOnBoard: 1,
  },
  {
    // A promoted knight on the last rank is likewise alive.
    name: "promoted knight on the last rank still moves as gold",
    sfen: "k3+N4/9/9/9/9/9/9/9/4K4 b -",
    legalMoveCount: 8,
    legalIncludes: ["5a4a", "5a6a", "5a5b"],
    legalExcludes: ["5a4b", "5a6b"],
    material: [6, 0],
    promotedOnBoard: 1,
  },
  {
    // A promoted lance on the second rank keeps all six gold
    // steps, including straight forward to the last rank.
    name: "promoted lance on the second rank keeps every gold step",
    sfen: "k8/4+L4/9/9/9/9/9/9/4K4 b -",
    legalMoveCount: 11,
    legalIncludes: ["5b4a", "5b5a", "5b6a", "5b4b", "5b6b", "5b5c"],
    material: [6, 0],
    promotedOnBoard: 1,
  },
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
    // Nifu counts unpromoted pawns only, so a pawn may be
    // dropped on the 7 file beside a tokin; the last rank stays
    // dead for the drop.
    name: "pawn drop beside a tokin on the same file is legal",
    sfen: "4k4/9/9/9/9/9/9/9/2+P1K4 b P",
    legalIncludes: ["P*7e", "P*7b"],
    legalExcludes: ["P*7a"],
  },
  {
    // Declaration points count board pieces in the opponent
    // camp as well as hands: sente has rook, bishop and gold in
    // the gote camp (5+5+1) plus a pawn in hand; gote mirrors
    // it in the sente camp with a pawn in hand. Neither king is
    // in a camp and neither is in check.
    name: "derived: declaration points count camp pieces and hands",
    sfen: "4k4/1BG6/R8/9/9/9/8r/7b1/4K1g2 b Pp",
    status: "normal",
    material: [25, 25],
    declarationPoints: [12, 12],
    handCounts: [1, 1],
    hands: "Pp",
    kingInCamp: [false, false],
    kingInCheck: [false, false],
    pieceCounts: {
      P: [1, 1],
      L: [0, 0],
      N: [0, 0],
      S: [0, 0],
      G: [1, 1],
      B: [1, 1],
      R: [1, 1],
      K: [1, 1],
    },
  },
  {
    // Every promoted kind scores at once: tokin, promoted lance,
    // knight and silver as gold (6 each), horse 12, dragon 14.
    name: "derived: every promoted kind scores",
    sfen: "4k4/9/9/9/+P+L+N+S+B+R3/9/9/9/4K4 b -",
    status: "normal",
    material: [50, 0],
    promotedOnBoard: 6,
    pieceCounts: {
      P: [1, 0],
      L: [1, 0],
      N: [1, 0],
      S: [1, 0],
      G: [0, 0],
      B: [1, 0],
      R: [1, 0],
      K: [1, 1],
    },
  },
  {
    // Entering king for gote: the gote king stands in the sente
    // camp and the rook in hand is five declaration points.
    name: "derived: gote entering king with a rook in hand",
    sfen: "9/9/9/9/9/9/9/9/K3k4 w r",
    material: [0, 10],
    declarationPoints: [0, 5],
    handCounts: [0, 1],
    hands: "r",
    kingInCamp: [false, true],
    rotationSymmetric: false,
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
    // A pinned silver has exactly one move of its own: capturing
    // the pinning bishop on 3七. Every other silver step leaves
    // the diagonal to the king open.
    name: "pin: a shielding silver captures the pinning bishop",
    sfen: "k8/9/9/9/9/9/6b2/5S3/4K4 b -",
    status: "normal",
    legalSet: ["4h3g", "5i4i", "5i5h", "5i6h", "5i6i"],
    capturingSet: ["4h3g"],
    checkingSet: [],
    successorCanonical: { move: "4h3g", canonical: "k8/9/9/9/9/9/6S2/9/4K4 w B" },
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
