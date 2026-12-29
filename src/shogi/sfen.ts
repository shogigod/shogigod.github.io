// SFEN parsing, validation, and canonical form.

import { err, ok, type Result } from "../result";
import { shogiDeclarationPoints, shogiDiagram, shogiHash, shogiKingInCamp } from "./analysis";
import type { ShogiData } from "./data";
import { shogiJapaneseNotation } from "./japanese";
import { shogiAttackedCount, shogiKingAttacked, shogiLegalMoves, type ShogiMove } from "./moves";
import { SHOGI_PIECES, SHOGI_TOTALS, handCountsFromMap, shogiPieceValue, type ShogiBoard, type ShogiPiece } from "./pieces";

export function parseSfen(input: string): Result<ShogiData> {
  const fields = input.trim().split(/\s+/);
  if (fields.length !== 3 && fields.length !== 4)
    return err("Expected an SFEN with three or four fields (board, turn, hands[, move number]).");
  // The trailing ply (move number) defaults to 1 when omitted, and the
  // canonical form omits it: a position permalink names the position,
  // not the path length that reached it.
  const [boardField, turn, hands, moveNumber = "1"] = fields as [
    string,
    string,
    string,
    string?,
  ];
  const ranks = boardField.split("/");
  if (ranks.length !== 9) return err("SFEN board must have nine ranks.");
  const board: ShogiBoard = Array<ShogiPiece | null>(81).fill(null);
  let promotedOnBoard = 0;
  for (let y = 0; y < 9; y += 1) {
    let x = 0;
    let promoted = false;
    for (const ch of ranks[y]!) {
      if (/[1-9]/.test(ch)) {
        x += Number(ch);
        promoted = false;
      } else if (ch === "+") {
        if (promoted) return err("Invalid SFEN promotion marker.");
        promoted = true;
      } else if (/[A-Za-z]/.test(ch) && SHOGI_PIECES.includes(ch.toUpperCase())) {
        if (x > 8) return err("Each SFEN rank must total nine squares.");
        if (promoted && (ch.toUpperCase() === "G" || ch.toUpperCase() === "K"))
          return err("Gold and king cannot be promoted in SFEN.");
        if (promoted) promotedOnBoard += 1;
        board[y * 9 + x] = {
          type: ch.toUpperCase(),
          promoted,
          sente: ch === ch.toUpperCase(),
        };
        x += 1;
        promoted = false;
      } else return err(`Invalid SFEN board character: ${ch}`);
    }
    if (x !== 9 || promoted) return err("Each SFEN rank must total nine squares.");
  }
  if (turn !== "b" && turn !== "w") return err("SFEN turn must be b (sente) or w (gote).");
  const handCounts = new Map<string, { sente: number; gote: number }>();
  const bumpHand = (piece: string, sente: boolean, n: number) => {
    const entry = handCounts.get(piece) ?? { sente: 0, gote: 0 };
    if (sente) entry.sente += n;
    else entry.gote += n;
    handCounts.set(piece, entry);
  };
  if (hands !== "-") {
    let count = "";
    for (const ch of hands) {
      if (/\d/.test(ch)) count += ch;
      else if (
        SHOGI_PIECES.includes(ch.toUpperCase()) &&
        ch.toUpperCase() !== "K" &&
        /[A-Za-z]/.test(ch)
      ) {
        bumpHand(ch.toUpperCase(), ch === ch.toUpperCase(), count === "" ? 1 : Number(count));
        count = "";
      } else return err(`Invalid SFEN hand character: ${ch}`);
    }
    if (count !== "") return err("SFEN hand count must be followed by a piece.");
  }
  if (!/^[1-9]\d*$/.test(moveNumber)) return err("SFEN move number must be a positive integer.");
  const pieceCounts = [...SHOGI_PIECES].map((piece) => ({
    piece,
    sente:
      board.filter((p) => p?.type === piece && p.sente).length +
      (handCounts.get(piece)?.sente ?? 0),
    gote:
      board.filter((p) => p?.type === piece && !p.sente).length +
      (handCounts.get(piece)?.gote ?? 0),
  }));
  for (const { piece, sente, gote } of pieceCounts)
    if (sente + gote > (SHOGI_TOTALS[piece] ?? 0)) return err(`Too many ${piece} pieces in total.`);
  const kings = pieceCounts.find((p) => p.piece === "K")!;
  if (kings.sente !== 1 || kings.gote !== 1)
    return err("Position must contain exactly one king per side.");
  // Nifu and dead pieces.
  for (let x = 0; x < 9; x += 1) {
    for (const sente of [true, false]) {
      const pawns = board.filter(
        (p, i) => i % 9 === x && p?.type === "P" && !p.promoted && p.sente === sente,
      ).length;
      if (pawns > 1) return err("Two unpromoted pawns on one file (nifu) are illegal.");
    }
  }
  for (let i = 0; i < 81; i += 1) {
    const piece = board[i];
    if (!piece || piece.promoted) continue;
    const y = Math.floor(i / 9);
    const lastRank = piece.sente ? 0 : 8;
    const secondRank = piece.sente ? 1 : 7;
    if ((piece.type === "P" || piece.type === "L") && y === lastRank)
      return err("An unpromoted pawn or lance must not stand on the last rank.");
    if (piece.type === "N" && (y === lastRank || y === secondRank))
      return err("An unpromoted knight must not stand on the last two ranks.");
  }
  const senteToMove = turn === "b";
  const senteInCheck = shogiKingAttacked(board, true);
  const goteInCheck = shogiKingAttacked(board, false);
  if (senteToMove ? goteInCheck : senteInCheck)
    return err("The side not to move must not be in check.");
  const handMap = new Map<string, number>();
  for (const [piece, counts] of handCounts) {
    if (counts.sente > 0) handMap.set(`b${piece}`, counts.sente);
    if (counts.gote > 0) handMap.set(`w${piece}`, counts.gote);
  }
  const shogiMoves = shogiLegalMoves(board, handMap, senteToMove, true);
  // Destination-square order: 11, 12, …, 19, 21, …, 99.
  const sortedShogiMoves = shogiMoves.toSorted((a, b) => {
    const destination = (move: ShogiMove): number =>
      (9 - (move.to % 9)) * 10 + Math.floor(move.to / 9) + 1;
    return destination(a) - destination(b) || (a.notation < b.notation ? -1 : 1);
  });
  const legalMoveCount = shogiMoves.length;
  const sideInCheck = senteToMove ? senteInCheck : goteInCheck;
  let materialSente = 0;
  let materialGote = 0;
  for (const piece of board) {
    if (piece === null) continue;
    const value = shogiPieceValue(piece.type, piece.promoted);
    if (piece.sente) materialSente += value;
    else materialGote += value;
  }
  for (const [piece, counts] of handCounts) {
    materialSente += counts.sente * shogiPieceValue(piece, false);
    materialGote += counts.gote * shogiPieceValue(piece, false);
  }
  return ok({
    canonical: normalizeSfen(board, turn, handCounts),
    sideToMove: senteToMove ? "sente" : "gote",
    moveNumber: Number(moveNumber),
    hands,
    pieceCounts,
    promotedOnBoard,
    materialSente,
    materialGote,
    materialBalance: materialSente - materialGote,
    senteKingInCheck: senteInCheck,
    goteKingInCheck: goteInCheck,
    legalMoveCount,
    legalMoves: sortedShogiMoves.map((move) => move.notation),
    legalMoveSuccessors: sortedShogiMoves.map((move) => ({
      move: move.notation,
      japanese: shogiJapaneseNotation(move, shogiMoves, senteToMove),
      canonical: normalizeSfen(move.board, senteToMove ? "w" : "b", handCountsFromMap(move.hands)),
    })),
    boardDiagram: shogiDiagram(board, handCounts),
    status: legalMoveCount === 0 ? "checkmate" : sideInCheck ? "check" : "normal",
    positionHash: shogiHash(board, handCounts, senteToMove),
    inputKind: "sfen",
    movesApplied: 0,
    kifu: null,
    kifuJapanese: null,
    attackedSquaresSente: shogiAttackedCount(board, true),
    attackedSquaresGote: shogiAttackedCount(board, false),
    declarationPointsSente: shogiDeclarationPoints(board, handCounts, true),
    declarationPointsGote: shogiDeclarationPoints(board, handCounts, false),
    senteKingInCamp: shogiKingInCamp(board, true),
    goteKingInCamp: shogiKingInCamp(board, false),
    handCountSente: [...handCounts.values()].reduce((acc, c) => acc + c.sente, 0),
    handCountGote: [...handCounts.values()].reduce((acc, c) => acc + c.gote, 0),
    moveKinds: {
      captures: shogiMoves.filter((move) => !move.drop && board[move.to] !== null).length,
      checks: shogiMoves.filter((move) => shogiKingAttacked(move.board, !senteToMove)).length,
      promotions: shogiMoves.filter((move) => move.promote).length,
      drops: shogiMoves.filter((move) => move.drop).length,
    },
    checkingMoves: shogiMoves
      .filter((move) => shogiKingAttacked(move.board, !senteToMove))
      .map((move) => move.notation)
      .toSorted(),
    capturingMoves: shogiMoves
      .filter((move) => !move.drop && board[move.to] !== null)
      .map((move) => move.notation)
      .toSorted(),
    rotationSymmetric:
      board.every((piece, i) => {
        const opposite = board[80 - i];
        if (piece === null || opposite === null || opposite === undefined)
          return piece === (opposite ?? null);
        return (
          piece.type === opposite.type &&
          piece.promoted === opposite.promoted &&
          piece.sente !== opposite.sente
        );
      }) && [...handCounts.values()].every((counts) => counts.sente === counts.gote),
  });
}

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
