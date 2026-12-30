// Position data reported for one permalink.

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
  /** USI legal moves sorted by piece kind (pawn first, king last), then destination square. */
  readonly legalMoves: readonly string[];
  /** Each legal move with the canonical SFEN of the resulting position. */
  readonly legalMoveSuccessors: readonly {
    readonly move: string;
    readonly canonical: string;
    /** Natural Japanese notation, e.g. 7六歩, 5八金左, 2二角不成. */
    readonly japanese: string;
    /** Canonical compact kifu token, e.g. P-76, Bx22+, B*45. */
    readonly token: string;
  }[];
  readonly boardDiagram: string;
  /** Board cells by rank (一 to 九), files 9 to 1; glyph is the kanji. */
  readonly board: readonly (readonly ({
    readonly glyph: string;
    readonly sente: boolean;
  } | null)[])[];
  /** Hand pieces as display text per side, or "なし" when empty. */
  readonly handsText: { readonly sente: string; readonly gote: string };
  /** Hand pieces per side for the piece stands, RBGSNLP order. */
  readonly handPieces: {
    readonly sente: readonly { type: string; glyph: string; count: number }[];
    readonly gote: readonly { type: string; glyph: string; count: number }[];
  };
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
   * origin written out before the hyphen ("G69-58") appears only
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
