// Koma graphic relative sizes.

// Each graphic is a whole 81x90 cell of the source sheet, so
// relative piece sizes and shadows are already in the image:
// every scale is 1.
export const KOMA_SCALE: Readonly<Record<string, number>> = {
  "+B": 1,
  "+B1": 1,
  "+L": 1,
  "+L1": 1,
  "+N": 1,
  "+N1": 1,
  "+P": 1,
  "+P1": 1,
  "+R": 1,
  "+R1": 1,
  "+S": 1,
  "+S1": 1,
  B: 1,
  B1: 1,
  G: 1,
  G1: 1,
  K: 1,
  K1: 1,
  L: 1,
  L1: 1,
  N: 1,
  N1: 1,
  P: 1,
  P1: 1,
  R: 1,
  R1: 1,
  S: 1,
  S1: 1,
};

// Width over height of each graphic (81/90), so its box is
// reserved before the image loads.
export const KOMA_RATIO: Readonly<Record<string, number>> = {
  "+B": 0.9,
  "+B1": 0.9,
  "+L": 0.9,
  "+L1": 0.9,
  "+N": 0.9,
  "+N1": 0.9,
  "+P": 0.9,
  "+P1": 0.9,
  "+R": 0.9,
  "+R1": 0.9,
  "+S": 0.9,
  "+S1": 0.9,
  B: 0.9,
  B1: 0.9,
  G: 0.9,
  G1: 0.9,
  K: 0.9,
  K1: 0.9,
  L: 0.9,
  L1: 0.9,
  N: 0.9,
  N1: 0.9,
  P: 0.9,
  P1: 0.9,
  R: 0.9,
  R1: 0.9,
  S: 0.9,
  S1: 0.9,
};

// Piece glyphs by letter, base and promoted.
export const GLYPHS: Readonly<Record<string, readonly [string, string]>> = {
  R: ["飛", "竜"],
  B: ["角", "馬"],
  G: ["金", "金"],
  S: ["銀", "全"],
  N: ["桂", "圭"],
  L: ["香", "杏"],
  P: ["歩", "と"],
};
