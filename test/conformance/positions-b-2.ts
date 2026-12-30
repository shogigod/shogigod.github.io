// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // Bishop check along the diagonal 1五-5九 is answered only
    // by interposing on 3七 or 4八, or by a king step; 4八 is
    // on the diagonal, so the king may not step there.
    name: "bishop check is answered by interposition or a king step only",
    sfen: "k8/9/9/9/8b/9/5G3/9/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i5h", "5i6h", "5i6i", "4g3g", "4g4h"],
  },
  {
    // A lance pins like a rook along its file: the gold on 5八
    // shields the king from the lance on 5一, so its only move
    // is straight forward along the file.
    name: "pin: a shielding gold may only move along the lance file",
    sfen: "4l3k/9/9/9/9/9/9/4G4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i6h", "5i4i", "5i6i", "5h5g"],
  },
  {
    // Knight check cannot be blocked, but the checking knight
    // on 4七 can be captured by the gold on 5八; every other
    // answer is a king step.
    name: "knight check is answered by capturing the knight or a king step",
    sfen: "k8/9/9/9/9/9/5n3/4G4/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i6h", "5i4i", "5i6i", "5h4g"],
    capturingSet: ["5h4g"],
    checkingSet: [],
  },
  {
    // Gold never promotes: entering the promotion zone from 5四
    // offers the six gold steps and no promotion variant.
    name: "gold entering the zone never promotes",
    sfen: "4k4/9/9/4G4/9/9/9/9/4K4 b -",
    status: "normal",
    legalMoveCount: 11,
    legalIncludes: ["5d4c", "5d5c", "5d6c", "5d4d", "5d6d", "5d5e"],
    legalExcludes: ["5d4c+", "5d5c+", "5d6c+"],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // A captured horse enters the hand as a bishop, unpromoted.
    // The rook captures on 5三, inside the promotion zone, so
    // promoting and declining are both captures.
    name: "captured horse enters the hand as a bishop",
    sfen: "k8/9/4+b4/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5e5c", "5e5c+"],
    capturingSet: ["5e5c", "5e5c+"],
    successorCanonical: { move: "5e5c", canonical: "k8/9/4R4/9/9/9/9/9/4K4 w B" },
  },
  {
    // Boundary of the piece set: all eighteen pawns in hand is
    // legal (nineteen is not). Pawn drops fill every square
    // except the dead last rank and the sente king's square:
    // 71 drops, of which only 5二 checks the gote king.
    name: "eighteen pawns in hand is the legal boundary",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 18P",
    status: "normal",
    hands: "18P",
    handCounts: [18, 0],
    legalIncludes: ["P*5b"],
    legalExcludes: ["P*5a"],
    checkingIncludes: ["P*5b"],
    moveKinds: { captures: 0, checks: 1, promotions: 0, drops: 71 },
    successorStatus: { move: "P*5b", status: "check" },
  },
  {
    // Gote silver moves toward the 9 rank: from 5五 its forward
    // steps land on the 6 rank and its backward diagonals on
    // the 4 rank, never sideways or straight back.
    name: "gote silver steps toward the 9 rank",
    sfen: "8k/9/9/9/4s4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e4d", "5e4f", "5e5f", "5e6d", "5e6f"],
    attackedSquares: [5, 8],
    material: [0, 5],
  },
  {
    // Gote gold likewise: forward is toward the 9 rank, so the
    // straight-back step from 5五 is 5四 and the backward
    // diagonals 4四 and 6四 are never reached.
    name: "gote gold steps toward the 9 rank",
    sfen: "8k/9/9/9/4g4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e4e", "5e4f", "5e5d", "5e5f", "5e6e", "5e6f"],
    attackedSquares: [5, 9],
    material: [0, 6],
  },
  {
    // A gote knight on 5六 jumps to 4八 or 6八, the second rank
    // from its last, where an unpromoted knight would have no
    // move: promotion is forced. The promoted knight steps as
    // gold onto the sente king's 5九, so both jumps check.
    name: "gote knight jumps to the second rank, forced promotion checks",
    sfen: "8k/9/9/9/9/4n4/9/9/4K4 w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5f4h+", "5f6h+"],
    legalExcludes: ["5f4h", "5f6h"],
    checkingSet: ["5f4h+", "5f6h+"],
    moveKinds: { captures: 0, checks: 2, promotions: 2, drops: 0 },
  },
  {
    // A gote lance on 5五 slides toward the 9 rank: no promotion
    // to 5六 (outside the zone), optional on 5七 and 5八, and
    // forced on the last rank 5九.
    name: "gote lance slides toward the 9 rank, forced on the last",
    sfen: "8k/9/9/9/4l4/9/9/9/8K w -",
    status: "normal",
    legalSet: ["1a1b", "1a2a", "1a2b", "5e5f", "5e5g", "5e5g+", "5e5h", "5e5h+", "5e5i+"],
    legalExcludes: ["5e5f+", "5e5i", "5e5d"],
    checkingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 3, drops: 0 },
  },
  {
    // Only pawn, lance and knight drops have dead squares: a
    // silver may be dropped on the last rank. With the kings
    // alone it drops on any of the 79 empty squares, checking
    // only from 4二, 5二 and 6二 in front of the gote king.
    name: "silver drop on the last rank is legal",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b S",
    status: "normal",
    legalMoveCount: 84,
    legalIncludes: ["S*4a", "S*9a", "S*5b"],
    legalExcludes: ["S*5a", "S*5i"],
    checkingSet: ["S*4b", "S*5b", "S*6b"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 3, promotions: 0, drops: 79 },
  },
  {
    // A rook may also be dropped on the last rank. It checks
    // from every empty square of the king's rank and from the
    // 5 file between the kings: eight plus seven squares.
    name: "rook drop on the last rank is legal and checks along lines",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b R",
    status: "normal",
    legalMoveCount: 84,
    legalIncludes: ["R*9a", "R*5b"],
    legalExcludes: ["R*5a", "R*5i"],
    checkingSet: [
      "R*1a",
      "R*2a",
      "R*3a",
      "R*4a",
      "R*5b",
      "R*5c",
      "R*5d",
      "R*5e",
      "R*5f",
      "R*5g",
      "R*5h",
      "R*6a",
      "R*7a",
      "R*8a",
      "R*9a",
    ],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 15, promotions: 0, drops: 79 },
  },
  {
    // A bishop drop checks only from the king's diagonals:
    // 4二 and 6二, then 3三 and 7三, 2四 and 8四, 1五 and 9五.
    // The drop on 5二, straight in front of the king, is no check.
    name: "bishop drop checks only from the king diagonals",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b B",
    status: "normal",
    legalMoveCount: 84,
    legalIncludes: ["B*9a", "B*5b"],
    legalExcludes: ["B*5a", "B*5i"],
    checkingSet: ["B*1e", "B*2d", "B*3c", "B*4b", "B*6b", "B*7c", "B*8d", "B*9e"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 8, promotions: 0, drops: 79 },
  },
  {
    // Silver check from 5八 cannot be blocked. The silver also
    // covers 4九 and 6九, so the king steps to 4八 or captures,
    // and the gold on 6八 captures the checker; nothing else
    // answers the check.
    name: "silver check is answered by capture or a king step only",
    sfen: "8k/9/9/9/9/9/9/3Gs4/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i5h", "6h5h"],
    capturingSet: ["5i5h", "6h5h"],
    kingInCheck: [true, false],
  },
  {
    // Pawn check from 5八 attacks only 5九, so every king step
    // except onto its own gold stands, and the gold on 4八
    // captures the pawn. No interposition exists against a pawn.
    name: "pawn check is answered by capture or a king step only",
    sfen: "8k/9/9/9/9/9/9/4pG3/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i5h", "5i6h", "5i6i", "4h5h"],
    capturingSet: ["4h5h", "5i5h"],
    kingInCheck: [true, false],
  },
  {
    // Silver entering the promotion zone from 5四 may promote
    // or decline on each forward step; the backward diagonals
    // to 4五 and 6五 never promote.
    name: "optional promotion: silver entering the zone may decline",
    sfen: "8k/9/9/4S4/9/9/9/9/4K4 b -",
    status: "normal",
    legalSet: [
      "5i4h",
      "5i4i",
      "5i5h",
      "5i6h",
      "5i6i",
      "5d4c",
      "5d4c+",
      "5d4e",
      "5d5c",
      "5d5c+",
      "5d6c",
      "5d6c+",
      "5d6e",
    ],
    checkingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 3, drops: 0 },
  },
  {
    // A bishop already inside the zone may promote or decline
    // whether it stays inside (5二 to 4一) or steps back out
    // (5二 to 3四); it never moves orthogonally.
    name: "optional promotion: bishop inside the zone may decline",
    sfen: "k8/4B4/9/9/9/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5b4a", "5b4a+", "5b6a", "5b6a+", "5b3d", "5b3d+", "5b7d", "5b7d+"],
    legalExcludes: ["5b5a", "5b5c", "5b4b", "5b6b"],
  },
  {
    // Capturing a promoted silver, lance or knight puts the
    // plain piece in hand, exactly as with tokin, horse and
    // dragon. The rook captures on 5三 inside the zone, so
    // promoting and declining are both captures.
    name: "captured promoted silver enters the hand as a silver",
    sfen: "k8/9/4+s4/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5e5c", "5e5c+"],
    capturingSet: ["5e5c", "5e5c+"],
    successorCanonical: { move: "5e5c", canonical: "k8/9/4R4/9/9/9/9/9/4K4 w S" },
  },
  {
    name: "captured promoted lance enters the hand as a lance",
    sfen: "k8/9/4+l4/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5e5c", "5e5c+"],
    capturingSet: ["5e5c", "5e5c+"],
    successorCanonical: { move: "5e5c", canonical: "k8/9/4R4/9/9/9/9/9/4K4 w L" },
  },
  {
    name: "captured promoted knight enters the hand as a knight",
    sfen: "k8/9/4+n4/9/4R4/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5e5c", "5e5c+"],
    capturingSet: ["5e5c", "5e5c+"],
    successorCanonical: { move: "5e5c", canonical: "k8/9/4R4/9/9/9/9/9/4K4 w N" },
  },
];
