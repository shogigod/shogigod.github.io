// Conformance illegal cases, part of the set in cases.ts.

import type { IllegalPositionCase } from "./types";

export const cases: readonly IllegalPositionCase[] = [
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
  // Board totals beyond the set, one kind at a time; in each
  // position the gote king stands outside every attack, so
  // the piece total alone makes it illegal.
  { name: "three bishops on the board exceed the set", sfen: "4k4/9/9/9/9/9/9/9/BB2K3B b -" },
  { name: "three rooks on the board exceed the set", sfen: "4k4/9/9/9/9/9/9/9/RR2K3R b -" },
  { name: "five silvers on the board exceed the set", sfen: "4k4/9/9/9/9/9/9/9/SSSSSK3 b -" },
  { name: "five golds on the board exceed the set", sfen: "4k4/9/9/9/9/9/9/9/GGGGGK3 b -" },
  { name: "five knights on the board exceed the set", sfen: "4k4/9/9/9/9/9/9/9/NNNNNK3 b -" },
  { name: "five lances on the board exceed the set", sfen: "4k4/9/9/9/9/9/9/9/LLLL1L2K b -" },
];
