// Conformance position cases, part of the set in cases.ts.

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
  {
    // King captures an undefended checking lance: the lance
    // on 5二 attacks only 5一, so every neighbouring square
    // is legal.
    name: "king captures an undefended checking lance",
    sfen: "4k4/4L4/9/9/9/9/9/9/4K4 w -",
    status: "check",
    legalSet: ["5a4a", "5a6a", "5a4b", "5a5b", "5a6b"],
  },
  {
    // King captures an undefended checking bishop: the bishop
    // on 4二 attacks 5一, 3一, 5三 and 6四, none of the other
    // neighbouring squares.
    name: "king captures an undefended checking bishop",
    sfen: "4k4/5B3/9/9/9/9/9/9/4K4 w -",
    status: "check",
    legalSet: ["5a4a", "5a6a", "5a4b", "5a5b", "5a6b"],
  },
  {
    // King captures an undefended checking tokin: the tokin
    // on 5二 moves as gold and covers every other neighbouring
    // square, so capturing it is the only move.
    name: "king captures an undefended checking tokin",
    sfen: "4k4/4+P4/9/9/9/9/9/9/4K4 w -",
    status: "check",
    legalSet: ["5a5b"],
  },
  {
    // A knight in hand drops on every empty square except the
    // two dead ranks: 79 empty squares, 17 of them on the dead
    // ranks (the gote king occupies one), leaving 62 drops.
    // Only the drops on 4三 and 6三 check the king on 5一, a
    // knight's jump away. The king has its five steps, for 67
    // moves in all.
    name: "knight in hand drops everywhere except the dead ranks",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b N",
    status: "normal",
    legalMoveCount: 67,
    legalIncludes: ["N*4c", "N*6c", "N*9c"],
    legalExcludes: ["N*5a", "N*5b", "N*9b"],
    checkingSet: ["N*4c", "N*6c"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 2, promotions: 0, drops: 62 },
    handCounts: [1, 0],
  },
  {
    // A pawn in hand with a pawn already on the 7 file: drops
    // avoid the dead 1 rank (8 empty squares, the gote king on
    // the ninth) and the rest of the 7 file (7 empty squares
    // below the dead rank), so of 78 empty squares 63 take the
    // drop. Only 5二 checks, the pawn there attacking 5一. The
    // board pawn steps once and the king five times: 69 moves.
    name: "pawn in hand drops avoid nifu and the dead rank",
    sfen: "4k4/9/9/9/9/9/2P6/9/4K4 b P",
    status: "normal",
    legalMoveCount: 69,
    legalIncludes: ["P*5b", "P*6b", "7g7f"],
    legalExcludes: ["P*7b", "P*7c", "P*5a"],
    checkingSet: ["P*5b"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 1, promotions: 0, drops: 63 },
  },
  {
    // Uchifuzume with knight-covered escapes: P*5二 would mate,
    // the knights on 7三 and 3三 covering 6一 and 4一, the
    // golds on 6三 and 4三 covering 6二, 4二 and the capture
    // square 5二 itself. A mating pawn drop is illegal, so the
    // drop is absent while a quiet pawn drop stands.
    name: "uchifuzume: knight-covered escapes still bar the pawn drop",
    sfen: "4k4/9/2NG1GN2/9/9/9/9/9/4K4 b P",
    status: "normal",
    legalIncludes: ["P*5c"],
    legalExcludes: ["P*5b"],
    checkingIncludes: ["6c5b", "4c5b", "7c6a+", "3c4a+"],
  },
  {
    // The same net with a gold in hand: G*5二 mates legally,
    // the gold covering every neighbouring square and both
    // board golds defending the drop square.
    name: "a mating gold drop in the knight net is legal",
    sfen: "4k4/9/2NG1GN2/9/9/9/9/9/4K4 b G",
    status: "normal",
    legalIncludes: ["G*5b"],
    checkingIncludes: ["G*5b"],
    successorStatus: { move: "G*5b", status: "checkmate" },
  },
  {
    // Double check by the gold on 5八 and the silver on 4八,
    // with the gold on 4七 defending both checking pieces: the
    // king has no step, no capture and no interposition, and a
    // gold in hand cannot answer a double check. Mate.
    name: "double check by gold and silver is mate",
    sfen: "4k4/9/9/9/9/9/5g3/4gs3/4K4 b G",
    status: "checkmate",
    legalMoveCount: 0,
    legalSet: [],
    kingInCheck: [true, false],
  },
  {
    // A tokin shielding its king from a rook on the file may
    // only step forward along the file, staying between rook
    // and king; every gold step sideways or diagonally exposes
    // the king. The king keeps its four free steps.
    name: "pin: a shielding tokin may only step along the rook file",
    sfen: "8k/4r4/9/9/9/9/9/4+P4/4K4 b -",
    status: "normal",
    legalSet: ["5h5g", "5i4h", "5i6h", "5i4i", "5i6i"],
    promotedOnBoard: 1,
  },
  {
    // Camp boundary: the sente king on the 3 rank stands in
    // gote's camp, the gote king on the 6 rank has not entered
    // sente's camp (the 7 rank is its edge).
    name: "derived: king in camp at the boundary ranks",
    sfen: "9/9/4K4/9/9/4k4/9/9/9 b -",
    status: "normal",
    kingInCamp: [true, false],
    declarationPoints: [0, 0],
  },
  {
    // Rotation symmetry with promoted pieces: tokin on 5七
    // against tokin on 5三, kings on 5九 and 5一, hands empty.
    name: "derived: rotation symmetry with tokins",
    sfen: "4k4/9/4+p4/9/9/9/4+P4/9/4K4 b -",
    status: "normal",
    rotationSymmetric: true,
    promotedOnBoard: 2,
  },
  {
    // Eighteen pawns in gote's hand, the whole set: drops on
    // every empty square except the dead 9 rank, 79 - 8 = 71,
    // only 5八 checking the king on 5九. The gote king steps
    // five times, for 76 moves.
    name: "eighteen gote pawns in hand drop outside the dead rank",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 w 18p",
    canonical: "4k4/9/9/9/9/9/9/9/4K4 w 18p",
    status: "normal",
    legalMoveCount: 76,
    hands: "18p",
    handCounts: [0, 18],
    checkingSet: ["P*5h"],
    capturingSet: [],
    moveKinds: { captures: 0, checks: 1, promotions: 0, drops: 71 },
  },
  {
    // A silver capturing a tokin in the zone may promote or
    // decline; either way the tokin enters the hand as a pawn.
    name: "silver captures a tokin, promotion optional",
    sfen: "8k/9/5+p3/4S4/9/9/9/9/4K4 b -",
    status: "normal",
    legalIncludes: ["5d4c", "5d4c+"],
    capturingSet: ["5d4c", "5d4c+"],
    successorCanonical: {
      move: "5d4c+",
      canonical: "8k/9/5+S3/9/9/9/9/9/4K4 w P",
    },
  },
  {
    // Discovered check from a dragon: the gold on 5四 shields
    // the 5 file, so every gold move off the file checks, the
    // step forward to 5三 still shields and does not, and no
    // dragon move checks the king on 5一.
    name: "discovered check: leaving the dragon file gives check",
    sfen: "4k4/9/9/4G4/4+R4/9/9/9/4K4 b -",
    status: "normal",
    checkingSet: ["5d4d", "5d6d", "5d4c", "5d6c"],
    capturingSet: [],
    promotedOnBoard: 1,
  },
  {
    // Discovered check from a horse: the silver on 6四 shields
    // the diagonal to 9一. Silver moves off the diagonal check;
    // the step to 7三 stays on it. No horse move checks.
    name: "discovered check: leaving the horse diagonal gives check",
    sfen: "k8/9/9/3S5/4+B4/9/9/9/4K4 b -",
    status: "normal",
    checkingSet: ["6d6c", "6d6c+", "6d5c", "6d5c+", "6d7e"],
    capturingSet: [],
    promotedOnBoard: 1,
  },
  {
    // A lone gold in the centre has exactly its six gold steps;
    // with the king's five, eleven moves and no check.
    name: "gold in the centre has six steps",
    sfen: "4k4/9/9/9/4G4/9/9/9/4K4 b -",
    status: "normal",
    legalSet: [
      "5e5d",
      "5e4d",
      "5e6d",
      "5e4e",
      "5e6e",
      "5e5f",
      "5i4h",
      "5i5h",
      "5i6h",
      "5i4i",
      "5i6i",
    ],
    checkingSet: [],
    capturingSet: [],
  },
  {
    // A lone gote silver in the centre steps toward the 9 rank
    // and diagonally back: five silver moves, five king moves.
    name: "gote silver in the centre has five steps",
    sfen: "4k4/9/9/9/4s4/9/9/9/4K4 w -",
    status: "normal",
    legalSet: ["5e5f", "5e4f", "5e6f", "5e4d", "5e6d", "5a4a", "5a6a", "5a4b", "5a5b", "5a6b"],
    checkingSet: [],
    capturingSet: [],
  },
  {
    // Fifteen tokins and three pawns in hand make the full
    // eighteen pawns, the legal boundary. P*5二 would mate:
    // the tokins on 7二 and 3二 cover 6一 and 4一, the rank-3
    // tokins cover 4二, 6二 and the capture square, so the
    // mating pawn drop is uchifuzume and absent.
    name: "fifteen tokins and three pawns in hand is the boundary",
    sfen: "4k4/+P+P+P3+P+P+P/+P+P+P+P+P+P+P+P+P/9/9/9/9/9/4K4 b 3P",
    status: "normal",
    legalExcludes: ["P*5b"],
    handCounts: [3, 0],
    promotedOnBoard: 15,
  },
];
