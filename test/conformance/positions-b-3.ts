// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
  {
    // The checking rook on 5八 covers the whole 8 rank, so the
    // king captures it or steps sideways on the 9 rank.
    name: "king captures an undefended checking rook",
    sfen: "8k/9/9/9/9/9/9/4r4/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i5h", "5i6i"],
    capturingSet: ["5i5h"],
  },
  {
    // The same rook defended by the gold on 4七: capturing it
    // would step into the gold's attack, so only the sideways
    // king steps on the 9 rank remain.
    name: "king may not capture a defended checking rook",
    sfen: "8k/9/9/9/9/9/5g3/4r4/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i6i"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // Boundary of the piece set across both hands: all four
    // golds split two and two is legal. Sente drops a gold on
    // any of the 79 empty squares, five of them checking.
    name: "four golds split between the hands is the legal boundary",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 2G2g",
    canonical: "4k4/9/9/9/9/9/9/9/4K4 b 2G2g",
    status: "normal",
    legalMoveCount: 84,
    checkingSet: ["G*4a", "G*4b", "G*5b", "G*6a", "G*6b"],
    material: [12, 12],
    handCounts: [2, 2],
    hands: "2G2g",
    moveKinds: { captures: 0, checks: 5, promotions: 0, drops: 79 },
  },
  {
    // A bishop shielding its king from a rook can never move:
    // every diagonal step leaves the 5 file and uncovers the
    // rook on 5一, so only the king steps off the file.
    name: "pin: a shielding bishop may not leave the rook file",
    sfen: "4r3k/9/9/9/9/9/9/4B4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i"],
  },
  {
    // A rook shielding its king from a bishop can never move
    // either: every orthogonal step leaves the diagonal from
    // 9五 through 6八 to 5九. The king steps anywhere except
    // onto its own rook.
    name: "pin: a shielding rook may not leave the bishop diagonal",
    sfen: "8k/9/9/9/b8/9/9/3R5/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6i"],
  },
  {
    // Horse check from 5八: the horse covers every neighbouring
    // square of the king (diagonals 4九 and 6九, orthogonal
    // steps 4八 and 6八), so capturing it is the only move, and
    // the captured horse enters the hand as a bishop.
    name: "horse check is answered by capturing the horse only",
    sfen: "8k/9/9/9/9/9/9/4+b4/4K4 b -",
    status: "check",
    legalSet: ["5i5h"],
    capturingSet: ["5i5h"],
    successorCanonical: { move: "5i5h", canonical: "8k/9/9/9/9/9/9/4K4/9 w B" },
  },
  {
    // Dragon check from 5八 likewise covers the whole 8 rank
    // and both backward diagonals, so the king must capture it
    // and holds a plain rook afterwards.
    name: "dragon check is answered by capturing the dragon only",
    sfen: "8k/9/9/9/9/9/9/4+r4/4K4 b -",
    status: "check",
    legalSet: ["5i5h"],
    capturingSet: ["5i5h"],
    successorCanonical: { move: "5i5h", canonical: "8k/9/9/9/9/9/9/4K4/9 w R" },
  },
  {
    // A gote pawn steps toward the 9 rank only: from 5五 the
    // single move is 5六, never sideways or back to 5四.
    name: "gote pawn steps toward the 9 rank only",
    sfen: "8k/9/9/9/4p4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e5f"],
    checkingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // A gote tokin moves exactly as a gote gold: forward is
    // toward the 9 rank, so the backward diagonals 4四 and
    // 6四 are never reached from 5五.
    name: "gote tokin moves exactly as gote gold",
    sfen: "8k/9/9/9/4+p4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e4e", "5e4f", "5e5d", "5e5f", "5e6e", "5e6f"],
    checkingSet: [],
  },
  {
    // A gote horse on 5五 slides on every diagonal and steps
    // orthogonally; its own king on 1一 blocks that diagonal
    // at 2二. It checks only from 3七 and 7七, down the
    // diagonals through 4八 and 6八 onto 5九.
    name: "gote horse moves as bishop plus an orthogonal step",
    sfen: "8k/9/9/9/4+b4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: [
      "1a1b",
      "1a2a",
      "1a2b",
      "5e1i",
      "5e2b",
      "5e2h",
      "5e3c",
      "5e3g",
      "5e4d",
      "5e4e",
      "5e4f",
      "5e5d",
      "5e5f",
      "5e6d",
      "5e6e",
      "5e6f",
      "5e7c",
      "5e7g",
      "5e8b",
      "5e8h",
      "5e9a",
      "5e9i",
    ],
    checkingSet: ["5e3g", "5e7g"],
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 0 },
  },
  {
    // A gote dragon on 5五 slides orthogonally and steps
    // diagonally. It checks only by landing on the sente
    // king's file (1五) or rank (5九).
    name: "gote dragon moves as rook plus a diagonal step",
    sfen: "k8/9/9/9/4+r4/9/9/9/8K w -",
    status: "normal",
    legalSet: [
      "9a8a",
      "9a8b",
      "9a9b",
      "5e1e",
      "5e2e",
      "5e3e",
      "5e4d",
      "5e4e",
      "5e4f",
      "5e5a",
      "5e5b",
      "5e5c",
      "5e5d",
      "5e5f",
      "5e5g",
      "5e5h",
      "5e5i",
      "5e6d",
      "5e6e",
      "5e6f",
      "5e7e",
      "5e8e",
      "5e9e",
    ],
    checkingSet: ["5e1e", "5e5i"],
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 0 },
  },
  {
    // A gote bishop already inside its promotion zone on 5七
    // may promote or decline on every move, including the
    // moves back out of the zone to the 6 rank and beyond.
    // From 4六 it checks down the diagonal through 3七 and
    // 2八 onto the king on 1九, promoted or not.
    name: "optional promotion: gote bishop inside the zone may decline",
    sfen: "k8/9/9/9/9/9/4b4/9/8K w -",
    status: "normal",
    legalSet: [
      "9a8a",
      "9a8b",
      "9a9b",
      "5g1c",
      "5g1c+",
      "5g2d",
      "5g2d+",
      "5g3e",
      "5g3e+",
      "5g3i",
      "5g3i+",
      "5g4f",
      "5g4f+",
      "5g4h",
      "5g4h+",
      "5g6f",
      "5g6f+",
      "5g6h",
      "5g6h+",
      "5g7e",
      "5g7e+",
      "5g7i",
      "5g7i+",
      "5g8d",
      "5g8d+",
      "5g9c",
      "5g9c+",
    ],
    checkingSet: ["5g4f", "5g4f+"],
    moveKinds: { captures: 0, checks: 2, promotions: 12, drops: 0 },
  },
  {
    // A gote rook on 5六 promotes optionally only on entering
    // the zone (5七 to 5九); along the 6 rank and back up the
    // file it never promotes. It checks from 1六 down the
    // king's file and from 5九 along the king's rank.
    name: "optional promotion: gote rook entering the zone may decline",
    sfen: "k8/9/9/9/9/4r4/9/9/8K w -",
    status: "normal",
    legalSet: [
      "9a8a",
      "9a8b",
      "9a9b",
      "5f1f",
      "5f2f",
      "5f3f",
      "5f4f",
      "5f5a",
      "5f5b",
      "5f5c",
      "5f5d",
      "5f5e",
      "5f5g",
      "5f5g+",
      "5f5h",
      "5f5h+",
      "5f5i",
      "5f5i+",
      "5f6f",
      "5f7f",
      "5f8f",
      "5f9f",
    ],
    checkingSet: ["5f1f", "5f5i", "5f5i+"],
    moveKinds: { captures: 0, checks: 3, promotions: 3, drops: 0 },
  },
  {
    // The gote pawn on 4八 attacks only 4九, so the king may
    // capture it or step anywhere except 4九, and holds the
    // pawn afterwards.
    name: "king captures an undefended pawn that is not checking",
    sfen: "8k/9/9/9/9/9/9/5p3/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i5h", "5i6h", "5i6i"],
    capturingSet: ["5i4h"],
    successorCanonical: { move: "5i4h", canonical: "8k/9/9/9/9/9/9/5K3/9 w P" },
  },
  {
    // A pawn shielding its king from a rook on the same file
    // may only step forward along the file; the king steps
    // off the file.
    name: "pin: a shielding pawn may only step along the rook file",
    sfen: "4r3k/9/9/9/9/9/9/4P4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i", "5h5g"],
    checkingSet: [],
  },
  {
    // A lance shielding its king from a rook slides up the
    // file and captures the rook on the last rank, where
    // promotion is forced; inside the zone it may decline.
    // The king may also step to 5八, still behind the lance.
    name: "pin: a shielding lance captures the pinning rook promoted",
    sfen: "4r3k/9/9/9/4L4/9/9/9/4K4 b -",
    status: "normal",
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
    legalExcludes: ["5e5a", "5e5d+"],
    capturingSet: ["5e5a+"],
    checkingSet: [],
  },
];
