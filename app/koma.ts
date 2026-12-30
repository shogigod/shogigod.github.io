// Koma graphic relative sizes.

// Relative piece sizes from the source sheet: each graphic's height
// as a fraction of the largest (king, rook, bishop).
export const KOMA_SCALE: Readonly<Record<string, number>> = {
  "+B": 0.967,
  "+B1": 0.951,
  "+L": 0.897,
  "+L1": 0.874,
  "+N": 0.892,
  "+N1": 0.895,
  "+P": 0.869,
  "+P1": 0.856,
  "+R": 0.964,
  "+R1": 0.956,
  "+S": 0.931,
  "+S1": 0.913,
  B: 0.961,
  B1: 0.956,
  G: 0.925,
  G1: 0.913,
  K: 1.0,
  K1: 0.995,
  L: 0.895,
  L1: 0.887,
  N: 0.895,
  N1: 0.882,
  P: 0.874,
  P1: 0.848,
  R: 0.964,
  R1: 0.951,
  S: 0.925,
  S1: 0.91,
};

// Width over height of each graphic, so its box is reserved
// before the image loads.
export const KOMA_RATIO: Readonly<Record<string, number>> = {
  "+B": 0.814,
  "+B1": 0.838,
  "+L": 0.762,
  "+L1": 0.794,
  "+N": 0.807,
  "+N1": 0.819,
  "+P": 0.751,
  "+P1": 0.757,
  "+R": 0.824,
  "+R1": 0.833,
  "+S": 0.82,
  "+S1": 0.837,
  B: 0.821,
  B1: 0.828,
  G: 0.814,
  G1: 0.834,
  K: 0.83,
  K1: 0.837,
  L: 0.767,
  L1: 0.78,
  N: 0.805,
  N1: 0.825,
  P: 0.753,
  P1: 0.77,
  R: 0.827,
  R1: 0.841,
  S: 0.811,
  S1: 0.833,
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
