// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // The checking gold on 5八 is defended by the silver on 4七
    // and itself covers 4八, 6八, 4九 and 6九, so capturing the
    // checker is illegal and no king step escapes: checkmate.
    name: "king may not capture a defended checking piece",
    sfen: "k8/9/9/9/9/9/5s3/4g4/4K4 b -",
    status: "checkmate",
    legalSet: [],
    kingInCheck: [true, false],
  },
  {
    // Promotion is optional when the origin is in the zone even
    // if the destination is not: the silver on 5三 may promote
    // stepping back to 4四 or 6四, or decline. It never steps
    // straight back to 5四.
    name: "optional promotion: silver leaving the zone may promote",
    sfen: "8k/9/4S4/9/9/9/9/9/4K4 b -",
    legalIncludes: ["5c4d", "5c4d+", "5c6d", "5c6d+", "5c5b", "5c5b+"],
    legalExcludes: ["5c5d"],
  },
  {
    // A promoted silver moves exactly as gold and cannot promote
    // again: straight back to 5四 is legal, the backward
    // diagonals are not, and no move carries a promotion mark.
    name: "promoted silver moves as gold and never promotes again",
    sfen: "8k/9/4+S4/9/9/9/9/9/4K4 b -",
    legalIncludes: ["5c5d", "5c4c", "5c6c"],
    legalExcludes: ["5c4d", "5c6d", "5c5b+", "5c5d+"],
    promotedOnBoard: 1,
  },
  {
    // Capturing a promoted piece puts the unpromoted piece in
    // hand: the rook takes the tokin on 5四, giving check along
    // the 5 file, and sente holds a plain pawn afterwards.
    name: "captured tokin enters the hand as a pawn",
    sfen: "4k4/9/9/4+p4/4R4/9/9/9/4K4 b -",
    material: [10, 6],
    capturingSet: ["5e5d"],
    checkingIncludes: ["5e5d"],
    successorCanonical: {
      move: "5e5d",
      canonical: "4k4/9/9/4R4/9/9/9/9/4K4 w P",
    },
  },
  {
    // The same for a dragon: the bishop takes it on 4四 and
    // sente holds a plain rook. Neither square is in the zone,
    // so the bishop does not promote on the capture.
    name: "captured dragon enters the hand as a rook",
    sfen: "4k4/9/9/5+r3/4B4/9/9/9/4K4 b -",
    material: [8, 14],
    capturingSet: ["5e4d"],
    legalExcludes: ["5e4d+"],
    successorCanonical: {
      move: "5e4d",
      canonical: "4k4/9/9/5B3/9/9/9/9/4K4 w R",
    },
  },
  {
    // The initial position in full: thirty legal moves, no
    // captures, checks, promotions or drops among them, material
    // 61 a side (9+6+6+10+12+8+10), and each side attacks 30
    // squares: the whole 6 rank, five squares of the 7 rank
    // (1七, 2七, 3七, 7七, 9七), the whole 8 rank, and seven of
    // the 9 rank (2九 to 7九 and 9九, the rook and bishop
    // attacking backwards), mirrored for gote.
    name: "derived: initial position",
    sfen: "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -",
    canonical: "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -",
    status: "normal",
    legalMoveCount: 30,
    checkingSet: [],
    capturingSet: [],
    material: [61, 61],
    declarationPoints: [0, 0],
    attackedSquares: [30, 30],
    handCounts: [0, 0],
    hands: "-",
    pieceCounts: {
      P: [9, 9],
      L: [2, 2],
      N: [2, 2],
      S: [2, 2],
      G: [2, 2],
      B: [1, 1],
      R: [1, 1],
      K: [1, 1],
    },
    kingInCamp: [false, false],
    kingInCheck: [false, false],
    rotationSymmetric: true,
    promotedOnBoard: 0,
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // Gold from 5五: the six steps forward, sideways and straight
    // back, never the backward diagonals. It attacks those six
    // squares; the king adds five disjoint ones.
    name: "gold steps forward, sideways and straight back only",
    sfen: "8k/9/9/9/4G4/9/9/9/4K4 b -",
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
    attackedSquares: [11, 3],
    material: [6, 0],
  },
  {
    // King from 5五: all eight neighbouring squares.
    name: "king steps to every neighbouring square",
    sfen: "8k/9/9/9/4K4/9/9/9/9 b -",
    legalSet: ["5e4d", "5e4e", "5e4f", "5e5d", "5e5f", "5e6d", "5e6e", "5e6f"],
    attackedSquares: [8, 3],
    material: [0, 0],
  },
  {
    // Rook from 5五: the whole 5 file and 5 rank except the own
    // king on 5九, promotion optional on the three zone squares
    // of the file. Checks are the two moves to 5一 (along the
    // rank to the king on 1一) and 1五 (up the 1 file).
    name: "rook slides along file and rank, promotion optional in the zone",
    sfen: "8k/9/9/9/4R4/9/9/9/4K4 b -",
    legalSet: [
      "5i4h",
      "5i4i",
      "5i5h",
      "5i6h",
      "5i6i",
      "5e1e",
      "5e2e",
      "5e3e",
      "5e4e",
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
      "5e6e",
      "5e7e",
      "5e8e",
      "5e9e",
    ],
    attackedSquares: [20, 3],
    material: [10, 0],
    checkingSet: ["5e1e", "5e5a", "5e5a+"],
    moveKinds: { captures: 0, checks: 3, promotions: 3, drops: 0 },
  },
  {
    // Bishop from 5五: sixteen diagonal squares, promotion
    // optional on the six zone squares among them. Only the
    // moves to 3三 and 7三 attack the king on 5一 diagonally.
    name: "bishop slides diagonally, promotion optional in the zone",
    sfen: "4k4/9/9/9/4B4/9/9/9/4K4 b -",
    legalSet: [
      "5i4h",
      "5i4i",
      "5i5h",
      "5i6h",
      "5i6i",
      "5e1a",
      "5e1a+",
      "5e1i",
      "5e2b",
      "5e2b+",
      "5e2h",
      "5e3c",
      "5e3c+",
      "5e3g",
      "5e4d",
      "5e4f",
      "5e6d",
      "5e6f",
      "5e7c",
      "5e7c+",
      "5e7g",
      "5e8b",
      "5e8b+",
      "5e8h",
      "5e9a",
      "5e9a+",
      "5e9i",
    ],
    attackedSquares: [21, 5],
    material: [8, 0],
    checkingSet: ["5e3c", "5e3c+", "5e7c", "5e7c+"],
    moveKinds: { captures: 0, checks: 4, promotions: 6, drops: 0 },
  },
  {
    // Pawn from 5五: one step straight forward, and it attacks
    // only that square. Shogi pawns never capture diagonally.
    name: "pawn steps and attacks straight forward only",
    sfen: "8k/9/9/9/4P4/9/9/9/4K4 b -",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i", "5e5d"],
    attackedSquares: [6, 3],
    material: [1, 0],
  },
  {
    // A pawn captures straight ahead only: the gote pawn on 5四
    // may be taken, the gote pawns on 4四 and 6四 may not, even
    // though both stand diagonally in front.
    name: "pawn captures straight ahead, never diagonally",
    sfen: "8k/9/9/3ppp3/4P4/9/9/9/4K4 b -",
    legalIncludes: ["5e5d"],
    legalExcludes: ["5e4d", "5e6d"],
    capturingSet: ["5e5d"],
    material: [1, 3],
  },
  {
    // Promoted lance moves exactly as gold and scores as gold.
    name: "promoted lance moves and scores as gold",
    sfen: "8k/9/9/9/4+L4/9/9/9/4K4 b -",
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
    attackedSquares: [11, 3],
    material: [6, 0],
    promotedOnBoard: 1,
  },
  {
    // Promoted knight moves exactly as gold and scores as gold.
    name: "promoted knight moves and scores as gold",
    sfen: "8k/9/9/9/4+N4/9/9/9/4K4 b -",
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
    attackedSquares: [11, 3],
    material: [6, 0],
    promotedOnBoard: 1,
  },
  {
    // A knight landing on the second rank must promote: from
    // 5四 both jumps land on the 2 rank, where an unpromoted
    // knight would have no move at all.
    name: "forced promotion: knight on the second rank",
    sfen: "8k/9/9/4N4/9/9/9/9/4K4 b -",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i", "5d4b+", "5d6b+"],
    moveKinds: { captures: 0, checks: 0, promotions: 2, drops: 0 },
  },
  {
    // Promotion is optional when the origin is in the zone even
    // for a bishop stepping back out of it.
    name: "optional promotion: bishop leaving the zone may promote",
    sfen: "8k/9/4B4/9/9/9/9/9/4K4 b -",
    legalIncludes: ["5c4d", "5c4d+", "5c6d", "5c6d+", "5c4b", "5c4b+", "5c3a", "5c3a+"],
    legalExcludes: ["5c5d", "5c5b"],
  },
  {
    // The same for a rook stepping back out of the zone.
    name: "optional promotion: rook leaving the zone may promote",
    sfen: "8k/9/4R4/9/9/9/9/9/4K4 b -",
    legalIncludes: ["5c5d", "5c5d+", "5c4c", "5c4c+", "5c5b", "5c5b+"],
    legalExcludes: ["5c4d", "5c6d"],
  },
];
