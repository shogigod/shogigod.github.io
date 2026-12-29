// Conformance runner: executes the cases in conformance/cases.ts
// against the public parseShogi window.

import { describe, expect, it } from "vitest";
import { parseShogi } from "../src/shogi";
import { illegalPositionCases, kifuCases, positionCases } from "./conformance/cases";

// Parse or fail the case with the parser error.
function mustParse(input: string) {
  const result = parseShogi(input);
  if (!result.ok) throw new Error(`expected ${input} to parse: ${result.error}`);
  return result.value;
}

describe("conformance: legal positions", () => {
  for (const testCase of positionCases) {
    it(testCase.name, () => {
      const data = mustParse(testCase.sfen);
      if (testCase.canonical !== undefined) expect(data.canonical).toBe(testCase.canonical);
      if (testCase.status !== undefined) expect(data.status).toBe(testCase.status);
      if (testCase.legalMoveCount !== undefined)
        expect(data.legalMoveCount).toBe(testCase.legalMoveCount);
      for (const move of testCase.legalIncludes ?? []) expect(data.legalMoves).toContain(move);
      for (const move of testCase.legalExcludes ?? []) expect(data.legalMoves).not.toContain(move);
      for (const move of testCase.checkingIncludes ?? [])
        expect(data.checkingMoves).toContain(move);
      if (testCase.successorStatus !== undefined) {
        const successor = data.legalMoveSuccessors.find(
          (move) => move.move === testCase.successorStatus?.move,
        );
        expect(successor, testCase.successorStatus.move).toBeDefined();
        expect(mustParse(successor!.canonical).status).toBe(testCase.successorStatus.status);
      }
    });
  }
});

describe("conformance: illegal positions", () => {
  for (const testCase of illegalPositionCases) {
    it(testCase.name, () => {
      expect(parseShogi(testCase.sfen).ok, testCase.sfen).toBe(false);
    });
  }
});

describe("conformance: kifu spellings", () => {
  for (const testCase of kifuCases) {
    it(testCase.name, () => {
      const data = mustParse(testCase.input);
      expect(data.kifu).toBe(testCase.kifu);
      expect(data.kifuJapanese).toBe(testCase.kifuJapanese);
      // Canonical forms are fixed points of parsing.
      expect(mustParse(testCase.kifu).canonical).toBe(data.canonical);
      expect(mustParse(testCase.kifuJapanese).canonical).toBe(data.canonical);
    });
  }
});
