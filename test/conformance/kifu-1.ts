// Conformance cases, part of the set in cases.ts.

import type { KifuCase } from "./types";

export const cases: readonly KifuCase[] = [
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
];
