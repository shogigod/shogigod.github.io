// Canonical SFEN form.

import type { ShogiBoard } from "./pieces";

/**
 * Canonical SFEN: maximal empty-run digits, hands in RBGSNLP order with
 * sente (uppercase) before gote (lowercase), counts omitted when 1,
 * "-" for empty hands, and no trailing ply (move number) field — it
 * defaults to 1 and a position permalink does not carry it.
 */
export function normalizeSfen(
  board: ShogiBoard,
  turn: string,
  handCounts: ReadonlyMap<string, { sente: number; gote: number }>,
): string {
  const ranks: string[] = [];
  for (let y = 0; y < 9; y += 1) {
    let rank = "";
    let empty = 0;
    for (let x = 0; x < 9; x += 1) {
      const piece = board[y * 9 + x];
      if (piece === null || piece === undefined) empty += 1;
      else {
        if (empty > 0) rank += String(empty);
        empty = 0;
        rank += `${piece.promoted ? "+" : ""}${piece.sente ? piece.type : piece.type.toLowerCase()}`;
      }
    }
    if (empty > 0) rank += String(empty);
    ranks.push(rank);
  }
  let hands = "";
  for (const sente of [true, false])
    for (const piece of "RBGSNLP") {
      const counts = handCounts.get(piece);
      const n = counts === undefined ? 0 : sente ? counts.sente : counts.gote;
      if (n > 0) hands += `${n > 1 ? n : ""}${sente ? piece : piece.toLowerCase()}`;
    }
  return [ranks.join("/"), turn, hands === "" ? "-" : hands].join(" ");
}
