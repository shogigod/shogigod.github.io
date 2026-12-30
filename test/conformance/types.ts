// Conformance cases: expectations from the rules of shogi and the
// canonical permalink forms, kept as data apart from the runner.

// One legal position and the facts the rules fix about it.
export interface PositionCase {
  readonly name: string;
  readonly sfen: string;
  readonly canonical?: string;
  readonly status?: "normal" | "check" | "checkmate";
  readonly legalMoveCount?: number;
  readonly legalIncludes?: readonly string[];
  readonly legalExcludes?: readonly string[];
  // The whole legal move set, compared without order.
  readonly legalSet?: readonly string[];
  readonly checkingIncludes?: readonly string[];
  // The whole checking move set, compared without order.
  readonly checkingSet?: readonly string[];
  // The whole capturing move set, compared without order.
  readonly capturingSet?: readonly string[];
  // Derived facts fixed by the README definitions, sente first.
  readonly material?: readonly [number, number];
  readonly declarationPoints?: readonly [number, number];
  readonly attackedSquares?: readonly [number, number];
  readonly handCounts?: readonly [number, number];
  readonly kingInCamp?: readonly [boolean, boolean];
  readonly kingInCheck?: readonly [boolean, boolean];
  // Canonical hand field, "-" when both hands are empty.
  readonly hands?: string;
  // Board and hands combined per piece kind, sente first;
  // a promoted piece counts under its unpromoted kind.
  readonly pieceCounts?: Readonly<Record<string, readonly [number, number]>>;
  readonly rotationSymmetric?: boolean;
  readonly promotedOnBoard?: number;
  readonly moveKinds?: {
    readonly captures: number;
    readonly checks: number;
    readonly promotions: number;
    readonly drops: number;
  };
  // Status of the position one named legal move reaches.
  readonly successorStatus?: {
    readonly move: string;
    readonly status: "normal" | "check" | "checkmate";
  };
  // Canonical SFEN of the position one named legal move reaches.
  readonly successorCanonical?: {
    readonly move: string;
    readonly canonical: string;
  };
}

// One position the rules reject outright.
export interface IllegalPositionCase {
  readonly name: string;
  readonly sfen: string;
}

// One input no reading accepts.
export interface RejectedInputCase {
  readonly name: string;
  readonly input: string;
}

// One accepted kifu spelling and its canonical forms.
export interface KifuCase {
  readonly name: string;
  // How the input spelling is classified: compact piece-destination
  // form, USI, or Japanese notation.
  readonly inputKind: "kif" | "usi-kifu" | "japanese-kifu";
  readonly input: string;
  readonly kifu: string;
  readonly kifuJapanese: string;
  // Canonical SFEN of the reached position, where pinned.
  readonly canonical?: string;
}
