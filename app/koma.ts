// Koma graphic relative sizes.

// Relative piece sizes from the source sheet: each graphic's height
// as a fraction of the largest (king, rook, bishop).
export const KOMA_SCALE: Readonly<Record<string, number>> = {
  "+B": 1.0,
  "+B1": 0.974,
  "+L": 0.908,
  "+L1": 0.888,
  "+N": 0.908,
  "+N1": 0.895,
  "+P": 0.862,
  "+P1": 0.842,
  "+R": 1.0,
  "+R1": 0.974,
  "+S": 0.954,
  "+S1": 0.914,
  B: 1.0,
  B1: 0.974,
  G: 0.947,
  G1: 0.921,
  K: 1.0,
  K1: 0.974,
  L: 0.908,
  L1: 0.888,
  N: 0.908,
  N1: 0.888,
  P: 0.855,
  P1: 0.836,
  R: 1.0,
  R1: 0.967,
  S: 0.954,
  S1: 0.921,
};

// Width over height of each graphic, so its box is reserved
// before the image loads.
export const KOMA_RATIO: Readonly<Record<string, number>> = {
  "+B": 0.868,
  "+B1": 0.872,
  "+L": 0.855,
  "+L1": 0.852,
  "+N": 0.855,
  "+N1": 0.846,
  "+P": 0.832,
  "+P1": 0.836,
  "+R": 0.868,
  "+R1": 0.878,
  "+S": 0.848,
  "+S1": 0.871,
  B: 0.868,
  B1: 0.872,
  G: 0.861,
  G1: 0.864,
  K: 0.862,
  K1: 0.872,
  L: 0.855,
  L1: 0.859,
  N: 0.855,
  N1: 0.852,
  P: 0.846,
  P1: 0.843,
  R: 0.868,
  R1: 0.884,
  S: 0.848,
  S1: 0.864,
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
