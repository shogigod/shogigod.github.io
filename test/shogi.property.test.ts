import * as fc from "fast-check";
import { describe, expect, it } from "vitest";
import { encodeQueryValue, parseShogi, type ShogiData } from "../src/shogi";

// Initial position in canonical SFEN form.
const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -";

// Full piece set totals, board and hands combined.
const PIECE_TOTALS: Readonly<Record<string, number>> = {
  P: 18,
  L: 4,
  N: 4,
  S: 4,
  G: 4,
  B: 2,
  R: 2,
  K: 2,
};

// Parse or fail the property with the parser error.
function mustParse(input: string): ShogiData {
  const result = parseShogi(input);
  if (!result.ok) throw new Error(`expected ${input} to parse: ${result.error}`);
  return result.value;
}

// Destination square as a sortable file-rank number.
function destinationOf(move: string): number {
  const square = move.includes("*") ? move.slice(2) : move.slice(2, 4);
  return Number(square[0]) * 10 + (square.charCodeAt(1) - 96);
}

// Invariants every reachable position must satisfy.
function expectPositionInvariants(data: ShogiData): void {
  // Canonical SFEN is a fixed point of parsing.
  expect(mustParse(data.canonical).canonical).toBe(data.canonical);
  // Legal move views agree with each other.
  expect(data.legalMoves).toEqual(data.legalMoveSuccessors.map((m) => m.move));
  expect(data.legalMoveCount).toBe(data.legalMoves.length);
  expect(new Set(data.legalMoves).size).toBe(data.legalMoves.length);
  // Legal moves sort by destination square.
  const destinations = data.legalMoves.map(destinationOf);
  expect(destinations).toEqual(destinations.toSorted((a, b) => a - b));
  // Every successor carries a Japanese label; the chosen successor
  // is reparsed at each step of the game below.
  for (const successor of data.legalMoveSuccessors) {
    expect(successor.japanese.length).toBeGreaterThan(0);
    expect(successor.canonical).toMatch(/^[0-9a-zA-Z+/]+ [bw] (?:-|[0-9A-Za-z]+)$/);
  }
  // Checking and capturing moves are subsets of the legal moves.
  for (const move of [...data.checkingMoves, ...data.capturingMoves]) {
    expect(data.legalMoves).toContain(move);
  }
  // Move-kind counts stay within the legal move count.
  for (const count of Object.values(data.moveKinds)) {
    expect(count).toBeGreaterThanOrEqual(0);
    expect(count).toBeLessThanOrEqual(data.legalMoveCount);
  }
  expect(data.moveKinds.checks).toBe(data.checkingMoves.length);
  expect(data.moveKinds.captures).toBe(data.capturingMoves.length);
  // Material balance is the difference of the two scores.
  expect(data.materialBalance).toBe(data.materialSente - data.materialGote);
  // Hash is always 16 lowercase hex digits.
  expect(data.positionHash).toMatch(/^[0-9a-f]{16}$/);
  // Status follows the legal move count and check state.
  const sideInCheck = data.sideToMove === "sente" ? data.senteKingInCheck : data.goteKingInCheck;
  expect(data.status).toBe(
    data.legalMoveCount === 0 ? "checkmate" : sideInCheck ? "check" : "normal",
  );
  // The full piece set is conserved in a game from the initial position.
  for (const count of data.pieceCounts) {
    expect(count.sente + count.gote, count.piece).toBe(PIECE_TOTALS[count.piece]);
  }
}

describe("shogi property tests", () => {
  it("query encoding round-trips and never emits %20 or a literal space", () => {
    fc.assert(
      fc.property(fc.string(), (value) => {
        const encoded = encodeQueryValue(value);
        expect(encoded).not.toContain("%20");
        expect(encoded).not.toContain(" ");
        // Only spaces encode as "+", so "+" decodes back to a space.
        expect(decodeURIComponent(encoded.replaceAll("+", "%20"))).toBe(value);
      }),
      { numRuns: 500 },
    );
  });

  it("arbitrary input never throws and accepted input canonicalises", () => {
    fc.assert(
      fc.property(fc.string({ maxLength: 80 }), (input) => {
        const result = parseShogi(input);
        if (result.ok) {
          expect(mustParse(result.value.canonical).canonical).toBe(result.value.canonical);
        }
      }),
      { numRuns: 300 },
    );
  });

  it("random legal games keep every position invariant", () => {
    fc.assert(
      fc.property(fc.array(fc.nat(), { maxLength: 60 }), (choices) => {
        let data = mustParse(INITIAL_SFEN);
        expectPositionInvariants(data);
        for (const choice of choices) {
          if (data.legalMoveSuccessors.length === 0) break;
          const successor = data.legalMoveSuccessors[choice % data.legalMoveSuccessors.length]!;
          data = mustParse(successor.canonical);
          expectPositionInvariants(data);
        }
      }),
      { numRuns: 25 },
    );
  });

  it("random legal games round-trip through canonical and Japanese kifu", () => {
    fc.assert(
      fc.property(fc.array(fc.nat(), { minLength: 1, maxLength: 60 }), (choices) => {
        // Play a random legal game, recording the USI moves.
        let data = mustParse(INITIAL_SFEN);
        const usiMoves: string[] = [];
        for (const choice of choices) {
          if (data.legalMoveSuccessors.length === 0) break;
          const successor = data.legalMoveSuccessors[choice % data.legalMoveSuccessors.length]!;
          usiMoves.push(successor.move);
          data = mustParse(successor.canonical);
        }
        fc.pre(usiMoves.length > 0);
        // USI input reaches the played position.
        const byUsi = mustParse(usiMoves.join(" "));
        expect(byUsi.canonical).toBe(data.canonical);
        expect(byUsi.movesApplied).toBe(usiMoves.length);
        // Canonical kifu is hyphenated piece-destination form, one
        // token per move, and reparsing it is a fixed point.
        const kifu = byUsi.kifu!;
        expect(kifu.split(" ")).toHaveLength(usiMoves.length);
        for (const token of kifu.split(" ")) {
          expect(token).toMatch(/^\+?[PLNSGBRK](?:-|\*|x)[1-9][1-9](?:[1-9][1-9])?[+=]?$/);
        }
        const byKifu = mustParse(kifu);
        expect(byKifu.canonical).toBe(data.canonical);
        expect(byKifu.kifu).toBe(kifu);
        // Japanese kifu reaches the same position and is canonical too.
        const byJapanese = mustParse(byUsi.kifuJapanese!);
        expect(byJapanese.canonical).toBe(data.canonical);
        expect(byJapanese.kifu).toBe(kifu);
        expect(byJapanese.kifuJapanese).toBe(byUsi.kifuJapanese);
        // The permalink query value decodes back to the canonical kifu.
        expect(decodeURIComponent(encodeQueryValue(kifu).replaceAll("+", "%20"))).toBe(kifu);
      }),
      { numRuns: 25 },
    );
  });
});
