// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // A bishop shielding its king from a bishop moves only
    // along the pinning diagonal, capturing the pinning
    // bishop on 9五; leaving the diagonal uncovers check.
    // Neither its origin nor any destination is in the
    // promotion zone, so it never promotes on these moves.
    // From 7七 it checks down the other diagonal to 1一.
    name: "pin: a shielding bishop moves only along the bishop diagonal",
    sfen: "8k/9/9/9/b8/9/9/3B5/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6i", "6h7g", "6h8f", "6h9e"],
    legalExcludes: ["6h5g", "6h7i", "6h9e+"],
    capturingSet: ["6h9e"],
    checkingSet: ["6h7g"],
  },
  {
    // A gote silver inside its zone on 5七 may promote or
    // decline on every step, including the backward diagonals
    // back out to the 6 rank. Every forward step checks the
    // king on 5九, promoted or not; the backward steps do not.
    name: "optional promotion: gote silver leaving the zone may promote",
    sfen: "k8/9/9/9/9/9/4s4/9/4K4 w -",
    status: "normal",
    legalSet: [
      "9a8a",
      "9a8b",
      "9a9b",
      "5g4f",
      "5g4f+",
      "5g4h",
      "5g4h+",
      "5g5h",
      "5g5h+",
      "5g6f",
      "5g6f+",
      "5g6h",
      "5g6h+",
    ],
    checkingSet: ["5g4h", "5g4h+", "5g5h", "5g5h+", "5g6h", "5g6h+"],
    moveKinds: { captures: 0, checks: 6, promotions: 5, drops: 0 },
  },
  {
    // Gold never promotes for gote either: entering the zone
    // from 5六 offers the six gold steps toward the 9 rank and
    // no promotion variant of any of them.
    name: "gote gold entering the zone never promotes",
    sfen: "k8/9/9/9/9/4g4/9/9/8K w -",
    status: "normal",
    legalSet: ["9a8a", "9a8b", "9a9b", "5f4f", "5f4g", "5f5e", "5f5g", "5f6f", "5f6g"],
    checkingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // A knight captures on the 3 rank and may promote or
    // decline there; the other jump lands empty on 6三. The
    // captured pawn enters the hand unpromoted.
    name: "knight captures on the third rank, promotion optional",
    sfen: "8k/9/5p3/9/4N4/9/9/9/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i", "5e4c", "5e4c+", "5e6c", "5e6c+"],
    capturingSet: ["5e4c", "5e4c+"],
    checkingSet: [],
    successorCanonical: { move: "5e4c+", canonical: "8k/9/5+N3/9/9/9/9/9/4K4 w P" },
  },
  {
    // A lance captures on the last rank, where promotion is
    // forced; stopping one rank short inside the zone it may
    // decline. The captured pawn enters the hand.
    name: "lance captures on the last rank, promotion forced",
    sfen: "4p3k/9/4L4/9/9/9/9/9/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i", "5c5a+", "5c5b", "5c5b+"],
    legalExcludes: ["5c5a"],
    capturingSet: ["5c5a+"],
    checkingSet: [],
    successorCanonical: { move: "5c5a+", canonical: "4+L3k/9/9/9/9/9/9/9/4K4 w P" },
  },
  {
    // A pawn captures straight ahead into the zone and may
    // promote or decline; it never captures diagonally. The
    // captured silver enters the hand.
    name: "pawn captures straight into the zone, promotion optional",
    sfen: "8k/9/4s4/4P4/9/9/9/9/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i", "5d5c", "5d5c+"],
    capturingSet: ["5d5c", "5d5c+"],
    checkingSet: [],
    successorCanonical: { move: "5d5c", canonical: "8k/9/4P4/9/9/9/9/9/4K4 w S" },
  },
  {
    // Bishop check on the diagonal 2六-3七-4八-5九 is answered
    // by a blocking drop on 3七 or 4八, or by a king step other
    // than onto the diagonal at 4八. A drop anywhere else
    // leaves the check standing.
    name: "bishop check is answered by a blocking drop only on the diagonal",
    sfen: "k8/9/9/9/9/7b1/9/9/4K4 b G",
    status: "check",
    legalSet: ["5i4i", "5i5h", "5i6h", "5i6i", "G*3g", "G*4h"],
    checkingSet: [],
    kingInCheck: [true, false],
  },
  {
    // Lance check down the 5 file is answered by interposing
    // the silver on 5六 or 5八, or by a king step off the
    // file; the silver's other steps and the king step to 5八
    // leave the lance's line open.
    name: "lance check is answered by interposition or a king step only",
    sfen: "k8/9/9/9/4l4/9/5S3/9/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i", "4g5f", "4g5h"],
    checkingSet: [],
    kingInCheck: [true, false],
  },
  {
    // Double check from the horse on 4八 and the gold on 6八,
    // both undefended: capturing either checker steps out of
    // the other's attack, and every other king step lands on a
    // square one of them covers.
    name: "double check by horse and gold is answered by capturing either",
    sfen: "8k/9/9/9/9/9/9/3g1+b3/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i6h"],
    capturingSet: ["5i4h", "5i6h"],
    checkingSet: [],
    kingInCheck: [true, false],
  },
  {
    // A dragon pins like a rook along its file: the gold on
    // 5八 shields the king from the dragon on 5三, so its only
    // move is straight forward along the file.
    name: "pin: a shielding gold may only move along the dragon file",
    sfen: "8k/9/4+r4/9/9/9/9/4G4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i", "5h5g"],
    checkingSet: [],
  },
  {
    // A horse pins like a bishop along its diagonal: the
    // bishop on 6八 moves only along the diagonal from the
    // horse on 9五, capturing it there and holding a plain
    // bishop afterwards. From 7七 it checks the king on 1一.
    name: "pin: a shielding bishop moves only along the horse diagonal",
    sfen: "8k/9/9/9/+b8/9/9/3B5/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6i", "6h7g", "6h8f", "6h9e"],
    legalExcludes: ["6h5g", "6h7i"],
    capturingSet: ["6h9e"],
    checkingSet: ["6h7g"],
    successorCanonical: { move: "6h9e", canonical: "8k/9/9/9/B8/9/9/9/4K4 w B" },
  },
  {
    // Uchifuzume binds pawns only, so the mating rook drop is
    // legal in the pawn-drop mate shape: the golds defend 5二
    // and cover 4二 and 6二, the knight covers 4一 and 6一.
    name: "a mating rook drop is legal",
    sfen: "4k4/9/3GNG3/9/9/9/9/9/4K4 b R",
    status: "normal",
    legalIncludes: ["R*5b"],
    checkingIncludes: ["R*5b"],
    successorStatus: { move: "R*5b", status: "checkmate" },
  },
  {
    // No legal move loses for gote too, without check: the
    // knight on 7三 covers 8一, the silver on 8三 covers 8二
    // and 9二, and neither attacks the king on 9一 itself.
    name: "no legal move without check still loses for gote",
    sfen: "k8/9/1SN6/9/9/9/9/9/4K4 w -",
    status: "checkmate",
    legalSet: [],
    checkingSet: [],
    capturingSet: [],
    kingInCheck: [false, false],
  },
  {
    // The checking silver on 5八 is undefended, so the king
    // captures it; stepping to 4九 or 6九 stays under its
    // diagonal attack, so only the sideways steps remain.
    name: "king captures an undefended checking silver",
    sfen: "8k/9/9/9/9/9/9/4s4/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i5h", "5i6h"],
    capturingSet: ["5i5h"],
    checkingSet: [],
    successorCanonical: { move: "5i5h", canonical: "8k/9/9/9/9/9/9/4K4/9 w S" },
  },
  {
    // The whole set but the kings, split evenly between the
    // hands: every kind at its boundary total. Material is 61
    // a side as in the initial position, declaration points
    // 27 (rook and bishop five each, seventeen others one
    // each), and the position is rotation-symmetric. Drops:
    // pawn and lance on 71 squares each (no dead last rank, no
    // king's square), knight on 62 (no last two ranks), and
    // silver, gold, bishop and rook on all 79 empty squares,
    // plus five king steps. Checking drops are the rook on
    // the king's file or rank (15), the bishop on its
    // diagonals (8), the gold around it (5), the silver (3),
    // the knight (2), the lance on its file (7) and the pawn
    // in front of it (1).
    name: "derived: full set split between the hands",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b RB2G2S2N2L9Prb2g2s2n2l9p",
    canonical: "4k4/9/9/9/9/9/9/9/4K4 b RB2G2S2N2L9Prb2g2s2n2l9p",
    status: "normal",
    legalMoveCount: 525,
    material: [61, 61],
    declarationPoints: [27, 27],
    attackedSquares: [5, 5],
    handCounts: [19, 19],
    kingInCamp: [false, false],
    kingInCheck: [false, false],
    hands: "RB2G2S2N2L9Prb2g2s2n2l9p",
    rotationSymmetric: true,
    promotedOnBoard: 0,
    moveKinds: { captures: 0, checks: 41, promotions: 0, drops: 520 },
  },
  {
    // Gold and bishop drops on the last rank are legal: only
    // pawn, lance and knight have dead squares. Drops: each
    // kind on all 79 empty squares, plus five king steps.
    // Checking drops are the gold on the five squares around
    // the king from which a gold reaches 5一 and the bishop on
    // its eight diagonal squares.
    name: "gold and bishop drops on the last rank are legal",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b GB",
    status: "normal",
    legalMoveCount: 163,
    legalIncludes: ["G*4a", "G*6a", "B*4a", "B*6a"],
    checkingIncludes: ["G*4a", "B*4b"],
    moveKinds: { captures: 0, checks: 13, promotions: 0, drops: 158 },
  },
  {
    // Pawn and lance drops on the second rank are the legal
    // boundary: each kind on the 71 empty squares off the last
    // rank, plus five king steps. Checking drops are the pawn
    // on 5二 and the lance anywhere on the 5 file below the
    // king, seven squares from 5二 to 5八.
    name: "pawn and lance drops on the second rank are legal",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b PL",
    status: "normal",
    legalMoveCount: 147,
    legalIncludes: ["P*5b", "L*5b", "L*5h"],
    legalExcludes: ["P*4a", "L*4a"],
    moveKinds: { captures: 0, checks: 8, promotions: 0, drops: 142 },
  },
  {
    // The rook captures the gold on 5二, promoting or not, and
    // the gold enters sente's hand unpromoted. The only check
    // is the rook reaching the 1 file: the gold on 5二 blocks
    // the rook's path to 5一, and the dragon on 5二 does not
    // reach the king on 1一.
    name: "captured gold enters the hand as a gold",
    sfen: "8k/4g4/9/9/4R4/9/9/9/4K4 b -",
    legalIncludes: ["5e5b", "5e5b+"],
    capturingSet: ["5e5b", "5e5b+"],
    checkingSet: ["5e1e"],
    successorCanonical: {
      move: "5e5b",
      canonical: "8k/4R4/9/9/9/9/9/9/4K4 w G",
    },
  },
  {
    // Discovered check from a lance: every gold move that
    // leaves the 5 file uncovers the lance on 5九; stepping
    // along the file to 5四 or 5六 keeps the line closed.
    name: "discovered check: leaving the lance file gives check",
    sfen: "4k4/9/9/9/4G4/9/9/9/4L3K b -",
    checkingSet: ["5e4d", "5e6d", "5e4e", "5e6e"],
    legalIncludes: ["5e5d", "5e5f"],
  },
];
