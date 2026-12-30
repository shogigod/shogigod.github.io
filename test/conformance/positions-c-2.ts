// Conformance cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // Lance mate: the lance on 5五 checks up the file, the
    // golds on 4二 and 6二 cover 4一, 6一 and 5二 and are
    // defended by the pawns on 4三 and 6三.
    name: "checkmate: lance on the king file with defended golds",
    sfen: "4k4/3G1G3/3P1P3/9/4L4/9/9/9/4K4 w -",
    status: "checkmate",
    legalMoveCount: 0,
  },
  {
    // Silver mate: the silver on 5二 covers 4一, 6一 and 5一,
    // the golds beside it occupy 4二 and 6二 defended by the
    // gold on 5三, which also defends the silver.
    name: "checkmate: silver between defended golds",
    sfen: "4k4/3GSG3/4G4/9/9/9/9/9/4K4 w -",
    status: "checkmate",
    legalMoveCount: 0,
  },
  {
    // The gold on 5八 is pinned by the rook on 5一 against
    // the king on 5九. Blocking the bishop check from 3七 on
    // 4八 would leave the file and expose the king to the
    // rook, and staying on the file does not answer the
    // bishop, so only king steps remain; 4八 is covered by
    // the bishop.
    name: "pin: a shielding gold may not interpose against a bishop check",
    sfen: "4r3k/9/9/9/9/9/6b2/4G4/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i6h", "5i6i"],
  },
  {
    // The same pin against a bishop on 4八 defended by the
    // pawn on 4七: the gold may not capture it off the file,
    // and the king may not capture it through the pawn.
    name: "pin: a shielding gold may not capture the checking bishop",
    sfen: "4r3k/9/9/9/9/9/5p3/4Gb3/4K4 b -",
    status: "check",
    legalSet: ["5i4i", "5i6h", "5i6i"],
  },
  {
    // Silver capture inside the zone may decline promotion;
    // neither form checks the king on 5一.
    name: "silver captures in the zone, promotion optional",
    sfen: "4k4/9/6p2/5S3/9/9/9/9/4K4 b -",
    legalIncludes: ["4d3c", "4d3c+"],
    capturingSet: ["4d3c", "4d3c+"],
    checkingSet: [],
  },
  {
    // Lance capture on the 3 rank may decline promotion, and
    // only the unpromoted lance still checks up the file; the
    // promoted lance on 5三 moves as gold and does not reach
    // 5一.
    name: "lance captures on the third rank, only the unpromoted form checks",
    sfen: "4k4/9/4p4/9/4L4/9/9/9/4K4 b -",
    legalIncludes: ["5e5c", "5e5c+"],
    capturingSet: ["5e5c", "5e5c+"],
    checkingSet: ["5e5c"],
  },
  {
    // Pawn capture entering the zone may decline promotion;
    // neither the pawn nor the tokin on 4三 reaches 5一.
    name: "pawn captures into the zone, promotion optional",
    sfen: "4k4/9/5p3/5P3/9/9/9/9/4K4 b -",
    legalIncludes: ["4d4c", "4d4c+"],
    capturingSet: ["4d4c", "4d4c+"],
    checkingSet: [],
  },
  {
    // Lance promotion by rank: optional on the 3 and 2 ranks,
    // forced on the 1 rank, and never outside the zone.
    name: "lance promotion is optional in the zone and forced on the last rank",
    sfen: "8k/9/9/9/4L4/9/9/9/4K4 b -",
    legalIncludes: ["5e5d", "5e5c", "5e5c+", "5e5b", "5e5b+", "5e5a+"],
    legalExcludes: ["5e5d+", "5e5a"],
    checkingSet: [],
  },
];
