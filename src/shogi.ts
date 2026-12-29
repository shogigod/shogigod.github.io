// Public entry: one window for shogi positions.

import type { Result } from "./result";
import type { ShogiData } from "./shogi/data";
import { parseShogiKifu } from "./shogi/kifu";
import { parseSfen } from "./shogi/sfen";

export type { ShogiData } from "./shogi/data";
export { encodeQueryValue } from "./shogi/query";
export { normalizeSfen } from "./shogi/canonical";

/**
 * One window for shogi positions: an SFEN, or a kifu from the initial
 * position. Kifu is accepted in three ASCII forms — hyphenated piece
 * and destination digits ("P-76 P-34", canonical; hyphenless input
 * redirects), piece plus destination
 * square ("P7f P3d"), and USI ("7g7f 3c3d") — and in Japanese
 * notation ("▲７六歩 △３四歩", "同歩", "２二角成", "５八金左").
 * Only the resulting position is reported.
 */
export function parseShogi(input: string): Result<ShogiData> {
  const trimmed = input.trim();
  // USI kifu may use "/" between moves as input; it is told apart from
  // SFEN because every slash-separated token is a USI move,
  // while an SFEN has space-separated fields (turn, hands, move number).
  if (isUsiKifuText(trimmed)) return parseShogiKifu(trimmed);
  if (trimmed.includes("/")) return parseSfen(trimmed);
  return parseShogiKifu(trimmed);
}

const USI_MOVE_PATTERN = /^(?:[1-9][a-i][1-9][a-i]\+?|[PLNSGBR]\*[1-9][a-i])$/;

function isUsiKifuText(input: string): boolean {
  const tokens = input.split(/[\s/_]+/).filter((token) => token !== "");
  return tokens.length > 0 && tokens.every((token) => USI_MOVE_PATTERN.test(token));
}
