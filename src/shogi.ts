import { err, ok, type Result } from "./result";

export interface ShogiData {
  readonly canonical: string;
  readonly sideToMove: "sente" | "gote";
  readonly moveNumber: number;
  readonly hands: string;
  readonly pieceCounts: readonly {
    readonly piece: string;
    readonly sente: number;
    readonly gote: number;
  }[];
  readonly promotedOnBoard: number;
  /**
   * Material scores including hands: pawn 1, lance 3, knight 3, silver 5,
   * gold 6, bishop 8, rook 10; promoted pawn/lance/knight/silver count as
   * gold, promoted bishop 12, promoted rook 14.
   */
  readonly materialSente: number;
  readonly materialGote: number;
  /** materialSente - materialGote. */
  readonly materialBalance: number;
  readonly senteKingInCheck: boolean;
  readonly goteKingInCheck: boolean;
  readonly legalMoveCount: number;
  /** USI legal moves sorted by destination square: 11–19, 21–29, …, 91–99. */
  readonly legalMoves: readonly string[];
  /** Each legal move with the canonical SFEN of the resulting position. */
  readonly legalMoveSuccessors: readonly {
    readonly move: string;
    readonly canonical: string;
    /** Natural Japanese notation, e.g. 7六歩, 5八金左, 2二角不成. */
    readonly japanese: string;
  }[];
  readonly boardDiagram: string;
  readonly status: "normal" | "check" | "checkmate";
  /** Board+hands symmetry under 180-degree rotation with sides swapped. */
  readonly rotationSymmetric: boolean;
  /**
   * Deterministic 64-bit Zobrist-style hash (hex) of board, hands, and
   * side to move; the move number is excluded so transpositions match.
   */
  readonly positionHash: string;
  /** How the position was given: SFEN, compact kifu, USI kifu, or Japanese kifu. */
  readonly inputKind: "sfen" | "kif" | "usi-kifu" | "japanese-kifu";
  /** Moves applied from the initial position (0 for SFEN input). */
  readonly movesApplied: number;
  /**
   * Canonical kifu when given as kifu, else null: piece letter, hyphen,
   * destination file/rank digits, space-separated ("P-76 P-34"). A "*"
   * marks a drop ("B*55"), an "x" a capture ("Bx22+", "Bx22=" declining
   * promotion), a leading "+" a
   * promoted piece ("+P-76"), a trailing "+" promotion, and a full
   * origin written out after the destination ("G-5869") appears only
   * where the move would otherwise be ambiguous. No move token
   * contains a space, so spaces separate moves.
   */
  readonly kifu: string | null;
  /**
   * Canonical Japanese kifu when given as kifu, else null: no separator,
   * halfwidth file digits, ☗ (U+2617) / ☖ (U+2616) before each move,
   * e.g. ☗7六歩☖3四歩☗2二角成☖同銀. Ambiguity uses only the natural
   * 右/左/直/上/寄/引 marks, never parentheses; declining an available
   * promotion always carries 不成. The side markers delimit moves.
   */
  readonly kifuJapanese: string | null;
  /** Squares attacked by each side (drops not counted). */
  readonly attackedSquaresSente: number;
  readonly attackedSquaresGote: number;
  /**
   * Entering-king declaration points: pieces in the opponent camp plus
   * hand pieces, rook/bishop 5, others 1 (king excluded). Sente needs 28,
   * gote 27 under the 27-point rule.
   */
  readonly declarationPointsSente: number;
  readonly declarationPointsGote: number;
  /** Whether each king stands in the opponent camp (entering king). */
  readonly senteKingInCamp: boolean;
  readonly goteKingInCamp: boolean;
  /** Total pieces in hand per side. */
  readonly handCountSente: number;
  readonly handCountGote: number;
  /** Legal move counts by kind. */
  readonly moveKinds: {
    readonly captures: number;
    readonly checks: number;
    readonly promotions: number;
    readonly drops: number;
  };
  /** Legal moves giving check / capturing, in USI notation. */
  readonly checkingMoves: readonly string[];
  readonly capturingMoves: readonly string[];
}

/**
 * Query-string value encoding for permalinks: spaces become "+"
 * (application/x-www-form-urlencoded), never "%20". A literal "+"
 * in the value (promotion) percent-encodes to "%2B", so the two
 * never collide.
 */
export function encodeQueryValue(value: string): string {
  return encodeURIComponent(value).replaceAll("%20", "+");
}

