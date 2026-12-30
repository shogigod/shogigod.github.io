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
    // Dragon mate: the dragon on 5二 covers every neighbouring
    // square and is defended by the gold on 5三.
    name: "checkmate: defended dragon in front of the king",
    sfen: "4k4/4+R4/4G4/9/9/9/9/9/4K4 w -",
    status: "checkmate",
    legalMoveCount: 0,
  },
  {
    // Horse mate: the horse on 5二 likewise covers every
    // neighbouring square, diagonals included, defended by
    // the gold on 5三.
    name: "checkmate: defended horse in front of the king",
    sfen: "4k4/4+B4/4G4/9/9/9/9/9/4K4 w -",
    status: "checkmate",
    legalMoveCount: 0,
  },
  {
    // Tokin mate: the tokin on 5二 moves as gold, covering
    // every neighbouring square, defended by the gold on 5三.
    name: "checkmate: defended tokin in front of the king",
    sfen: "4k4/4+P4/4G4/9/9/9/9/9/4K4 w -",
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
    // Pawn mate on the board: the pawn on 5二 checks, the
    // golds beside it cover 4一, 6一 and the pawn itself, and
    // the gold on 5三 defends both golds and the pawn.
    name: "checkmate: pawn between defended golds",
    sfen: "4k4/3GPG3/4G4/9/9/9/9/9/4K4 w -",
    status: "checkmate",
    legalMoveCount: 0,
  },
  {
    // Double check by bishop and knight: the bishop on 4二
    // and the knight on 6三 both attack 5一. The gold on 5三
    // defends the bishop and covers 5二 and 6二, so only the
    // king steps to 4一 or 6一 answer; no interposition or
    // capture answers two checks at once.
    name: "double check by bishop and knight is answered by a king step only",
    sfen: "4k4/5B3/3NG4/9/9/9/9/9/4K4 w -",
    status: "check",
    legalSet: ["5a4a", "5a6a"],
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
    // Forced promotion binds gote too: the knight on 6七
    // jumps to the 9 rank and must promote on either square.
    name: "forced promotion: gote knight on the ninth rank",
    sfen: "4k4/9/9/9/9/9/3n5/9/K8 w -",
    legalIncludes: ["6g5i+", "6g7i+"],
    legalExcludes: ["6g5i", "6g7i"],
  },
  {
    // Optional promotion for gote: the knight on 6五 jumps
    // into the zone on the 7 rank and may decline either way.
    name: "optional promotion: gote knight entering the zone may decline",
    sfen: "4k4/9/9/9/3n5/9/9/9/K8 w -",
    legalIncludes: ["6e5g", "6e5g+", "6e7g", "6e7g+"],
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
  {
    // Silver drop mate: the silver on 5二 checks and covers
    // 4一 and 6一, the gold on 5三 covers 4二, 6二 and the
    // silver itself.
    name: "a mating silver drop is legal",
    sfen: "4k4/9/4G4/9/9/9/9/9/4K4 b S",
    legalIncludes: ["S*5b"],
    checkingIncludes: ["S*5b"],
    successorStatus: { move: "S*5b", status: "checkmate" },
  },
  {
    // Bishop drop mate: the bishop on 4二 checks along the
    // diagonal and is defended by the gold on 5三, which also
    // covers 5二 and 6二; the silvers on 3二 and 7二 cover
    // 4一 and 6一.
    name: "a mating bishop drop is legal",
    sfen: "4k4/2S3S2/4G4/9/9/9/9/9/4K4 b B",
    legalIncludes: ["B*4b"],
    checkingIncludes: ["B*4b"],
    successorStatus: { move: "B*4b", status: "checkmate" },
  },
  {
    // Knight drop mate: the knight on 4三 checks 5一 and is
    // defended by the gold on 5三, which covers 4二, 5二 and
    // 6二; the silvers cover 4一 and 6一. A knight check
    // cannot be blocked and the knight is out of the king's
    // reach.
    name: "a mating knight drop is legal",
    sfen: "4k4/2S3S2/4G4/9/9/9/9/9/4K4 b N",
    legalIncludes: ["N*4c"],
    checkingIncludes: ["N*4c"],
    successorStatus: { move: "N*4c", status: "checkmate" },
  },
  {
    // Lance drop mate: the lance on 5五 checks up the file.
    // The pawn on 4二 and the silvers cover 4一 and 6一, the
    // silver on 4三 covers 4二 and 5二, and the pawn on 6三,
    // defended by the knight on 7四, occupies 6二's cover:
    // the king capturing it would still stand in the knight's
    // attack through 6三's defence.
    name: "a mating lance drop is legal",
    sfen: "4k4/2S2PS2/3P1S3/9/9/9/2N6/9/4K4 b L",
    legalIncludes: ["L*5e"],
    checkingIncludes: ["L*5e"],
    successorStatus: { move: "L*5e", status: "checkmate" },
  },
];
