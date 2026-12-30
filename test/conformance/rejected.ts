// Conformance rejected cases, part of the set in cases.ts.

import type { RejectedInputCase } from "./types";

export const cases: readonly RejectedInputCase[] = [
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
  // The gote silver recapturing on 2二 stands outside its
  // promotion zone (ranks 七 to 九), so no spelling may
  // promote it there.
  { name: "kifu gote silver promotes outside the zone", input: "P-76 P-34 Bx22+ Sx22+" },
  { name: "USI gote silver promotes outside the zone", input: "7g7f 3c3d 8h2b+ 3a2b+" },
  {
    name: "Japanese kifu gote silver promotes outside the zone",
    input: "☗7六歩☖3四歩☗2二角成☖同銀成",
  },
  // A drop never promotes, and a promoted piece is never in
  // hand to drop.
  { name: "Japanese kifu bishop drop promotes", input: "☗7六歩☖3四歩☗2二角成☖同銀☗4五角成" },
  { name: "Japanese kifu tokin drop", input: "☗5五と打" },
  { name: "kifu promoted pawn drop", input: "+P*55" },
];
