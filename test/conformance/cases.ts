// Conformance cases: expectations from the rules of shogi and the
// canonical permalink forms, kept as data apart from the runner.

// One legal position and the facts the rules fix about it.
export interface PositionCase {
  readonly name: string;
  readonly sfen: string;
  readonly canonical?: string;
  readonly status?: "normal" | "check" | "checkmate";
  readonly legalMoveCount?: number;
  readonly legalIncludes?: readonly string[];
  readonly legalExcludes?: readonly string[];
  // The whole legal move set, compared without order.
  readonly legalSet?: readonly string[];
  readonly checkingIncludes?: readonly string[];
  // The whole checking move set, compared without order.
  readonly checkingSet?: readonly string[];
  // The whole capturing move set, compared without order.
  readonly capturingSet?: readonly string[];
  // Derived facts fixed by the README definitions, sente first.
  readonly material?: readonly [number, number];
  readonly declarationPoints?: readonly [number, number];
  readonly attackedSquares?: readonly [number, number];
  readonly handCounts?: readonly [number, number];
  readonly kingInCamp?: readonly [boolean, boolean];
  readonly kingInCheck?: readonly [boolean, boolean];
  // Canonical hand field, "-" when both hands are empty.
  readonly hands?: string;
  // Board and hands combined per piece kind, sente first;
  // a promoted piece counts under its unpromoted kind.
  readonly pieceCounts?: Readonly<Record<string, readonly [number, number]>>;
  readonly rotationSymmetric?: boolean;
  readonly promotedOnBoard?: number;
  readonly moveKinds?: {
    readonly captures: number;
    readonly checks: number;
    readonly promotions: number;
    readonly drops: number;
  };
  // Status of the position one named legal move reaches.
  readonly successorStatus?: {
    readonly move: string;
    readonly status: "normal" | "check" | "checkmate";
  };
  // Canonical SFEN of the position one named legal move reaches.
  readonly successorCanonical?: {
    readonly move: string;
    readonly canonical: string;
  };
}

// One position the rules reject outright.
export interface IllegalPositionCase {
  readonly name: string;
  readonly sfen: string;
}

// One input no reading accepts.
export interface RejectedInputCase {
  readonly name: string;
  readonly input: string;
}

// One accepted kifu spelling and its canonical forms.
export interface KifuCase {
  readonly name: string;
  // How the input spelling is classified: compact piece-destination
  // form, USI, or Japanese notation.
  readonly inputKind: "kif" | "usi-kifu" | "japanese-kifu";
  readonly input: string;
  readonly kifu: string;
  readonly kifuJapanese: string;
  // Canonical SFEN of the reached position, where pinned.
  readonly canonical?: string;
}

