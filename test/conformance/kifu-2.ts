// Conformance cases, part of the set in cases.ts.

import type { KifuCase } from "./types";

export const cases: readonly KifuCase[] = [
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
  {
    // The gote pawn marches down the 3 file, captures the
    // silver on 3九 with forced promotion, and the tokin
    // then captures the knight sideways on 2九.
    name: "gote pawn promotes on the last rank and the tokin captures sideways",
    inputKind: "kif",
    input: "P-76 P-34 P-26 P-35 P-25 P-36 P-24 P-37 P-23 P-38 P-16 Px39+ P-15 +Px29",
    kifu: "P-76 P-34 P-26 P-35 P-25 P-36 P-24 Px37= Px23= P-38= P-16 Px39+ P-15 +Px29",
    kifuJapanese:
      "☗7六歩☖3四歩☗2六歩☖3五歩☗2五歩☖3六歩☗2四歩☖3七歩不成☗2三歩不成☖3八歩不成☗1六歩☖3九歩成☗1五歩☖2九と",
  },
  {
    // The gote bishop captures its counterpart on 8八 with
    // promotion, and the horse then takes the gold that
    // stepped to 7八 with its orthogonal step.
    name: "gote bishop promotes on capture and the horse captures orthogonally",
    inputKind: "kif",
    input: "P-76 P-34 P-26 Bx88+ G-78 +Bx78",
    kifu: "P-76 P-34 P-26 Bx88+ G-78 +Bx78",
    kifuJapanese: "☗7六歩☖3四歩☗2六歩☖8八角成☗7八金☖同馬",
  },
  {
    // The gote pawn marches down the 5 file to 5八, checking
    // the king, and the king captures it undefended.
    name: "king captures the checking pawn in front of it",
    inputKind: "kif",
    input: "P-76 P-54 P-75 P-55 P-74 P-56 Px73 P-57 P-72 P-58 Kx58",
    kifu: "P-76 P-54 P-75 P-55 P-74 P-56 Px73= Px57= P-72= P-58= Kx58",
    kifuJapanese:
      "☗7六歩☖5四歩☗7五歩☖5五歩☗7四歩☖5六歩☗7三歩不成☖5七歩不成☗7二歩不成☖5八歩不成☗同玉",
  },
];
