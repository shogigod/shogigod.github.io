// Conformance position cases, part of the set in cases.ts.

import type { PositionCase } from "./types";

export const cases: readonly PositionCase[] = [
  {
    // Uchifuzume: P*5二 would mate (both golds defend 5二, the
    // knight on 5三 covers 4一 and 6一), so the pawn drop is
    // illegal even though pawn drops elsewhere stay legal.
    name: "uchifuzume: a mating pawn drop is illegal",
    sfen: "4k4/9/3GNG3/9/9/9/9/9/4K4 b P",
    status: "normal",
    legalIncludes: ["P*5e"],
    legalExcludes: ["P*5b"],
  },
  {
    // Without the knight the same pawn drop only gives check:
    // the king escapes to 4一 or 6一, so the drop is legal.
    name: "a checking pawn drop that is not mate is legal",
    sfen: "4k4/9/3G1G3/9/9/9/9/9/4K4 b P",
    legalIncludes: ["P*5b"],
    checkingIncludes: ["P*5b"],
    successorStatus: { move: "P*5b", status: "check" },
  },
  {
    // Uchifuzume binds pawns only: the mating gold drop is legal
    // and reaches checkmate.
    name: "a mating gold drop is legal",
    sfen: "4k4/9/3GNG3/9/9/9/9/9/4K4 b G",
    legalIncludes: ["G*5b"],
    checkingIncludes: ["G*5b"],
    successorStatus: { move: "G*5b", status: "checkmate" },
  },
  {
    // Nifu: no second unpromoted pawn on the 7 file.
    name: "nifu: a pawn drop on an occupied pawn file is illegal",
    sfen: "4k4/9/9/9/9/9/2P6/9/4K4 b P",
    legalIncludes: ["P*6e"],
    legalExcludes: ["P*7e", "P*7a"],
  },
  {
    // Dead-square drops: lance and pawn never on the last rank,
    // knight never on the last two ranks.
    name: "drops onto dead squares are illegal",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b L",
    legalIncludes: ["L*5b"],
    legalExcludes: ["L*5a"],
  },
  {
    name: "knight drops onto the last two ranks are illegal",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b N",
    legalIncludes: ["N*5c"],
    legalExcludes: ["N*5a", "N*5b"],
  },
  {
    // Forced promotion: pawn and lance reaching the last rank,
    // knight reaching either of the last two ranks.
    name: "forced promotion: pawn on the last rank",
    sfen: "4k4/2P6/9/9/9/9/9/9/4K4 b -",
    legalIncludes: ["7b7a+"],
    legalExcludes: ["7b7a"],
  },
  {
    name: "forced promotion: lance on the last rank",
    sfen: "4k4/2L6/9/9/9/9/9/9/4K4 b -",
    legalIncludes: ["7b7a+"],
    legalExcludes: ["7b7a"],
  },
  {
    name: "forced promotion: knight on the last two ranks",
    sfen: "4k4/9/2N6/9/9/9/9/9/4K4 b -",
    legalIncludes: ["7c6a+", "7c8a+"],
    legalExcludes: ["7c6a", "7c8a"],
  },
  {
    // Optional promotion: entering the promotion zone may decline.
    name: "optional promotion: pawn entering the zone may decline",
    sfen: "4k4/9/9/2P6/9/9/9/9/4K4 b -",
    legalIncludes: ["7d7c", "7d7c+"],
  },
  {
    // Checkmate: the gold on 5二 is defended by the gold on 5三
    // and covers every neighbouring square of the king on 5一.
    name: "checkmate: defended gold in front of the king",
    sfen: "4k4/4G4/4G4/9/9/9/9/9/4K4 w -",
    status: "checkmate",
    legalMoveCount: 0,
  },
  {
    // The same gold undefended: capturing it is the only move.
    name: "check: capturing the checking gold is the only move",
    sfen: "4k4/4G4/9/9/9/9/9/9/4K4 w -",
    status: "check",
    legalMoveCount: 1,
    legalIncludes: ["5a5b"],
  },
  {
    // Canonical hands: RBGSNLP order, sente before gote, however
    // the input hand field is scrambled.
    name: "canonical SFEN orders hands RBGSNLP, sente first",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b plnsgbrPLNSGBR",
    canonical: "4k4/9/9/9/9/9/9/9/4K4 b RBGSNLPrbgsnlp",
  },
  {
    // Hand counts of ten or more keep both digits.
    name: "canonical SFEN keeps two-digit hand counts",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 10P",
    canonical: "4k4/9/9/9/9/9/9/9/4K4 b 10P",
  },
  {
    // Pin: the gold on 5八 shields the king from the rook on the
    // 5 file, so it may only stay on that file; every sideways or
    // diagonal step exposes the king. The king has its four moves
    // off the occupied 5八.
    name: "pin: a shielding gold may only move along the rook file",
    sfen: "4r3k/9/9/9/9/9/9/4G4/4K4 b -",
    status: "normal",
    legalSet: ["5i4h", "5i4i", "5i6h", "5i6i", "5h5g"],
  },
  {
    // The rook on 9八 covers the whole 8 rank, so the king may
    // only step sideways on the 9 rank.
    name: "king may not step onto a rook-covered rank",
    sfen: "8k/9/9/9/9/9/9/r8/4K4 b -",
    status: "normal",
    legalSet: ["5i4i", "5i6i"],
  },
  {
    // Check from the rook on the 5 file: the gold on 6八 blocks
    // on 5八 or 5七, and the king steps off the file. Nothing
    // else answers the check.
    name: "check is answered by interposition or a king step only",
    sfen: "4r3k/9/9/9/9/9/9/3G5/4K4 b -",
    status: "check",
    legalSet: ["5i4h", "5i4i", "5i6i", "6h5g", "6h5h"],
  },
  {
    // The same check with a gold in hand: drops answer it only
    // on the 5 file between rook and king.
    name: "check is answered by a blocking drop only on the line",
    sfen: "4r3k/9/9/9/9/9/9/9/4K4 b G",
    status: "check",
    legalIncludes: ["G*5b", "G*5h"],
    legalExcludes: ["G*4g", "G*4h", "G*6h", "G*5a"],
  },
  {
    // Discovered check: every gold move that leaves the 5 file
    // uncovers the rook behind it; stepping straight back along
    // the file (5三 to 5四) keeps the line closed and is no check.
    name: "discovered check: leaving the rook file gives check",
    sfen: "4k4/9/4G4/9/9/9/9/9/4RK3 b -",
    checkingSet: ["5c4b", "5c4c", "5c5b", "5c6b", "5c6c"],
    legalIncludes: ["5c5d"],
  },
  {
    // Horse: bishop diagonals plus one orthogonal step, from 5五.
    // The diagonal steps 4四/6四/4六/6六 are the bishop's own; the
    // added steps are 5四/5六/4五/6五.
    name: "horse moves as bishop plus an orthogonal step",
    sfen: "4k4/9/9/9/4+B4/9/9/9/4K4 b -",
    legalIncludes: ["5e5d", "5e5f", "5e4e", "5e6e", "5e1a", "5e9i"],
    legalExcludes: ["5e5a", "5e1e", "5e4c", "5e6g"],
  },
  {
    // Dragon: rook lines plus one diagonal step, from 5五; the
    // sente king on 5九 stops the file.
    name: "dragon moves as rook plus a diagonal step",
    sfen: "8k/9/9/9/4+R4/9/9/9/4K4 b -",
    attackedSquares: [24, 3],
    legalIncludes: ["5e5a", "5e1e", "5e4d", "5e6f"],
    legalExcludes: ["5e5i", "5e3c", "5e7g"],
  },
  {
    // Tokin moves exactly as gold: six steps from 5五, never the
    // two backward diagonals.
    name: "tokin moves exactly as gold",
    sfen: "8k/9/9/9/4+P4/9/9/9/4K4 b -",
    attackedSquares: [11, 3],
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
  },
  {
    // Silver: the five diagonal/forward steps from 5五, never
    // sideways or straight back.
    name: "silver steps diagonally and straight forward only",
    sfen: "8k/9/9/9/4S4/9/9/9/4K4 b -",
    attackedSquares: [10, 3],
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i", "5e4d", "5e4f", "5e5d", "5e6d", "5e6f"],
  },
  {
    // Knight jumps two forward and one sideways, over anything;
    // landing on the 3 rank it may promote or not.
    name: "knight jumps forward-sideways and may promote on the 3 rank",
    sfen: "8k/9/9/9/4N4/9/9/9/4K4 b -",
    attackedSquares: [7, 3],
    legalSet: ["5i4h", "5i4i", "5i5h", "5i6h", "5i6i", "5e4c", "5e4c+", "5e6c", "5e6c+"],
  },
  {
    // Lance slides straight forward only; promotion is optional
    // inside the zone and forced on the last rank.
    name: "lance slides forward, promotion forced only on the last rank",
    sfen: "8k/9/9/9/4L4/9/9/9/4K4 b -",
    attackedSquares: [9, 3],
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
  },
  {
    // An own pawn on 6四 blocks the bishop: neither the pawn's
    // square nor anything beyond it on that diagonal is reachable.
    name: "own piece blocks a sliding bishop",
    sfen: "4k4/9/9/3P5/4B4/9/9/9/4K4 b -",
    legalIncludes: ["5e4d", "5e3c", "5e3c+", "5e6f", "5e9i"],
    legalExcludes: ["5e6d", "5e7c", "5e8b", "5e9a"],
  },
  {
    // An enemy pawn on 6四 may be captured, but the bishop stops
    // there; squares beyond stay unreachable.
    name: "capture stops a sliding bishop",
    sfen: "4k4/9/9/3p5/4B4/9/9/9/4K4 b -",
    legalIncludes: ["5e6d"],
    legalExcludes: ["5e7c", "5e8b", "5e9a"],
    capturingSet: ["5e6d"],
  },
  {
    // Gote moves toward the 9 rank: a gote pawn on 5八 reaching
    // 5九 must promote, exactly as sente on the 1 rank.
    name: "forced promotion: gote pawn on the last rank",
    sfen: "4k4/9/9/9/9/9/9/4p4/8K w -",
    legalIncludes: ["5h5i+"],
    legalExcludes: ["5h5i"],
  },
  {
    // A gote pawn entering its promotion zone (the 7 rank) may
    // promote or decline.
    name: "optional promotion: gote pawn entering the zone may decline",
    sfen: "4k4/9/9/9/9/4p4/9/9/4K4 w -",
    legalIncludes: ["5f5g", "5f5g+"],
  },
  {
    // Nifu and dead squares bind gote drops too: no pawn on the
    // 7 file beside the board pawn, none on the 9 rank.
    name: "nifu and dead-square drops bind gote",
    sfen: "4k4/9/9/9/9/9/2p6/9/4K4 w p",
    legalIncludes: ["P*6e"],
    legalExcludes: ["P*7e", "P*5i", "P*7i"],
  },
  {
    // Nifu counts unpromoted pawns only: a tokin and a pawn share
    // the 7 file legally.
    name: "tokin and pawn may share a file",
    sfen: "4k4/9/9/9/9/9/2P6/9/2+P1K4 b -",
    legalIncludes: ["7g7f"],
  },
  {
    // Kings alone: each king attacks the five squares it can
    // reach from the middle of its back rank, nothing else is on
    // the board, and rotation swaps the kings exactly.
    name: "derived: kings alone",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b -",
    status: "normal",
    legalMoveCount: 5,
    material: [0, 0],
    declarationPoints: [0, 0],
    attackedSquares: [5, 5],
    handCounts: [0, 0],
    hands: "-",
    pieceCounts: {
      P: [0, 0],
      L: [0, 0],
      N: [0, 0],
      S: [0, 0],
      G: [0, 0],
      B: [0, 0],
      R: [0, 0],
      K: [1, 1],
    },
    kingInCamp: [false, false],
    kingInCheck: [false, false],
    rotationSymmetric: true,
    promotedOnBoard: 0,
    capturingSet: [],
    checkingSet: [],
    moveKinds: { captures: 0, checks: 0, promotions: 0, drops: 0 },
  },
  {
    // Horse 12 + gold in hand 6 + pawn in hand 1 = 19 against a
    // rook 10 + pawn 1 in hand = 11. The horse attacks its sixteen
    // diagonal squares plus four orthogonal steps; the king adds
    // five disjoint squares. Declaration counts only the hands
    // (rook 5, the rest 1) because no board piece is in a camp.
    // Drops: gold on any of 78 empty squares, pawn on 70 (the
    // last rank is dead). Checks: the horse reaching 3三 or 7三
    // on the king's diagonals, five gold drops around 5一, and
    // the pawn drop on 5二.
    name: "derived: horse and hands",
    sfen: "4k4/9/9/9/4+B4/9/9/9/4K4 b GPrp",
    status: "normal",
    material: [19, 11],
    declarationPoints: [2, 6],
    attackedSquares: [25, 5],
    handCounts: [2, 2],
    hands: "GPrp",
    pieceCounts: {
      P: [1, 1],
      L: [0, 0],
      N: [0, 0],
      S: [0, 0],
      G: [1, 0],
      B: [1, 0],
      R: [0, 1],
      K: [1, 1],
    },
    kingInCamp: [false, false],
    kingInCheck: [false, false],
    rotationSymmetric: false,
    promotedOnBoard: 1,
    capturingSet: [],
    moveKinds: { captures: 0, checks: 8, promotions: 0, drops: 148 },
  },
  {
    // Entering king: the sente king stands in the gote camp and
    // the rook in hand is worth five declaration points; the king
    // itself scores nothing.
    name: "derived: entering king with a rook in hand",
    sfen: "4K4/9/4k4/9/9/9/9/9/9 b R",
    material: [10, 0],
    declarationPoints: [5, 0],
    handCounts: [1, 0],
    kingInCamp: [true, false],
    rotationSymmetric: false,
  },
  {
    // Rotation swaps the hands too: one pawn each stays
    // symmetric, a lone sente pawn does not.
    name: "derived: rotation symmetry counts the hands",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b Pp",
    rotationSymmetric: true,
    handCounts: [1, 1],
  },
  {
    name: "derived: a lone hand pawn breaks rotation symmetry",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b P",
    rotationSymmetric: false,
    handCounts: [1, 0],
  },
  {
    // No legal move loses even without check: the pawns on 9七
    // and 8七 cover 9八 and 8八, the knight on 7七 covers 8九,
    // and none of them attacks the king on 9九 itself.
    name: "no legal move without check still loses",
    sfen: "4k4/9/9/9/9/9/ppn6/9/K8 b -",
    status: "checkmate",
    legalSet: [],
    checkingSet: [],
    capturingSet: [],
    kingInCheck: [false, false],
  },
  {
    // Double check from the rook on the 5 file and the bishop on
    // 2六: interposing or capturing answers only one line, so
    // the gold in hand is useless and only king steps remain.
    // The rook covers 5八, the bishop covers 4八.
    name: "double check is answered by a king step only",
    sfen: "k8/9/4r4/9/9/7b1/9/9/4K4 b G",
    status: "check",
    legalSet: ["5i4i", "5i6h", "5i6i"],
    kingInCheck: [true, false],
  },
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
