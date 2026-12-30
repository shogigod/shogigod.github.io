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
};
