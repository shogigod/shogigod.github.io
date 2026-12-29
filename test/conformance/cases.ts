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
  readonly checkingIncludes?: readonly string[];
  // Status of the position one named legal move reaches.
  readonly successorStatus?: {
    readonly move: string;
    readonly status: "normal" | "check" | "checkmate";
  };
}

// One position the rules reject outright.
export interface IllegalPositionCase {
  readonly name: string;
  readonly sfen: string;
}

// One accepted kifu spelling and its canonical forms.
export interface KifuCase {
  readonly name: string;
  readonly input: string;
  readonly kifu: string;
  readonly kifuJapanese: string;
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
];

// Positions no legal game reaches.
export const illegalPositionCases: readonly IllegalPositionCase[] = [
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
];

// Accepted spellings and the canonical forms they redirect to.
export const kifuCases: readonly KifuCase[] = [
  {
    name: "canonical hyphenated form is a fixed point",
    input: "P-76 P-34",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    name: "hyphenless form gains the hyphen",
    input: "P76 P34",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    name: "piece-square form becomes piece-destination digits",
    input: "P7f P3d",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    name: "USI form becomes piece-destination digits",
    input: "7g7f 3c3d",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    name: "Japanese form with fullwidth digits and triangle markers",
    input: "▲７六歩△３四歩",
    kifu: "P-76 P-34",
    kifuJapanese: "☗7六歩☖3四歩",
  },
  {
    // A promoted piece moving on keeps its leading "+" in the
    // canonical form and its promoted name in Japanese.
    name: "promoted bishop keeps its mark",
    input: "P-76 P-34 Bx22+ P-54 +B-33",
    kifu: "P-76 P-34 Bx22+ P-54 +B-33",
    kifuJapanese: "☗7六歩☖3四歩☗2二角成☖5四歩☗3三馬",
  },
];
