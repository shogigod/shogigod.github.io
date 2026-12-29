// Conformance runner: executes the cases in conformance/cases.ts
// against the public parseShogi window.

import { describe, expect, it } from "vitest";
import { parseShogi } from "../src/shogi";
import {
  illegalPositionCases,
  kifuCases,
  positionCases,
  rejectedInputCases,
} from "./conformance/cases";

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
      if (testCase.legalSet !== undefined)
        expect([...data.legalMoves].sort()).toEqual([...testCase.legalSet].sort());
      for (const move of testCase.checkingIncludes ?? [])
        expect(data.checkingMoves).toContain(move);
      if (testCase.checkingSet !== undefined)
        expect([...data.checkingMoves].sort()).toEqual([...testCase.checkingSet].sort());
      if (testCase.capturingSet !== undefined)
        expect([...data.capturingMoves].sort()).toEqual([...testCase.capturingSet].sort());
      if (testCase.material !== undefined) {
        expect([data.materialSente, data.materialGote]).toEqual(testCase.material);
        expect(data.materialBalance).toBe(testCase.material[0] - testCase.material[1]);
      }
      if (testCase.declarationPoints !== undefined)
        expect([data.declarationPointsSente, data.declarationPointsGote]).toEqual(
          testCase.declarationPoints,
        );
      if (testCase.attackedSquares !== undefined)
        expect([data.attackedSquaresSente, data.attackedSquaresGote]).toEqual(
          testCase.attackedSquares,
        );
      if (testCase.handCounts !== undefined)
        expect([data.handCountSente, data.handCountGote]).toEqual(testCase.handCounts);
      if (testCase.kingInCamp !== undefined)
        expect([data.senteKingInCamp, data.goteKingInCamp]).toEqual(testCase.kingInCamp);
      if (testCase.rotationSymmetric !== undefined)
        expect(data.rotationSymmetric).toBe(testCase.rotationSymmetric);
      if (testCase.promotedOnBoard !== undefined)
        expect(data.promotedOnBoard).toBe(testCase.promotedOnBoard);
      if (testCase.moveKinds !== undefined) expect(data.moveKinds).toEqual(testCase.moveKinds);
      if (testCase.kingInCheck !== undefined)
        expect([data.senteKingInCheck, data.goteKingInCheck]).toEqual(testCase.kingInCheck);
      if (testCase.hands !== undefined) expect(data.hands).toBe(testCase.hands);
      if (testCase.pieceCounts !== undefined) {
        // Every piece kind is reported, promoted pieces included
        // under their unpromoted kind.
        const counts = Object.fromEntries(
          data.pieceCounts.map((count) => [count.piece, [count.sente, count.gote]]),
        );
        expect(counts).toEqual(testCase.pieceCounts);
      }
      // SFEN input reports no kifu and applies no moves. No case
      // carries a ply field, so the move number defaults to 1 and
      // the side to move is the SFEN turn field.
      expect(data.inputKind).toBe("sfen");
      expect(data.movesApplied).toBe(0);
      expect(data.moveNumber).toBe(1);
      expect(data.sideToMove).toBe(testCase.sfen.split(" ")[1] === "b" ? "sente" : "gote");
      expect(data.kifu).toBeNull();
      expect(data.kifuJapanese).toBeNull();
      // The canonical SFEN is a fixed point with the same hash.
      const again = mustParse(data.canonical);
      expect(again.canonical).toBe(data.canonical);
      expect(again.positionHash).toBe(data.positionHash);
      if (testCase.successorStatus !== undefined) {
        const successor = data.legalMoveSuccessors.find(
          (move) => move.move === testCase.successorStatus?.move,
        );
        expect(successor, testCase.successorStatus.move).toBeDefined();
        expect(mustParse(successor!.canonical).status).toBe(testCase.successorStatus.status);
      }
      if (testCase.successorCanonical !== undefined) {
        const successor = data.legalMoveSuccessors.find(
          (move) => move.move === testCase.successorCanonical?.move,
        );
        expect(successor, testCase.successorCanonical.move).toBeDefined();
        expect(successor!.canonical).toBe(testCase.successorCanonical.canonical);
      }
      // Successor definitions, from the rules: the side to move
      // flips; a move is checking exactly when the opponent king
      // stands in check afterwards; a capture adds one piece to
      // the hands in total, a drop removes one, any other move
      // keeps the total; and no legal move captures a king.
      // Every successor is verified in small positions; larger
      // positions verify a bounded sample (first, last, first
      // drop, and an even stride of checking or capturing
      // moves) so the ordinary suite stays fast. Parsing a
      // successor of a huge drop position is itself expensive,
      // so those sample only two notable moves.
      const sampled = new Map<string, (typeof data.legalMoveSuccessors)[number]>();
      const sample = (move: (typeof data.legalMoveSuccessors)[number] | undefined) => {
        if (move !== undefined) sampled.set(move.move, move);
      };
      if (data.legalMoveCount <= 16) {
        for (const successor of data.legalMoveSuccessors) sample(successor);
      } else {
        sample(data.legalMoveSuccessors[0]);
        sample(data.legalMoveSuccessors.at(-1));
        sample(data.legalMoveSuccessors.find((move) => move.move.includes("*")));
        const notable = [...data.checkingMoves, ...data.capturingMoves];
        const notableCap = data.legalMoveCount > 200 ? 2 : 8;
        const stride = Math.max(1, Math.ceil(notable.length / notableCap));
        for (let i = 0; i < notable.length; i += stride)
          sample(data.legalMoveSuccessors.find((successor) => successor.move === notable[i]));
      }
      for (const successor of sampled.values()) {
        const next = mustParse(successor.canonical);
        expect(next.sideToMove, successor.move).toBe(
          data.sideToMove === "sente" ? "gote" : "sente",
        );
        const opponentInCheck =
          data.sideToMove === "sente" ? next.goteKingInCheck : next.senteKingInCheck;
        expect(opponentInCheck, successor.move).toBe(data.checkingMoves.includes(successor.move));
        const handDelta =
          next.handCountSente + next.handCountGote - (data.handCountSente + data.handCountGote);
        expect(handDelta, successor.move).toBe(
          successor.move.includes("*") ? -1 : data.capturingMoves.includes(successor.move) ? 1 : 0,
        );
        expect(
          next.pieceCounts.find((count) => count.piece === "K"),
          successor.move,
        ).toEqual({
          piece: "K",
          sente: 1,
          gote: 1,
        });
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

describe("conformance: rejected inputs", () => {
  for (const testCase of rejectedInputCases) {
    it(testCase.name, () => {
      expect(parseShogi(testCase.input).ok, testCase.input).toBe(false);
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
      if (testCase.canonical !== undefined) expect(data.canonical).toBe(testCase.canonical);
      // Move count, side to move and move number follow the kifu
      // length: sente moves first, so an even length leaves sente
      // to move at move number length + 1.
      const moves = testCase.kifu.split(" ").length;
      expect(data.movesApplied).toBe(moves);
      expect(data.moveNumber).toBe(moves + 1);
      expect(data.sideToMove).toBe(moves % 2 === 0 ? "sente" : "gote");
    });
  }
});