const SHOGI_PIECES = "PLNSGBRK";
const SHOGI_TOTALS: Readonly<Record<string, number>> = {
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

function shogiPieceValue(type: string, promoted: boolean): number {
  if (promoted) return SHOGI_PROMOTED_VALUES[type] ?? SHOGI_VALUES[type] ?? 0;
  return SHOGI_VALUES[type] ?? 0;
}

interface ShogiPiece {
  readonly type: string;
  readonly promoted: boolean;
  readonly sente: boolean;
}
type ShogiBoard = (ShogiPiece | null)[];

const SHOGI_INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";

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

function parseSfen(input: string): Result<ShogiData> {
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

function shogiMovesFor(piece: ShogiPiece): {
  steps: readonly (readonly [number, number])[];
  slides: readonly (readonly [number, number])[];
} {
  const forward = piece.sente ? -1 : 1;
  const goldSteps: readonly (readonly [number, number])[] = [
    [0, forward],
    [-1, forward],
    [1, forward],
    [-1, 0],
    [1, 0],
    [0, -forward],
  ];
  if (piece.promoted && "PLNS".includes(piece.type)) return { steps: goldSteps, slides: [] };
  switch (piece.type) {
    case "P":
      return { steps: [[0, forward]], slides: [] };
    case "L":
      return { steps: [], slides: [[0, forward]] };
    case "N":
      return {
        steps: [
          [-1, 2 * forward],
          [1, 2 * forward],
        ],
        slides: [],
      };
    case "S":
      return {
        steps: [
          [0, forward],
          [-1, forward],
          [1, forward],
          [-1, -forward],
          [1, -forward],
        ],
        slides: [],
      };
    case "G":
      return { steps: goldSteps, slides: [] };
    case "K":
      return {
        steps: [
          [-1, -1],
          [0, -1],
          [1, -1],
          [-1, 0],
          [1, 0],
          [-1, 1],
          [0, 1],
          [1, 1],
        ],
        slides: [],
      };
    case "B":
      return {
        steps: piece.promoted
          ? [
              [0, -1],
              [0, 1],
              [-1, 0],
              [1, 0],
            ]
          : [],
        slides: [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ],
      };
    case "R":
      return {
        steps: piece.promoted
          ? [
              [1, 1],
              [1, -1],
              [-1, 1],
              [-1, -1],
            ]
          : [],
        slides: [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ],
      };
    default:
      return { steps: [], slides: [] };
  }
}

function shogiSquareAttacked(board: ShogiBoard, target: number, bySente: boolean): boolean {
  for (let from = 0; from < 81; from += 1) {
    const piece = board[from];
    if (!piece || piece.sente !== bySente) continue;
    const x = from % 9;
    const y = Math.floor(from / 9);
    const { steps, slides } = shogiMovesFor(piece);
    for (const [dx, dy] of steps)
      if (
        x + dx >= 0 &&
        x + dx <= 8 &&
        y + dy >= 0 &&
        y + dy <= 8 &&
        (y + dy) * 9 + x + dx === target
      )
        return true;
    for (const [dx, dy] of slides) {
      let cx = x + dx;
      let cy = y + dy;
      while (cx >= 0 && cx <= 8 && cy >= 0 && cy <= 8) {
        if (cy * 9 + cx === target) return true;
        if (board[cy * 9 + cx] !== null) break;
        cx += dx;
        cy += dy;
      }
    }
  }
  return false;
}

function shogiKingAttacked(board: ShogiBoard, sente: boolean): boolean {
  const king = board.findIndex((p) => p?.type === "K" && p.sente === sente);
  return shogiSquareAttacked(board, king, !sente);
}

interface ShogiMove {
  readonly board: ShogiBoard;
  readonly hands: Map<string, number>;
  readonly pawnDrop: boolean;
  readonly notation: string;
  readonly from: number | null;
  readonly to: number;
  readonly pieceType: string;
  readonly wasPromoted: boolean;
  readonly promote: boolean;
  readonly drop: boolean;
}

function shogiLegalMoves(
  board: ShogiBoard,
  hands: Map<string, number>,
  sente: boolean,
  enforceUchifuzume: boolean,
): ShogiMove[] {
  const results: ShogiMove[] = [];
  const inZone = (y: number) => (sente ? y <= 2 : y >= 6);
  const consider = (
    next: ShogiBoard,
    nextHands: Map<string, number>,
    pawnDrop: boolean,
    notation: string,
    meta: Omit<ShogiMove, "board" | "hands" | "pawnDrop" | "notation">,
  ) => {
    if (shogiKingAttacked(next, sente)) return;
    if (pawnDrop && enforceUchifuzume && shogiKingAttacked(next, !sente)) {
      // Uchifuzume: a pawn drop that checkmates is illegal.
      if (shogiLegalMoves(next, nextHands, !sente, false).length === 0) return;
    }
    results.push({ board: next, hands: nextHands, pawnDrop, notation, ...meta });
  };
  for (let from = 0; from < 81; from += 1) {
    const piece = board[from];
    if (!piece || piece.sente !== sente) continue;
    const x = from % 9;
    const y = Math.floor(from / 9);
    const { steps, slides } = shogiMovesFor(piece);
    const destinations: number[] = [];
    for (const [dx, dy] of steps) {
      const cx = x + dx;
      const cy = y + dy;
      if (cx >= 0 && cx <= 8 && cy >= 0 && cy <= 8) destinations.push(cy * 9 + cx);
    }
    for (const [dx, dy] of slides) {
      let cx = x + dx;
      let cy = y + dy;
      while (cx >= 0 && cx <= 8 && cy >= 0 && cy <= 8) {
        destinations.push(cy * 9 + cx);
        if (board[cy * 9 + cx] !== null) break;
        cx += dx;
        cy += dy;
      }
    }
    for (const to of destinations) {
      const target = board[to];
      if (target && (target.sente === sente || target.type === "K")) continue;
      const toY = Math.floor(to / 9);
      const canPromote =
        !piece.promoted && "PLNSBR".includes(piece.type) && (inZone(y) || inZone(toY));
      const mustPromote =
        !piece.promoted &&
        (((piece.type === "P" || piece.type === "L") && toY === (sente ? 0 : 8)) ||
          (piece.type === "N" && (sente ? toY <= 1 : toY >= 7)));
      for (const promote of mustPromote ? [true] : canPromote ? [false, true] : [false]) {
        const next = [...board];
        next[from] = null;
        next[to] = { ...piece, promoted: piece.promoted || promote };
        const nextHands = new Map(hands);
        if (target) {
          const key = `${sente ? "b" : "w"}${target.type}`;
          nextHands.set(key, (nextHands.get(key) ?? 0) + 1);
        }
        consider(
          next,
          nextHands,
          false,
          `${shogiSquare(from)}${shogiSquare(to)}${promote ? "+" : ""}`,
          {
            from,
            to,
            pieceType: piece.type,
            wasPromoted: piece.promoted,
            promote,
            drop: false,
          },
        );
      }
    }
  }
  // Drops.
  for (const type of "PLNSGBR") {
    const key = `${sente ? "b" : "w"}${type}`;
    if ((hands.get(key) ?? 0) === 0) continue;
    for (let to = 0; to < 81; to += 1) {
      if (board[to] !== null) continue;
      const x = to % 9;
      const y = Math.floor(to / 9);
      if ((type === "P" || type === "L") && y === (sente ? 0 : 8)) continue;
      if (type === "N" && (sente ? y <= 1 : y >= 7)) continue;
      if (
        type === "P" &&
        board.some((p, i) => i % 9 === x && p?.type === "P" && !p.promoted && p.sente === sente)
      )
        continue;
      const next = [...board];
      next[to] = { type, promoted: false, sente };
      const nextHands = new Map(hands);
      nextHands.set(key, (nextHands.get(key) ?? 0) - 1);
      consider(next, nextHands, type === "P", `${type}*${shogiSquare(to)}`, {
        from: null,
        to,
        pieceType: type,
        wasPromoted: false,
        promote: false,
        drop: true,
      });
    }
  }
  return results;
}

/** USI square: file 9-1 left to right, rank a-i top to bottom. */
function shogiSquare(index: number): string {
  return `${9 - (index % 9)}${"abcdefghi"[Math.floor(index / 9)]}`;
}

const SHOGI_GLYPHS: Readonly<Record<string, string>> = {
  K: "玉",
  R: "飛",
  B: "角",
  G: "金",
  S: "銀",
  N: "桂",
  L: "香",
  P: "歩",
};
const SHOGI_PROMOTED_GLYPHS: Readonly<Record<string, string>> = {
  R: "竜",
  B: "馬",
  S: "全",
  N: "圭",
  L: "杏",
  P: "と",
};

const KANJI_NUMERALS = [
  "",
  "",
  "二",
  "三",
  "四",
  "五",
  "六",
  "七",
  "八",
  "九",
  "十",
  "十一",
  "十二",
  "十三",
  "十四",
  "十五",
  "十六",
  "十七",
  "十八",
];

/**
 * BOD format: gote hand, board with file/rank labels, sente hand.
 * Gote pieces carry a "v" prefix, empty squares are "・".
 */
function shogiDiagram(
  board: ShogiBoard,
  handCounts: ReadonlyMap<string, { sente: number; gote: number }>,
): string {
  const handText = (sente: boolean): string => {
    const parts: string[] = [];
    for (const type of "RBGSNLP") {
      const count = handCounts.get(type)?.[sente ? "sente" : "gote"] ?? 0;
      if (count > 0) parts.push(`${SHOGI_GLYPHS[type]}${KANJI_NUMERALS[count] ?? count}`);
    }
    return parts.length === 0 ? "なし" : parts.join("　");
  };
  const rows: string[] = [
    `後手の持駒：${handText(false)}`,
    "  ９ ８ ７ ６ ５ ４ ３ ２ １",
    "+---------------------------+",
  ];
  for (let y = 0; y < 9; y += 1) {
    let row = "|";
    for (let x = 0; x < 9; x += 1) {
      const piece = board[y * 9 + x] ?? null;
      if (piece === null) row += " ・";
      else {
        const glyph = piece.promoted
          ? (SHOGI_PROMOTED_GLYPHS[piece.type] ?? SHOGI_GLYPHS[piece.type] ?? piece.type)
          : (SHOGI_GLYPHS[piece.type] ?? piece.type);
        row += piece.sente ? (glyph.length === 1 ? ` ${glyph}` : glyph) : `v${glyph}`;
      }
    }
    rows.push(`${row}|${"一二三四五六七八九"[y]}`);
  }
  rows.push("+---------------------------+");
  rows.push(`先手の持駒：${handText(true)}`);
  return rows.join("\n");
}

const MASK64 = (1n << 64n) - 1n;

/** splitmix64 stream from a fixed seed: deterministic Zobrist keys. */
function splitmix64(seed: bigint): () => bigint {
  let state = seed & MASK64;
  return () => {
    state = (state + 0x9e3779b97f4a7c15n) & MASK64;
    let z = state;
    z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK64;
    z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK64;
    return (z ^ (z >> 31n)) & MASK64;
  };
}

function hashHex(hash: bigint): string {
  return hash.toString(16).padStart(16, "0");
}

function shogiHash(
  board: ShogiBoard,
  handCounts: ReadonlyMap<string, { sente: number; gote: number }>,
  senteToMove: boolean,
): string {
  const next = splitmix64(0x646174612d73686fn); // "data-sho"
  // Board keys: 8 piece types (PLNSGBRK) x promoted x side x 81 squares.
  const boardKeys = Array.from({ length: 8 * 2 * 2 * 81 }, () => next());
  // Hand keys: 7 types x side x count up to 18.
  const handKeys = Array.from({ length: 7 * 2 * 19 }, () => next());
  const sideKey = next();
  let hash = 0n;
  board.forEach((piece, square) => {
    if (piece === null || piece === undefined) return;
    const index =
      (("PLNSGBRK".indexOf(piece.type) * 2 + (piece.promoted ? 1 : 0)) * 2 +
        (piece.sente ? 0 : 1)) *
        81 +
      square;
    hash ^= boardKeys[index]!;
  });
  for (const [piece, counts] of handCounts) {
    if (counts.sente > 0)
      hash ^= handKeys[("PLNSGBRK".indexOf(piece) * 2 + 0) * 19 + counts.sente]!;
    if (counts.gote > 0) hash ^= handKeys[("PLNSGBRK".indexOf(piece) * 2 + 1) * 19 + counts.gote]!;
  }
  if (!senteToMove) hash ^= sideKey;
  return hashHex(hash);
}

/** Initial board and hands, decoded from the trusted initial SFEN. */
function shogiInitialState(): { board: ShogiBoard; hands: Map<string, number> } {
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

const KANJI_DIGITS: Readonly<Record<string, number>> = {
  一: 1,
  二: 2,
  三: 3,
  四: 4,
  五: 5,
  六: 6,
  七: 7,
  八: 8,
  九: 9,
};
const KANJI_PIECES: Readonly<Record<string, string>> = {
  歩: "P",
  香: "L",
  桂: "N",
  銀: "S",
  金: "G",
  角: "B",
  飛: "R",
  玉: "K",
  王: "K",
};
const KANJI_PROMOTED: Readonly<Record<string, string>> = {
  と: "P",
  杏: "L",
  圭: "N",
  全: "S",
  馬: "B",
  龍: "R",
  竜: "R",
};

/**
 * Fullwidth digits/letters fold to halfwidth, so Japanese kifu accepts
 * ▲/△ or ☗/☖ markers with fullwidth or halfwidth digits in any
 * combination. Parentheses are never folded or accepted in Japanese
 * kifu. It canonicalises to the compact form ("P-76 P-34") like every
 * other kifu spelling.
 */
function normalizeKifuText(input: string): string {
  return input
    .replace(/[０-９]/g, (ch) => String(ch.charCodeAt(0) - 0xff10))
    .replace(/[Ａ-Ｚａ-ｚ]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
}

/** Splits kifu text into move tokens (USI or Japanese), dropping markers. */
function kifuTokens(input: string): string[] {
  const spaced = normalizeKifuText(input)
    .replace(/([▲△☗☖])/g, " $1")
    // Markerless Japanese concatenation: a new move starts at a file digit
    // or 同 right after a piece/suffix character.
    .replace(
      /(?<=[歩香桂銀金角飛玉王と杏圭全馬龍竜成打右左直上引寄])(?=[1-9][一二三四五六七八九]|同[歩香桂銀金角飛玉王と杏圭全馬龍竜])/g,
      " ",
    );
  const tokens: string[] = [];
  for (const raw of spaced.split(/[\s,、/_]+/)) {
    const token = raw.replace(/^[▲△☗☖]/, "").replace(/^\d+[.．:：]/, "");
    if (token === "" || /^(投了|中断|千日手|持将棋|詰み|切れ負け|反則)/.test(token)) continue;
    // Concatenated USI without separators is unambiguous (fixed move
    // shapes), so accept and split it too.
    if (/^(?:[1-9][a-i][1-9][a-i]\+?|[PLNSGBR]\*[1-9][a-i])+$/.test(token) && token.length > 5) {
      tokens.push(...token.match(/[1-9][a-i][1-9][a-i]\+?|[PLNSGBR]\*[1-9][a-i]/g)!);
    } else {
      tokens.push(token);
    }
  }
  return tokens;
}

interface JapaneseMoveSpec {
  readonly to: number | null; // null means 同 (same square as previous)
  readonly pieceType: string;
  readonly wasPromoted: boolean;
  readonly promote: boolean | null;
  readonly declineMark: boolean; // explicit "=" in compact moves
  readonly drop: boolean | null;
  readonly capture: boolean | null;
  readonly fromHint: number | null;
  readonly japaneseSuffix: string | null;
}

function parseJapaneseMove(token: string): JapaneseMoveSpec | null {
  let rest = token;
  let to: number | null;
  if (rest.startsWith("同")) {
    to = null;
    rest = rest.slice(1);
  } else {
    const dest = rest.match(/^([1-9])([一二三四五六七八九1-9])/);
    if (!dest) return null;
    const file = Number(dest[1]);
    const rank = KANJI_DIGITS[dest[2]!] ?? Number(dest[2]);
    to = (rank - 1) * 9 + (9 - file);
    rest = rest.slice(dest[0].length);
  }
  let pieceType: string | undefined;
  let wasPromoted = false;
  const promotedMatch = rest.match(/^(成香|成桂|成銀)/);
  if (promotedMatch) {
    pieceType = { 成香: "L", 成桂: "N", 成銀: "S" }[promotedMatch[1] as "成香"];
    wasPromoted = true;
    rest = rest.slice(2);
  } else if (rest[0] !== undefined && KANJI_PROMOTED[rest[0]]) {
    pieceType = KANJI_PROMOTED[rest[0]];
    wasPromoted = true;
    rest = rest.slice(1);
  } else if (rest[0] !== undefined && KANJI_PIECES[rest[0]]) {
    pieceType = KANJI_PIECES[rest[0]];
    rest = rest.slice(1);
  }
  if (pieceType === undefined) return null;
  // Natural suffix grammar only: relative position, movement, then
  // 成/不成/打. Parentheses and every other suffix are illegal; exact
  // necessity is checked against the generated suffix when matching.
  const suffix = rest.match(/^(?:右|左|直)?(?:上|寄|引)?(?:不成|成|打)?$/);
  if (suffix === null) return null;
  const promote = rest.endsWith("不成") ? false : rest.endsWith("成") ? true : null;
  const drop = rest.endsWith("打") ? true : null;
  return {
    to,
    pieceType,
    wasPromoted,
    promote,
    declineMark: false,
    drop,
    capture: null,
    fromHint: null,
    japaneseSuffix: rest,
  };
}

const shogiFileOf = (i: number): number => 9 - (i % 9);
const shogiRankOf = (i: number): number => Math.floor(i / 9) + 1;

/** Movement mark from the mover's side: 上, 寄, or 引. */
function japaneseMovementMark(move: ShogiMove, sente: boolean): string {
  const fromRank = shogiRankOf(move.from!);
  const toRank = shogiRankOf(move.to);
  if (fromRank === toRank) return "寄";
  return (sente ? fromRank > toRank : fromRank < toRank) ? "上" : "引";
}

/**
 * Relative-position mark. Gold/silver and promoted minors compare the
 * origin with the destination (直 only for straight up); bishop/rook
 * kinds compare the two candidate origins with each other and never
 * use 直. Right and left are always from the mover's side.
 */
function japaneseRelativeMark(
  move: ShogiMove,
  candidates: readonly ShogiMove[],
  sente: boolean,
): string | null {
  const fromFile = shogiFileOf(move.from!);
  const toFile = shogiFileOf(move.to);
  const goldLike =
    move.pieceType === "G" ||
    move.pieceType === "S" ||
    (move.wasPromoted && "PLNS".includes(move.pieceType));
  if (goldLike && fromFile === toFile)
    return japaneseMovementMark(move, sente) === "上" ? "直" : null;
  if ("BR".includes(move.pieceType)) {
    const files = candidates.map((candidate) => shogiFileOf(candidate.from!));
    if (files.every((file) => file === fromFile)) return null;
    const leftmost = sente ? Math.max(...files) : Math.min(...files);
    return fromFile === leftmost ? "左" : "右";
  }
  if (fromFile === toFile) return null;
  return (sente ? fromFile > toFile : fromFile < toFile) ? "左" : "右";
}

/**
 * Natural disambiguation: movement first when it alone identifies the
 * piece, otherwise relative position alone, otherwise both in
 * relative-position then movement order.
 */
function japaneseDisambiguation(
  move: ShogiMove,
  legal: readonly ShogiMove[],
  sente: boolean,
): string {
  if (move.drop || move.from === null) return "";
  const candidates = legal.filter(
    (candidate) =>
      !candidate.drop &&
      candidate.to === move.to &&
      candidate.pieceType === move.pieceType &&
      candidate.wasPromoted === move.wasPromoted &&
      candidate.promote === move.promote,
  );
  if (candidates.length <= 1) return "";
  const movement = japaneseMovementMark(move, sente);
  if (candidates.filter((c) => japaneseMovementMark(c, sente) === movement).length === 1)
    return movement;
  const relative = japaneseRelativeMark(move, candidates, sente);
  if (
    relative !== null &&
    candidates.filter((c) => japaneseRelativeMark(c, candidates, sente) === relative).length === 1
  )
    return relative;
  if (relative !== null && relative !== "直") return `${relative}${movement}`;
  return relative ?? movement;
}

/** Full natural suffix after the piece glyph. */
function japaneseSuffix(move: ShogiMove, legal: readonly ShogiMove[], sente: boolean): string {
  // 打 only where a board piece of the same kind could also move there.
  const dropMark =
    move.drop &&
    legal.some(
      (candidate) =>
        !candidate.drop &&
        candidate.to === move.to &&
        candidate.pieceType === move.pieceType &&
        !candidate.wasPromoted,
    )
      ? "打"
      : "";
  const final = move.promote ? "成" : promotionChoice(move, legal) ? "不成" : dropMark;
  return `${japaneseDisambiguation(move, legal, sente)}${final}`;
}

/**
 * Compact kifu move, in either accepted spelling: piece, hyphen,
 * destination file/rank digits ("P-76", canonical) or piece plus
 * destination square ("P7f"). The hyphen may be omitted on input
 * ("P76") and redirects to the canonical form. "*" marks a drop,
 * "x" a capture (canonical on captures, omittable on input,
 * forbidden otherwise, and replacing the hyphen), a leading "+"
 * a promoted piece, a
 * trailing "+" promotion, a trailing "=" declining an available
 * promotion (canonical; omitting it redirects), and a full origin
 * written out after the destination ("G-5869") disambiguates.
 * No parentheses.
 */
function parseCompactMove(token: string): JapaneseMoveSpec | null {
  const match = token.match(
    /^(\+)?([PLNSGBRK])([x*-])?([1-9])([1-9a-i])([1-9][1-9a-i])?([+=])?$/,
  );
  if (match === null) return null;
  const [, promotedMark, pieceType, kindMark, fileText, rankText, originText, suffix] =
    match as unknown as (string | undefined)[];
  const wasPromoted = promotedMark === "+";
  const drop = kindMark === "*";
  const capture = kindMark === "x" ? true : null;
  if (wasPromoted && !"PLNSBR".includes(pieceType!)) return null;
  if (drop && (wasPromoted || suffix !== undefined || originText !== undefined)) return null;
  if (suffix !== undefined && (wasPromoted || !"PLNSBR".includes(pieceType!))) return null;
  const square = (file: string, rank: string): number =>
    ((/[a-i]/.test(rank) ? rank.charCodeAt(0) - 96 : Number(rank)) - 1) * 9 + (9 - Number(file));
  return {
    to: square(fileText!, rankText!),
    pieceType: pieceType!,
    wasPromoted,
    promote: suffix === "+",
    declineMark: suffix === "=",
    drop,
    capture,
    fromHint: originText === undefined ? null : square(originText[0]!, originText[1]!),
    japaneseSuffix: null,
  };
}

/** Declining promotion was a real choice for this move. */
function promotionChoice(move: ShogiMove, legal: readonly ShogiMove[]): boolean {
  return !move.promote && legal.some((c) => c.from === move.from && c.to === move.to && c.promote);
}

/** Another piece could have made the same destination-only token. */
function ambiguousOrigin(move: ShogiMove, legal: readonly ShogiMove[]): boolean {
  return legal.some(
    (c) =>
      c !== move &&
      c.to === move.to &&
      c.pieceType === move.pieceType &&
      c.wasPromoted === move.wasPromoted &&
      c.promote === move.promote &&
      c.drop === move.drop &&
      c.from !== move.from,
  );
}

/** Canonical compact token for a played move, given the legal moves then. */
function canonicalKifuToken(
  move: ShogiMove,
  legal: readonly ShogiMove[],
  capture: boolean,
): string {
  // Origin written out in full only where another piece could have
  // made the same token; declining an available promotion is "=".
  const origin =
    ambiguousOrigin(move, legal) && move.from !== null
      ? `${shogiFileOf(move.from)}${shogiRankOf(move.from)}`
      : "";
  const suffix = move.promote ? "+" : promotionChoice(move, legal) ? "=" : "";
  return `${move.wasPromoted ? "+" : ""}${move.pieceType}${move.drop ? "*" : capture ? "x" : "-"}${shogiFileOf(move.to)}${shogiRankOf(move.to)}${origin}${suffix}`;
}

function parseShogiKifu(input: string): Result<ShogiData> {
  const tokens = kifuTokens(input);
  if (tokens.length === 0)
    return err("Expected an SFEN, kifu (P-76 P-34 / P7f P3d / 7g7f 3c3d), or Japanese kifu (☗7六歩☖3四歩).");
  const isJapanese = tokens.some((token) => /[^ -~]/.test(token));
  const isCompact = tokens.some((token) => parseCompactMove(token) !== null);
  let { board, hands } = shogiInitialState();
  let sente = true;
  let previousTo: number | null = null;
  const played: string[] = [];
  const playedMoves: {
    move: ShogiMove;
    sente: boolean;
    previousTo: number | null;
    legal: readonly ShogiMove[];
  }[] = [];
  for (const token of tokens) {
    const legal = shogiLegalMoves(board, hands, sente, true);
    let move: ShogiMove | undefined;
    if (/^[1-9][a-i][1-9][a-i]\+?$/.test(token) || /^[PLNSGBR]\*[1-9][a-i]$/.test(token)) {
      move = legal.find((candidate) => candidate.notation === token);
    } else {
      const spec = parseCompactMove(token) ?? parseJapaneseMove(token);
      if (spec === null) return err(`Cannot parse kifu move: ${token}`);
      const to = spec.to ?? previousTo;
      if (to === null) return err(`同 has no previous move: ${token}`);
      let candidates = legal.filter(
        (candidate) =>
          candidate.to === to &&
          candidate.pieceType === spec.pieceType &&
          candidate.wasPromoted === spec.wasPromoted,
      );
      if (spec.japaneseSuffix !== null) {
        // Japanese input must carry exactly the natural suffix: no
        // parentheses, no redundant or missing disambiguation, and
        // 不成 whenever declining promotion was a real choice.
        candidates = candidates.filter(
          (candidate) => japaneseSuffix(candidate, legal, sente) === spec.japaneseSuffix,
        );
      } else {
        candidates = candidates.filter(
          (candidate) =>
            (spec.promote === null || candidate.promote === spec.promote) &&
            // "=" is only for declining a promotion that was available.
            (!spec.declineMark || promotionChoice(candidate, legal)) &&
            (spec.drop === null || candidate.drop === spec.drop) &&
            (spec.capture === null ||
              (!candidate.drop && board[candidate.to] !== null) === spec.capture) &&
            (spec.fromHint === null || candidate.from === spec.fromHint),
        );
      }
      if (candidates.length > 1)
        return err(
          `Ambiguous kifu move: ${token} (${candidates.map((c) => c.notation).join(", ")})`,
        );
      move = candidates[0];
    }
    if (move === undefined) return err(`Illegal kifu move: ${token}`);
    playedMoves.push({ move, sente, previousTo, legal });
    played.push(canonicalKifuToken(move, legal, !move.drop && board[move.to] !== null));
    board = move.board;
    hands = move.hands;
    previousTo = move.to;
    sente = !sente;
  }
  const handCounts = handCountsFromMap(hands);
  // Feed the ply through so move number and diagram keep the real count;
  // the canonical SFEN in the result omits it.
  const sfen = `${normalizeSfen(board, sente ? "b" : "w", handCounts)} ${played.length + 1}`;
  const result = parseSfen(sfen);
  if (!result.ok) return result;
  return ok({
    ...result.value,
    inputKind: isJapanese ? "japanese-kifu" : isCompact ? "kif" : "usi-kifu",
    movesApplied: played.length,
    kifu: played.join(" "),
    kifuJapanese: playedMoves
      .map(({ move, sente: moveSente, previousTo: prev, legal }) => {
        const marker = moveSente ? "\u2617" : "\u2616";
        const suffix = japaneseSuffix(move, legal, moveSente);
        if (prev !== null && move.to === prev && !move.drop) {
          const glyph = move.wasPromoted
            ? (SHOGI_PROMOTED_GLYPHS[move.pieceType] ?? SHOGI_GLYPHS[move.pieceType]!)
            : SHOGI_GLYPHS[move.pieceType]!;
          return `${marker}同${glyph}${suffix}`;
        }
        return `${marker}${shogiJapaneseNotation(move, legal, moveSente)}`;
      })
      .join(""),
  });
}

function handCountsFromMap(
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

/** Natural Japanese notation: destination, piece, exact suffix. */
function shogiJapaneseNotation(
  move: ShogiMove,
  legal: readonly ShogiMove[],
  sente: boolean,
): string {
  const file = "987654321"[move.to % 9]!;
  const rank = "一二三四五六七八九"[Math.floor(move.to / 9)]!;
  const glyph = move.wasPromoted
    ? (SHOGI_PROMOTED_GLYPHS[move.pieceType] ?? SHOGI_GLYPHS[move.pieceType]!)
    : SHOGI_GLYPHS[move.pieceType]!;
  return `${file}${rank}${glyph}${japaneseSuffix(move, legal, sente)}`;
}

function shogiAttackedCount(board: ShogiBoard, bySente: boolean): number {
  let total = 0;
  for (let i = 0; i < 81; i += 1) if (shogiSquareAttacked(board, i, bySente)) total += 1;
  return total;
}

function shogiDeclarationPoints(
  board: ShogiBoard,
  handCounts: ReadonlyMap<string, { sente: number; gote: number }>,
  sente: boolean,
): number {
  let points = 0;
  board.forEach((piece, i) => {
    if (piece === null || piece.sente !== sente || piece.type === "K") return;
    const y = Math.floor(i / 9);
    if (sente ? y <= 2 : y >= 6) points += piece.type === "R" || piece.type === "B" ? 5 : 1;
  });
  for (const [piece, counts] of handCounts)
    points += (sente ? counts.sente : counts.gote) * (piece === "R" || piece === "B" ? 5 : 1);
  return points;
}

function shogiKingInCamp(board: ShogiBoard, sente: boolean): boolean {
  const king = board.findIndex((p) => p?.type === "K" && p.sente === sente);
  const y = Math.floor(king / 9);
  return sente ? y <= 2 : y >= 6;
}
