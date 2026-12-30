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
];
