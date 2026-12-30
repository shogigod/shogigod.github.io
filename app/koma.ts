// Koma graphic relative sizes.

// Relative piece sizes from the source sheet: each graphic's height
// as a fraction of the largest (king, rook, bishop).
export const KOMA_SCALE: Readonly<Record<string, number>> = {
  "+B": 1,
  "+B1": 0.961,
  "+L": 0.908,
  "+L1": 0.882,
  "+N": 0.908,
  "+N1": 0.882,
  "+P": 0.855,
  "+P1": 0.829,
  "+R": 1,
  "+R1": 0.961,
  "+S": 0.947,
  "+S1": 0.908,
  B: 1,
  B1: 0.961,
  G: 0.947,
  G1: 0.908,
  K: 1,
  K1: 0.961,
  L: 0.908,
  L1: 0.882,
  N: 0.908,
  N1: 0.882,
  P: 0.855,
  P1: 0.829,
  R: 1,
  R1: 0.961,
  S: 0.947,
  S1: 0.908,
};

// Width over height of each graphic, so its box is reserved
// before the image loads.
export const KOMA_RATIO: Readonly<Record<string, number>> = {
  "+B": 0.855,
  "+B1": 0.877,
  "+L": 0.841,
  "+L1": 0.851,
  "+N": 0.841,
  "+N1": 0.851,
  "+P": 0.831,
  "+P1": 0.841,
  "+R": 0.855,
  "+R1": 0.877,
  "+S": 0.847,
  "+S1": 0.87,
  B: 0.855,
  B1: 0.877,
  G: 0.847,
  G1: 0.87,
  K: 0.855,
  K1: 0.877,
  L: 0.841,
  L1: 0.851,
  N: 0.841,
  N1: 0.851,
  P: 0.831,
  P1: 0.841,
  R: 0.855,
  R1: 0.877,
  S: 0.847,
  S1: 0.87,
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