// Legal-move generation at the edges of the rules.
export const positionCases: readonly PositionCase[] = [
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

// Positions no legal game reaches.
export const illegalPositionCases: readonly IllegalPositionCase[] = [
  {
    // Fifteen tokins plus four pawns in hand is nineteen
    // pawns, one beyond the set.
    name: "fifteen tokins and four pawns in hand exceed the set",
    sfen: "4k4/+P+P+P3+P+P+P/+P+P+P+P+P+P+P+P+P/9/9/9/9/9/4K4 b 4P",
  },
  {
    // The gold on 5二 checks the gote king, so sente cannot be
    // the side to move.
    name: "side not to move in check",
    sfen: "4k4/4G4/9/9/9/9/9/9/4K4 b -",
  },
  { name: "dead sente lance on the last rank", sfen: "2L1k4/9/9/9/9/9/9/9/4K4 b -" },
  { name: "dead sente knight on the second rank", sfen: "4k4/2N6/9/9/9/9/9/9/4K4 b -" },
  { name: "dead gote pawn on the last rank", sfen: "4k4/9/9/9/9/9/9/9/2p1K4 w -" },
  { name: "dead gote knight on the second rank", sfen: "4k4/9/9/9/9/9/9/2n6/4K4 w -" },
  { name: "promoted gold", sfen: "4k4/9/9/9/9/9/9/9/3+G1K3 b -" },
  { name: "promoted king", sfen: "4k4/9/9/9/9/9/9/9/4+K4 b -" },
  { name: "two sente kings", sfen: "4k4/9/9/9/9/9/9/9/3KK4 b -" },
  {
    // Three bishops exceed the two in the set, board and hands
    // combined.
    name: "piece total beyond the set",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 3B",
  },
  {
    // A promoted bishop still counts against the two bishops.
    name: "promoted piece counts against the set total",
    sfen: "4k4/9/9/9/9/9/9/9/3+B1K3 b 2B",
  },
  // Adjacent kings attack each other, so whichever side is to
  // move, the other king stands in check.
  { name: "adjacent kings, sente to move", sfen: "9/9/9/9/9/9/9/4k4/4K4 b -" },
  { name: "adjacent kings, gote to move", sfen: "9/9/9/9/9/9/9/4k4/4K4 w -" },
  { name: "missing sente king", sfen: "4k4/9/9/9/9/9/9/9/9 b -" },
  { name: "missing gote king", sfen: "9/9/9/9/9/9/9/9/4K4 b -" },
  { name: "two gote kings", sfen: "3kk4/9/9/9/9/9/9/9/4K4 b -" },
  { name: "dead gote lance on the last rank", sfen: "4k4/9/9/9/9/9/9/9/2l1K4 w -" },
  { name: "dead sente knight on the last rank", sfen: "2N1k4/9/9/9/9/9/9/9/4K4 b -" },
  { name: "nifu: two sente pawns on one file", sfen: "4k4/9/9/9/9/9/2P6/9/2P1K4 b -" },
  { name: "nifu: two gote pawns on one file", sfen: "4k4/9/9/9/9/9/2p6/9/2p1K4 w -" },
  { name: "five golds in hand exceed the set", sfen: "4k4/9/9/9/9/9/9/9/4K4 b 5G" },
  { name: "five lances in hand exceed the set", sfen: "4k4/9/9/9/9/9/9/9/4K4 b 5L" },
  {
    // Board rook plus two in hand is three rooks.
    name: "three rooks board and hands combined",
    sfen: "8k/9/9/9/4R4/9/9/9/4K4 b 2R",
  },
  { name: "dead sente pawn on the last rank", sfen: "4P3k/9/9/9/9/9/9/9/4K4 b -" },
  {
    // The knight on 4三 attacks 3一 and 5一, so the gote king
    // stands in check with sente to move.
    name: "side not to move in knight check",
    sfen: "4k4/9/5N3/9/9/9/9/9/4K4 b -",
  },
  {
    // Nineteen pawns exceed the eighteen in the set.
    name: "nineteen pawns in hand exceed the set",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 19P",
  },
  // Five silvers or five knights exceed the four of each in
  // the set, as five golds and five lances already show.
  { name: "five silvers in hand exceed the set", sfen: "4k4/9/9/9/9/9/9/9/4K4 b 5S" },
  { name: "five knights in hand exceed the set", sfen: "4k4/9/9/9/9/9/9/9/4K4 b 5N" },
  // Piece totals count both hands together: three golds and
  // two more make five, two rooks and one more make three,
  // and ten pawns and nine more make nineteen.
  {
    name: "five golds split between the hands exceed the set",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 3G2g",
  },
  {
    name: "three rooks split between the hands exceed the set",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 2Rr",
  },
  {
    name: "nineteen pawns split between the hands exceed the set",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 10P9p",
  },
  // A gote knight on the 9 rank is dead, and promoted gote
  // gold and king are as impossible as their sente forms.
  { name: "dead gote knight on the last rank", sfen: "4k4/9/9/9/9/9/9/9/2n1K4 w -" },
  { name: "promoted gote gold", sfen: "3+g1k3/9/9/9/9/9/9/9/4K4 w -" },
  { name: "promoted gote king", sfen: "4+k4/9/9/9/9/9/9/9/4K4 w -" },
  // The side not to move may not stand in check from any
  // checking piece: rook, bishop, lance, silver or pawn here,
  // gold and knight in the cases above.
  { name: "side not to move in rook check", sfen: "4k4/4R4/9/9/9/9/9/9/4K4 b -" },
  { name: "side not to move in bishop check", sfen: "4k4/5B3/9/9/9/9/9/9/4K4 b -" },
  { name: "side not to move in lance check", sfen: "4k4/9/4L4/9/9/9/9/9/4K4 b -" },
  { name: "side not to move in silver check", sfen: "4k4/5S3/9/9/9/9/9/9/4K4 b -" },
  { name: "side not to move in pawn check", sfen: "4k4/4P4/9/9/9/9/9/9/4K4 b -" },
  // Promoted pieces check the same way: the horse on 5二 and
  // the tokin on 5二 step straight forward onto 5一, and the
  // dragon on 4二 steps diagonally onto 5一.
  { name: "side not to move in horse check", sfen: "4k4/4+B4/9/9/9/9/9/9/4K4 b -" },
  { name: "side not to move in dragon check", sfen: "4k4/5+R3/9/9/9/9/9/9/4K4 b -" },
  { name: "side not to move in tokin check", sfen: "4k4/4+P4/9/9/9/9/9/9/4K4 b -" },
  // The mirror image: a gote gold on 5八 checks the sente
  // king on 5九, so gote cannot be the side to move.
  { name: "side not to move in gote gold check", sfen: "8k/9/9/9/9/9/9/4g4/4K4 w -" },
  // The same for every other gote checking piece: the knight
  // on 4七 attacks 5九, the rook and lance on the 5 file, the
  // bishop on the 2六 diagonal, and the silver, pawn and tokin
  // on 5八 and the horse and dragon on 4八 all reach 5九, so
  // gote cannot be the side to move in any of them.
  { name: "side not to move in gote knight check", sfen: "8k/9/9/9/9/9/5n3/9/4K4 w -" },
  { name: "side not to move in gote rook check", sfen: "8k/9/9/9/9/9/9/4r4/4K4 w -" },
  { name: "side not to move in gote bishop check", sfen: "k8/9/9/9/9/7b1/9/9/4K4 w -" },
  { name: "side not to move in gote lance check", sfen: "8k/9/9/9/4l4/9/9/9/4K4 w -" },
  { name: "side not to move in gote silver check", sfen: "8k/9/9/9/9/9/9/4s4/4K4 w -" },
  { name: "side not to move in gote pawn check", sfen: "8k/9/9/9/9/9/9/4p4/4K4 w -" },
  { name: "side not to move in gote horse check", sfen: "8k/9/9/9/9/9/9/5+b3/4K4 w -" },
  { name: "side not to move in gote dragon check", sfen: "8k/9/9/9/9/9/9/5+r3/4K4 w -" },
  { name: "side not to move in gote tokin check", sfen: "8k/9/9/9/9/9/9/4+p4/4K4 w -" },
  // Three bishops split between the hands exceed the set, as
  // three rooks split between the hands already show.
  {
    name: "three bishops split between the hands exceed the set",
    sfen: "4k4/9/9/9/9/9/9/9/4K4 b 2Bb",
  },
];

// Inputs no reading accepts: malformed SFEN and illegal kifu.
export const rejectedInputCases: readonly RejectedInputCase[] = [
  { name: "empty input", input: "" },
  { name: "whitespace only", input: "   " },
  { name: "SFEN board without turn and hands", input: "4k4/9/9/9/9/9/9/9/4K4" },
  { name: "SFEN without hands field", input: "4k4/9/9/9/9/9/9/9/4K4 b" },
  { name: "SFEN turn is not b or w", input: "4k4/9/9/9/9/9/9/9/4K4 x -" },
  { name: "SFEN turn is uppercase", input: "4k4/9/9/9/9/9/9/9/4K4 B -" },
  { name: "SFEN ply zero", input: "4k4/9/9/9/9/9/9/9/4K4 b - 0" },
  { name: "SFEN ply negative", input: "4k4/9/9/9/9/9/9/9/4K4 b - -1" },
  { name: "SFEN ply with leading zeros", input: "4k4/9/9/9/9/9/9/9/4K4 b - 001" },
  { name: "SFEN ply fractional", input: "4k4/9/9/9/9/9/9/9/4K4 b - 1.5" },
  { name: "SFEN extra field", input: "4k4/9/9/9/9/9/9/9/4K4 b - 1 extra" },
  { name: "SFEN eight ranks", input: "4k4/9/9/9/9/9/9/9 b -" },
  { name: "SFEN ten ranks", input: "4k4/9/9/9/9/9/9/9/9/4K4 b -" },
  { name: "SFEN rank of eight squares", input: "3k4/9/9/9/9/9/9/9/4K4 b -" },
  { name: "SFEN rank of ten squares", input: "5k4/9/9/9/9/9/9/9/4K4 b -" },
  { name: "promoted piece in hand", input: "4k4/9/9/9/9/9/9/9/4K4 b +P" },
  { name: "sente king in hand", input: "4k4/9/9/9/9/9/9/9/4K4 b K" },
  { name: "gote king in hand", input: "4k4/9/9/9/9/9/9/9/4K4 b k" },
  { name: "dash mixed into hands", input: "4k4/9/9/9/9/9/9/9/4K4 b -P" },
  // Kifu: sente moves first, drops need the piece in hand, and
  // promotion needs the promotion zone.
  { name: "kifu opens with a gote pawn move", input: "P-34" },
  { name: "kifu drops a piece not in hand", input: "B*45" },
  { name: "kifu promotes outside the zone", input: "P-76+" },
  { name: "USI drop with lowercase piece", input: "p*5e" },
  { name: "kifu repeats a spent move", input: "7g7f 7g7f" },
  { name: "kifu garbage token", input: "P-76 garbage" },
  // A drop never promotes, in any spelling.
  { name: "kifu drop with a promotion mark", input: "P-76 P-34 Bx22+ Sx22 B*45+" },
  { name: "USI pawn promotes outside the zone", input: "7g7f+" },
  { name: "SFEN board zero digit", input: "40k4/9/9/9/9/9/9/9/4K4 b -" },
  // A gold may not capture its own silver on 4九.
  { name: "kifu captures an own piece", input: "G-49" },
  // After the bishop exchange 2二 holds the silver that captured
  // there, so the bishop in hand cannot be dropped onto it.
  { name: "kifu drops onto an occupied square", input: "P-76 P-34 Bx22+ Sx22 B*22" },
  // The pawn exchange on the 2 file puts a pawn in sente's hand
  // while the 7 file still holds its unpromoted pawn: dropping
  // on 7五 is nifu.
  {
    name: "kifu pawn drop is nifu",
    input: "P-26 P-84 P-25 P-85 P-24 Px24 Rx24 P-86 P*75",
  },
  // 同銀 works after the bishop exchange; no gote pawn can move
  // to 2二, so 同歩 does not.
  { name: "Japanese kifu 同 with a piece that cannot reach", input: "7六歩3四歩2二角成同歩" },
  { name: "USI drop with a promotion mark", input: "P*5e+" },
  // 同 needs a previous destination to refer to.
  { name: "Japanese kifu opens with 同", input: "同歩" },
  // Hand counts are positive without leading zeros, as in the
  // ply field; a zero or padded count is no SFEN at all.
  { name: "SFEN hand count zero", input: "4k4/9/9/9/9/9/9/9/4K4 b 0P" },
  { name: "SFEN hand count with leading zero", input: "4k4/9/9/9/9/9/9/9/4K4 b 01P" },
  // The king is never dropped, in any spelling.
  { name: "USI king drop", input: "K*5e" },
  // A full origin is two digits; a one-digit origin is neither
  // the plain nor the disambiguated form.
  { name: "kifu with a one-digit origin", input: "P-766" },
  // Gote has no pawn that can move to 7六 on the second move.
  { name: "kifu repeats the opening move for gote", input: "P-76 P-76" },
  // "=" declines an available promotion; on 7六 no promotion was
  // available, so the mark itself is illegal.
  { name: "kifu declines a promotion that was never available", input: "P-76=" },
  // A move must change the position: the king may not stay.
  { name: "USI king stays in place", input: "5i5i" },
  // The king is never dropped, in compact or Japanese form
  // either (the USI form is covered above).
  { name: "compact kifu king drop", input: "K*58" },
  { name: "Japanese kifu king drop", input: "5八玉打" },
  // The rook on 2八 may not capture its own pawn on 2七.
  { name: "USI rook captures an own pawn", input: "2h2g" },
  // Pawns move straight forward only: no pawn reaches 6七
  // sideways from 7七, and 6七 already holds its own pawn.
  { name: "kifu pawn moves sideways", input: "P-67" },
  // 同 names the previous destination, but a drop onto the
  // silver that just captured there is still onto an occupied
  // square.
  {
    name: "Japanese kifu 同 drop onto the capturing piece",
    input: "7六歩3四歩2二角成同銀同角",
  },
  // Ambiguity is illegal in every spelling: both golds reach
  // 5八 from the initial position, so the bare compact and
  // Japanese forms name no definite move.
  { name: "compact kifu ambiguous gold without origin", input: "G58" },
  { name: "Japanese kifu ambiguous gold without disambiguation", input: "☗5八金" },
  // 打 is illegal where no board piece could move to the drop
  // square: after the bishop exchange no sente bishop stands
  // on the board at all.
  {
    name: "Japanese kifu redundant 打 on a bishop drop",
    input: "☗7六歩☖3四歩☗2二角成☖同銀☗4五角打",
  },
  // Gold and king never promote, even with the origin written
  // out; a drop never declines a promotion either.
  { name: "kifu gold promotes", input: "G69-58+" },
  { name: "kifu king promotes", input: "K-58+" },
  {
    name: "kifu drop declines a promotion",
    input: "P-76 P-34 Bx22+ Sx22 B*45=",
  },
  // Squares are files and ranks 1 to 9 in every spelling.
  { name: "kifu destination file zero", input: "P-06" },
  { name: "kifu destination rank zero", input: "P-70" },
  { name: "USI origin file zero", input: "0g7f" },
  { name: "USI destination rank beyond i", input: "7g7j" },
  { name: "Japanese kifu destination file zero", input: "0六歩" },
  // A USI move must start from a piece of the side to move:
  // 5五 is empty in the initial position.
  { name: "USI move from an empty square", input: "5e5d" },
  // After the 2-file pawn exchange sente holds a pawn and the
  // 2 file holds no sente pawn, so dropping on 2一 is illegal
  // only as a dead-square drop.
  {
    name: "kifu pawn drop on the last rank",
    input: "P-26 P-84 P-25 P-85 P-24 Px24 Rx24 P-86 P*21",
  },
  // Malformed SFEN board and hands fields: an unknown piece
  // letter, a promotion mark with no piece after it, and a
  // hand count with no piece letter.
  { name: "SFEN unknown piece letter", input: "4k4/9/9/9/4X4/9/9/9/4K4 b -" },
  { name: "SFEN promotion mark without a piece", input: "4k4/9/9/9/4+4/9/9/9/4K4 b -" },
  { name: "SFEN hand count without a piece", input: "4k4/9/9/9/9/9/9/9/4K4 b 2" },
  // A pawn steps one square: 7六 to 7四 in one move is no
  // pawn move, whatever the spelling.
  { name: "kifu pawn moves two squares", input: "P-76 P-34 P-74" },
  // Japanese input takes only natural disambiguation, never a
  // parenthesised origin.
  { name: "Japanese kifu parenthesised origin", input: "☗5八金(69)" },
  // A signed ply is not a ply count.
  { name: "SFEN ply with a plus sign", input: "4k4/9/9/9/9/9/9/9/4K4 b - +1" },
  // A leading "+" names a promoted piece: the pawn that opens
  // the game is unpromoted, and a gold is never promoted.
  { name: "kifu promoted mark on an unpromoted pawn", input: "+P-76" },
  { name: "kifu promoted mark on a gold", input: "+G69-58" },
  // "x" marks a capture: 7六 is empty, so the opening pawn
  // move captures nothing and may not carry the mark.
  { name: "kifu capture mark on a non-capture", input: "Px76" },
  // A full origin names the square the piece stands on: no
  // gold stands on 5八 or 1一 in the initial position.
  { name: "kifu origin is the destination", input: "G-5858" },
  { name: "kifu origin holds no such piece", input: "G-5811" },
  // Gold and king never promote in Japanese either.
  { name: "Japanese kifu gold promotes", input: "☗5八金左成" },
  { name: "Japanese kifu king promotes", input: "☗5八玉成" },
  // 打 names a drop: a pawn stepping from the board is no
  // drop, however the square is written.
  { name: "Japanese kifu 打 on a board pawn move", input: "☗7六歩打" },
  // 不成 declines an available promotion, but a pawn capturing
  // on the last rank promotes by force: the 1-file pawn walks
  // 1四-1三-1二 declining each time, and may not decline the
  // capture of the lance on 1一.
  {
    name: "Japanese kifu 不成 on a forced promotion",
    input:
      "☗1六歩☖1四歩☗1五歩☖同歩☗同香☖3四歩☗1四歩☖8四歩☗1三歩不成☖8五歩☗1二歩不成☖7四歩☗1一歩不成",
  },
  // USI ranks are lowercase letters a-i; an uppercase rank is
  // no USI move and no other spelling either.
  { name: "USI rank uppercase", input: "7G7F" },
  // A pawn drop needs a pawn in hand; the initial position
  // holds none.
  { name: "kifu drops a pawn not in hand", input: "P*76" },
  // Gote has no pawn that reaches 7五: the 7-file pawn stands
  // on 7三 and moves toward the 9 rank.
  { name: "kifu gote pawn reaches an unreachable square", input: "P-76 P-34 P-75 P-75" },
  { name: "Japanese kifu gote pawn captures backward", input: "☗7六歩☖7六歩" },
  // Declining an available promotion in Japanese must write
  // 不成; the bare capture on 2二 is illegal.
  { name: "Japanese kifu bare bishop capture declines promotion", input: "☗7六歩☖3四歩☗2二角" },
];

// Accepted spellings and the canonical forms they redirect to.
export const kifuCases: readonly KifuCase[] = [
  {
    name: "canonical hyphenated form is a fixed point",
    inputKind: "kif",
    input: "P-76 P-34",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    name: "hyphenless form gains the hyphen",
    inputKind: "kif",
    input: "P76 P34",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    name: "piece-square form becomes piece-destination digits",
    inputKind: "kif",
    input: "P7f P3d",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    name: "USI form becomes piece-destination digits",
    inputKind: "usi-kifu",
    input: "7g7f 3c3d",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    name: "Japanese form with fullwidth digits and triangle markers",
    inputKind: "japanese-kifu",
    input: "▲７六歩△３四歩",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    // A promoted piece moving on keeps its leading "+" in the
    // canonical form and its promoted name in Japanese.
    name: "promoted bishop keeps its mark",
    inputKind: "kif",
    input: "P-76 P-34 Bx22+ P-54 +B-33",
    kifu: "P-76 P-34 Bx22+ P-54 +B-33",
    kifuJapanese: "☗7六歩☖3四歩☗2二角成☖5四歩☗3三馬",
  },
  {
    // Transposition, first order: the same position as the next
    // case, reached by independent pawn moves in the other order.
    name: "transposition order one",
    inputKind: "kif",
    input: "P-76 P-34 P-26 P-84",
    kifu: "P-76 P-34 P-26 P-84",
    kifuJapanese: "☗7六歩☖3四歩☗2六歩☖8四歩",
    canonical: "lnsgkgsnl/1r5b1/p1pppp1pp/1p4p2/9/2P4P1/PP1PPPP1P/1B5R1/LNSGKGSNL b -",
  },
  {
    name: "transposition order two",
    inputKind: "kif",
    input: "P-26 P-84 P-76 P-34",
    kifu: "P-26 P-84 P-76 P-34",
    kifuJapanese: "☗2六歩☖8四歩☗7六歩☖3四歩",
    canonical: "lnsgkgsnl/1r5b1/p1pppp1pp/1p4p2/9/2P4P1/PP1PPPP1P/1B5R1/LNSGKGSNL b -",
  },
  {
    // One move only: gote to move at move number 2.
    name: "single canonical move",
    inputKind: "kif",
    input: "P-76",
    kifu: "P-76",
    kifuJapanese: "☗7六歩",
  },
  {
    // Both golds reach 5八 from the initial position, so the
    // canonical form writes the full origin and the Japanese
    // form the natural 左 mark.
    name: "ambiguous gold writes its full origin",
    inputKind: "usi-kifu",
    input: "6i5h",
    kifu: "G69-58",
    kifuJapanese: "☗5八金左",
  },
  {
    // Declining the bishop promotion is canonically "=" in the
    // hyphenated form and 不成 in Japanese, from either input.
    name: "declined bishop promotion from Japanese input",
    inputKind: "japanese-kifu",
    input: "☗7六歩☖3四歩☗2二角不成",
    kifu: "P-76 P-34 Bx22=",
    kifuJapanese: "☗7六歩☖3四歩☗2二角不成",
  },
  {
    // Concatenated USI needs no separators at all.
    name: "concatenated USI form",
    inputKind: "usi-kifu",
    input: "7g7f3c3d8h2b+3a2b",
    kifu: "P-76 P-34 Bx22+ Sx22",
    kifuJapanese: "☗7六歩☖3四歩☗2二角成☖同銀",
  },
  {
    // Slash-separated USI is kifu, not SFEN.
    name: "slash-separated USI form",
    inputKind: "usi-kifu",
    input: "7g7f/3c3d/8h2b+/3a2b",
    kifu: "P-76 P-34 Bx22+ Sx22",
    kifuJapanese: "☗7六歩☖3四歩☗2二角成☖同銀",
  },
  {
    // Underscore-separated USI likewise.
    name: "underscore-separated USI form",
    inputKind: "usi-kifu",
    input: "7g7f_3c3d_8h2b+_3a2b",
    kifu: "P-76 P-34 Bx22+ Sx22",
    kifuJapanese: "☗7六歩☖3四歩☗2二角成☖同銀",
  },
  {
    // Japanese without side markers, halfwidth file digits.
    name: "Japanese form without side markers",
    inputKind: "japanese-kifu",
    input: "7六歩3四歩2二角成同銀",
    kifu: "P-76 P-34 Bx22+ Sx22",
    kifuJapanese: "☗7六歩☖3四歩☗2二角成☖同銀",
  },
  {
    // The rook-pawn exchange on the 2 file, the rook promoting
    // on 2二, the gold stepping 4一-3二-4二 and the dragon
    // moving to the emptied 3二 (no capture, so no x). 龍 on
    // input is canonically 竜; captures on the previous square
    // are 同歩 and 同飛.
    name: "dragon move, 龍 input canonicalises to 竜",
    inputKind: "japanese-kifu",
    input: "☗7六歩☖3四歩☗2六歩☖8四歩☗2五歩☖8五歩☗2四歩☖同歩☗同飛☖3二金☗2二飛成☖4二金☗3二龍",
    kifu: "P-76 P-34 P-26 P-84 P-25 P-85 P-24 Px24 Rx24 G-32 Rx22+ G-42 +R-32",
    kifuJapanese: "☗7六歩☖3四歩☗2六歩☖8四歩☗2五歩☖8五歩☗2四歩☖同歩☗同飛☖3二金☗2二飛成☖4二金☗3二竜",
  },
  {
    // The king steps to 5八 between its golds; only the king
    // moves there as 玉, so no disambiguation appears.
    name: "king step from USI input",
    inputKind: "usi-kifu",
    input: "5i5h",
    kifu: "K-58",
    kifuJapanese: "☗5八玉",
    canonical: "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B2K2R1/LNSG1GSNL w -",
  },
  {
    // After the bishop exchange sente pushes the 2 pawn and
    // gote drops the captured bishop on 4五. No gote bishop
    // stands on the board, so the Japanese form carries no 打.
    name: "gote bishop drop after the exchange",
    inputKind: "kif",
    input: "P-76 P-34 Bx22+ Sx22 P-26 B*45",
    kifu: "P-76 P-34 Bx22+ Sx22 P-26 B*45",
    kifuJapanese: "☗7六歩☖3四歩☗2二角成☖同銀☗2六歩☖4五角",
  },
  {
    // Pawn exchange on the 9 file opens the lance's file; the
    // lance promotes on 9三 and then steps to 9二 as a gold.
    // 成香 on input is canonically 杏.
    name: "promoted lance move, 成香 input canonicalises to 杏",
    inputKind: "japanese-kifu",
    input: "☗9六歩☖9四歩☗9五歩☖同歩☗同香☖3四歩☗9四香☖8四歩☗9三香成☖7四歩☗9二成香",
    kifu: "P-96 P-94 P-95 Px95 Lx95 P-34 L-94 P-84 L-93+ P-74 +L-92",
    kifuJapanese: "☗9六歩☖9四歩☗9五歩☖同歩☗同香☖3四歩☗9四香☖8四歩☗9三香成☖7四歩☗9二杏",
  },
  {
    // The 8九 knight jumps 7七-6五 and captures the 5三 pawn
    // promoting; the promoted knight then steps to 5二 as a
    // gold. 成桂 on input is canonically 圭.
    name: "promoted knight move, 成桂 input canonicalises to 圭",
    inputKind: "japanese-kifu",
    input: "☗7六歩☖3四歩☗7七桂☖8四歩☗6五桂☖8五歩☗5三桂成☖4四歩☗5二成桂",
    kifu: "P-76 P-34 N-77 P-84 N-65 P-85 Nx53+ P-44 +N-52",
    kifuJapanese: "☗7六歩☖3四歩☗7七桂☖8四歩☗6五桂☖8五歩☗5三桂成☖4四歩☗5二圭",
  },
  {
    // The 7九 silver walks 7八-6七-5六-4五, captures the 3四
    // pawn outside the promotion zone, promotes on 3三, and
    // steps to 3二 as a gold. 成銀 on input is canonically 全.
    name: "promoted silver move, 成銀 input canonicalises to 全",
    inputKind: "japanese-kifu",
    input:
      "☗6六歩☖3四歩☗7八銀☖8四歩☗6七銀☖8五歩☗5六銀☖7四歩☗4五銀☖7五歩☗3四銀☖6四歩☗3三銀成☖6五歩☗3二成銀",
    kifu: "P-66 P-34 S-78 P-84 S-67 P-85 S-56 P-74 S-45 P-75 Sx34 P-64 S-33+ P-65 +S-32",
    kifuJapanese:
      "☗6六歩☖3四歩☗7八銀☖8四歩☗6七銀☖8五歩☗5六銀☖7四歩☗4五銀☖7五歩☗3四銀☖6四歩☗3三銀成☖6五歩☗3二全",
  },
  {
    // Fullwidth letters fold to halfwidth like fullwidth digits,
    // so the compact form accepts Ｐ-７６ as P-76.
    name: "fullwidth letters and digits fold to halfwidth",
    inputKind: "kif",
    input: "Ｐ-７６ Ｐ-３４",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    // The other gold reaches 5八 from 4九: full origin 49 in the
    // canonical form, the natural 右 mark in Japanese.
    name: "ambiguous gold from the right writes its full origin",
    inputKind: "usi-kifu",
    input: "4i5h",
    kifu: "G49-58",
    kifuJapanese: "☗5八金右",
  },
  {
    // 王 on input is canonically 玉 for the sente king as well.
    name: "王 input canonicalises to 玉",
    inputKind: "japanese-kifu",
    input: "☗5八王",
    kifu: "K-58",
    kifuJapanese: "☗5八玉",
  },
  {
    // Declining promotion: the "=" may be omitted on input and
    // is restored in the canonical form.
    name: "declined bishop promotion without the = mark",
    inputKind: "kif",
    input: "P-76 P-34 Bx22",
    kifu: "P-76 P-34 Bx22=",
    kifuJapanese: "☗7六歩☖3四歩☗2二角不成",
  },
  {
    // The 3三 pawn steps to 3四, the knight jumps 2一-3三, and
    // the bishop captures on the same square promoting: 同角成.
    name: "同 capture with promotion",
    inputKind: "japanese-kifu",
    input: "☗7六歩☖3四歩☗2六歩☖3三桂☗同角成",
    kifu: "P-76 P-34 P-26 N-33 Bx33+",
    kifuJapanese: "☗7六歩☖3四歩☗2六歩☖3三桂☗同角成",
  },
  {
    // The silver walks 7九-6八-7七-8六-7五-8四, captures the
    // 7三 pawn promoting, then captures the rook on 8二. Sente
    // holds that rook while the board rook on 2八 could also
    // move to 3八, so the drop carries 打 in Japanese and "*"
    // in the canonical form; the bare 3八飛 would be the board
    // rook's move.
    name: "rook drop carries 打 where the board rook can move there",
    inputKind: "japanese-kifu",
    input:
      "☗7六歩☖3四歩☗6八銀☖4四歩☗7七銀☖5四歩☗8六銀☖6四歩☗7五銀☖9四歩☗8四銀☖1四歩☗7三銀成☖2四歩☗8二全☖1五歩☗3八飛打",
    kifu: "P-76 P-34 S-68 P-44 S-77 P-54 S-86 P-64 S-75 P-94 S-84 P-14 Sx73+ P-24 +Sx82 P-15 R*38",
    kifuJapanese:
      "☗7六歩☖3四歩☗6八銀☖4四歩☗7七銀☖5四歩☗8六銀☖6四歩☗7五銀☖9四歩☗8四銀☖1四歩☗7三銀成☖2四歩☗8二全☖1五歩☗3八飛打",
  },
  {
    // The dragon of the earlier case captures the 3四 pawn up the
    // file: a promoted piece capturing keeps the leading "+" and
    // takes the "x".
    name: "dragon captures with + and x",
    inputKind: "kif",
    input: "P-76 P-34 P-26 P-84 P-25 P-85 P-24 Px24 Rx24 G-32 Rx22+ G-42 +R-32 P-74 +Rx34",
    kifu: "P-76 P-34 P-26 P-84 P-25 P-85 P-24 Px24 Rx24 G-32 Rx22+ G-42 +R-32 P-74 +Rx34",
    kifuJapanese:
      "☗7六歩☖3四歩☗2六歩☖8四歩☗2五歩☖8五歩☗2四歩☖同歩☗同飛☖3二金☗2二飛成☖4二金☗3二竜☖7四歩☗3四竜",
  },
  {
    // Gote pushes the 5 pawn instead of recapturing, and the
    // horse on 2二 captures the silver on 3一: a promoted
    // piece capturing is +Bx in the canonical form and 馬 in
    // Japanese.
    name: "horse captures a silver with + and x",
    inputKind: "kif",
    input: "P-76 P-34 Bx22+ P-54 +Bx31",
    kifu: "P-76 P-34 Bx22+ P-54 +Bx31",
    kifuJapanese: "☗7六歩☖3四歩☗2二角成☖5四歩☗3一馬",
  },
  {
    // The 1-file pawn exchange puts a pawn in sente's hand; the
    // drop on 1四 carries no 打 because no board pawn could move
    // there. The pawn promotes on 1三 and then steps sideways
    // as a tokin, capturing the 2三 pawn: +Px in the canonical
    // form, と in Japanese.
    name: "tokin captures sideways after a pawn drop and promotion",
    inputKind: "kif",
    input: "P-16 P-14 P-15 Px15 Lx15 P-34 P*14 P-84 P-13+ P-85 +Px23",
    kifu: "P-16 P-14 P-15 Px15 Lx15 P-34 P*14 P-84 P-13+ P-85 +Px23",
    kifuJapanese: "☗1六歩☖1四歩☗1五歩☖同歩☗同香☖3四歩☗1四歩☖8四歩☗1三歩成☖8五歩☗2三と",
  },
  {
    // The horse captures the 3一 silver, so sente holds a
    // silver while the board silver on 3九 could also move to
    // 3八: the drop there carries 打 in Japanese.
    name: "silver drop carries 打 where the board silver can move there",
    inputKind: "japanese-kifu",
    input: "☗7六歩☖3四歩☗2二角成☖5四歩☗3一馬☖4四歩☗3八銀打",
    kifu: "P-76 P-34 Bx22+ P-54 +Bx31 P-44 S*38",
    kifuJapanese: "☗7六歩☖3四歩☗2二角成☖5四歩☗3一馬☖4四歩☗3八銀打",
  },
  {
    // The 5六 pawn push empties 5七, and both silvers reach it
    // after walking to 6八 and 4八, so the canonical form
    // writes the full origin and the Japanese form the natural
    // 左 or 右 mark, as with the golds reaching 5八 initially.
    name: "ambiguous silver from the left writes its full origin",
    inputKind: "usi-kifu",
    input: "5g5f 3c3d 7i6h 4c4d 3i4h 5c5d 6h5g",
    kifu: "P-56 P-34 S-68 P-44 S-48 P-54 S68-57",
    kifuJapanese: "☗5六歩☖3四歩☗6八銀☖4四歩☗4八銀☖5四歩☗5七銀左",
  },
  {
    name: "ambiguous silver from the right writes its full origin",
    inputKind: "usi-kifu",
    input: "5g5f 3c3d 7i6h 4c4d 3i4h 5c5d 4h5g",
    kifu: "P-56 P-34 S-68 P-44 S-48 P-54 S48-57",
    kifuJapanese: "☗5六歩☖3四歩☗6八銀☖4四歩☗4八銀☖5四歩☗5七銀右",
  },
  {
    // Both gote golds reach 5二 from the initial position.
    // Left and right are from the mover's side: the gold from
    // 4一 is gote's left gold, the gold from 6一 the right,
    // the rotation of the sente golds reaching 5八.
    name: "ambiguous gote gold from the left writes its full origin",
    inputKind: "usi-kifu",
    input: "5i5h 4a5b",
    kifu: "K-58 G41-52",
    kifuJapanese: "☗5八玉☖5二金左",
  },
  {
    name: "ambiguous gote gold from the right writes its full origin",
    inputKind: "usi-kifu",
    input: "5i5h 6a5b",
    kifu: "K-58 G61-52",
    kifuJapanese: "☗5八玉☖5二金右",
  },
  {
    // Both knights jump to 5三, capturing the pawn there: the
    // knight from 6五 is the left knight, so the canonical
    // form writes its full origin after the destination and
    // the Japanese form the 左 mark, with 不成 for the declined
    // promotion on the 3 rank.
    name: "ambiguous knight capture writes its full origin",
    inputKind: "kif",
    input: "P-76 P-34 P-36 P-84 N-77 P-85 N-65 P-44 N-37 P-64 N-45 P-74 N65x53=",
    kifu: "P-76 P-34 P-36 P-84 N-77 P-85 N-65 P-44 N-37 P-64 N-45 P-74 N65x53=",
    kifuJapanese:
      "☗7六歩☖3四歩☗3六歩☖8四歩☗7七桂☖8五歩☗6五桂☖4四歩☗3七桂☖6四歩☗4五桂☖7四歩☗5三桂左不成",
  },
  {
    // The bishop exchange and the pawn capture of the dropped
    // bishop put both bishops in sente's hand. The first drop
    // on 5五 carries no 打, no board bishop standing; the
    // second drop on 4四 carries 打, because the board bishop
    // on 5五 could also move there.
    name: "second bishop drop carries 打 where the board bishop can move there",
    inputKind: "japanese-kifu",
    input: "☗7六歩☖3四歩☗2二角成☖同銀☗2六歩☖4五角☗4六歩☖8四歩☗4五歩☖8五歩☗5五角☖9四歩☗4四角打",
    kifu: "P-76 P-34 Bx22+ Sx22 P-26 B*45 P-46 P-84 Px45 P-85 B*55 P-94 B*44",
    kifuJapanese:
      "☗7六歩☖3四歩☗2二角成☖同銀☗2六歩☖4五角☗4六歩☖8四歩☗4五歩☖8五歩☗5五角☖9四歩☗4四角打",
  },
  {
    // The 7-file pawn walks up and captures the pawn on 7三,
    // promoting in the zone; USI input spells the same line.
    name: "pawn capture promotion from USI input",
    inputKind: "usi-kifu",
    input: "7g7f 3c3d 7f7e 8c8d 7e7d 8d8e 7d7c+",
    kifu: "P-76 P-34 P-75 P-84 P-74 P-85 Px73+",
    kifuJapanese: "☗7六歩☖3四歩☗7五歩☖8四歩☗7四歩☖8五歩☗7三歩成",
  },
  {
    // The same capture declining promotion: Japanese input
    // must write 不成, and the canonical form carries "=".
    name: "pawn capture declining promotion from Japanese input",
    inputKind: "japanese-kifu",
    input: "☗7六歩☖3四歩☗7五歩☖8四歩☗7四歩☖8五歩☗7三歩不成",
    kifu: "P-76 P-34 P-75 P-84 P-74 P-85 Px73=",
    kifuJapanese: "☗7六歩☖3四歩☗7五歩☖8四歩☗7四歩☖8五歩☗7三歩不成",
  },
  {
    // The knight climbs 7七-6五 and captures the pawn on 7三
    // with promotion; no other knight reaches any of its
    // squares, so no disambiguation mark appears.
    name: "knight capture promotion from USI input",
    inputKind: "usi-kifu",
    input: "7g7f 3c3d 8i7g 8c8d 7g6e 8d8e 6e7c+",
    kifu: "P-76 P-34 N-77 P-84 N-65 P-85 Nx73+",
    kifuJapanese: "☗7六歩☖3四歩☗7七桂☖8四歩☗6五桂☖8五歩☗7三桂成",
  },
];
