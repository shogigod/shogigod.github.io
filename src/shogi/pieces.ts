// Pieces, board, glyphs, and square coordinates.

export const SHOGI_PIECES = "PLNSGBRK";
export const SHOGI_TOTALS: Readonly<Record<string, number>> = {
  P: 18,
  L: 4,
  N: 4,
  S: 4,
  G: 4,
  B: 2,
  R: 2,
  K: 2,
};

const SHOGI_VALUES: Readonly<Record<string, number>> = {
  P: 1,
  L: 3,
  N: 3,
  S: 5,
  G: 6,
  B: 8,
  R: 10,
  K: 0,
};
const SHOGI_PROMOTED_VALUES: Readonly<Record<string, number>> = {
  P: 6,
  L: 6,
  N: 6,
  S: 6,
  B: 12,
  R: 14,
};

export function shogiPieceValue(type: string, promoted: boolean): number {
  if (promoted) return SHOGI_PROMOTED_VALUES[type] ?? SHOGI_VALUES[type] ?? 0;
  return SHOGI_VALUES[type] ?? 0;
}

export interface ShogiPiece {
  readonly type: string;
  readonly promoted: boolean;
  readonly sente: boolean;
}
export type ShogiBoard = (ShogiPiece | null)[];

const SHOGI_INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";

export const SHOGI_GLYPHS: Readonly<Record<string, string>> = {
  K: "玉",
  R: "飛",
  B: "角",
  G: "金",
  S: "銀",
  N: "桂",
  L: "香",
  P: "歩",
};
export const SHOGI_PROMOTED_GLYPHS: Readonly<Record<string, string>> = {
  R: "竜",
  B: "馬",
  S: "全",
  N: "圭",
  L: "杏",
  P: "と",
};

/** USI square: file 9-1 left to right, rank a-i top to bottom. */
export function shogiSquare(index: number): string {
  return `${9 - (index % 9)}${"abcdefghi"[Math.floor(index / 9)]}`;
}

export function shogiFileOf(i: number): number {
  return 9 - (i % 9);
}

export function shogiRankOf(i: number): number {
  return Math.floor(i / 9) + 1;
}

/** Initial board and hands, decoded from the trusted initial SFEN. */
export function shogiInitialState(): { board: ShogiBoard; hands: Map<string, number> } {
  const board: ShogiBoard = Array<ShogiPiece | null>(81).fill(null);
  const ranks = SHOGI_INITIAL_SFEN.split(" ")[0]!.split("/");
  for (let y = 0; y < 9; y += 1) {
    let x = 0;
    for (const ch of ranks[y]!) {
      if (/[1-9]/.test(ch)) x += Number(ch);
      else {
        board[y * 9 + x] = {
          type: ch.toUpperCase(),
          promoted: false,
          sente: ch === ch.toUpperCase(),
        };
        x += 1;
      }
    }
  }
  return { board, hands: new Map() };
}

export function handCountsFromMap(
  hands: ReadonlyMap<string, number>,
): Map<string, { sente: number; gote: number }> {
  const handCounts = new Map<string, { sente: number; gote: number }>();
  for (const [key, count] of hands) {
    if (count === 0) continue;
    const piece = key[1]!;
    const entry = handCounts.get(piece) ?? { sente: 0, gote: 0 };
    if (key[0] === "b") entry.sente = count;
    else entry.gote = count;
    handCounts.set(piece, entry);
  }
  return handCounts;
}
