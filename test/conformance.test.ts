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

// Definitions every reported fact must follow, stated independently
// of the implementation: piece glyphs and material values, the
// BOD hand line, and the canonical SFEN grammar itself. The runner
// rebuilds each derived field from the canonical SFEN by these
// definitions and compares, so a case pins far more than the few
// fields its data names.
const GLYPHS: Readonly<Record<string, string>> = {
  K: "玉",
  R: "飛",
  B: "角",
  G: "金",
  S: "銀",
  N: "桂",
  L: "香",
  P: "歩",
};
const PROMOTED_GLYPHS: Readonly<Record<string, string>> = {
  R: "竜",
  B: "馬",
  S: "全",
  N: "圭",
  L: "杏",
  P: "と",
};
const VALUES: Readonly<Record<string, number>> = {
  P: 1,
  L: 3,
  N: 3,
  S: 5,
  G: 6,
  B: 8,
  R: 10,
  K: 0,
};
const PROMOTED_VALUES: Readonly<Record<string, number>> = {
  P: 6,
  L: 6,
  N: 6,
  S: 6,
  B: 12,
  R: 14,
};
const KANJI_COUNTS = [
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

// One board cell decoded from SFEN text.
interface Cell {
  readonly type: string;
  readonly promoted: boolean;
  readonly sente: boolean;
}

// Canonical SFEN decoded by hand: cells rank 一 first, file 9
// first; hands as counts per kind and side.
function decodeCanonical(canonical: string): {
  cells: (Cell | null)[][];
  turn: string;
  hands: Map<string, { sente: number; gote: number }>;
} {
  const [boardField, turn, handField] = canonical.split(" ");
  const cells = boardField!.split("/").map((rank) => {
    const row: (Cell | null)[] = [];
    for (let i = 0; i < rank.length; i += 1) {
      const ch = rank[i]!;
      if (/[1-9]/.test(ch)) {
        for (let n = 0; n < Number(ch); n += 1) row.push(null);
      } else if (ch === "+") {
        const letter = rank[i + 1]!;
        row.push({
          type: letter.toUpperCase(),
          promoted: true,
          sente: letter === letter.toUpperCase(),
        });
        i += 1;
      } else {
        row.push({ type: ch.toUpperCase(), promoted: false, sente: ch === ch.toUpperCase() });
      }
    }
    return row;
  });
  const hands = new Map<string, { sente: number; gote: number }>();
  for (const piece of "RBGSNLP") hands.set(piece, { sente: 0, gote: 0 });
  if (handField !== "-") {
    for (const match of handField!.matchAll(/(\d*)([A-Za-z])/g)) {
      const entry = hands.get(match[2]!.toUpperCase())!;
      const count = match[1] === "" ? 1 : Number(match[1]);
      if (match[2] === match[2]!.toUpperCase()) entry.sente += count;
      else entry.gote += count;
    }
  }
  return { cells, turn: turn!, hands };
}

// BOD hand line: RBGSNLP order, kanji count from two, fullwidth
// space between kinds, なし when empty.
function expectedHandText(
  hands: ReadonlyMap<string, { sente: number; gote: number }>,
  sente: boolean,
): string {
  const parts: string[] = [];
  for (const piece of "RBGSNLP") {
    const count = hands.get(piece)![sente ? "sente" : "gote"];
    if (count > 0) parts.push(`${GLYPHS[piece]}${KANJI_COUNTS[count]}`);
  }
  return parts.length === 0 ? "なし" : parts.join("　");
}

// Every derived field rebuilt from the canonical SFEN alone.
function expectDerivedFacts(data: ReturnType<typeof mustParse>): void {
  const { cells, turn, hands } = decodeCanonical(data.canonical);
  expect(cells).toHaveLength(9);
  for (const row of cells) expect(row).toHaveLength(9);
  expect(data.sideToMove).toBe(turn === "b" ? "sente" : "gote");
  expect(data.hands).toBe(data.canonical.split(" ")[2]);
  // Board cells: glyph per kind and promotion, side flag.
  expect(data.board).toEqual(
    cells.map((row) =>
      row.map((cell) =>
        cell === null
          ? null
          : {
              glyph: cell.promoted ? PROMOTED_GLYPHS[cell.type] : GLYPHS[cell.type],
              sente: cell.sente,
            },
      ),
    ),
  );
  expect(data.handsText).toEqual({
    sente: expectedHandText(hands, true),
    gote: expectedHandText(hands, false),
  });
  // BOD diagram: gote hand, file labels, board with v for gote
  // and ・ for empty squares, sente hand; no move count.
  const diagramRows = [
    `後手の持駒：${expectedHandText(hands, false)}`,
    "  ９ ８ ７ ６ ５ ４ ３ ２ １",
    "+---------------------------+",
    ...cells.map(
      (row, y) =>
        `|${row
          .map((cell) => {
            if (cell === null) return " ・";
            const glyph = cell.promoted ? PROMOTED_GLYPHS[cell.type] : GLYPHS[cell.type];
            return cell.sente ? ` ${glyph}` : `v${glyph}`;
          })
          .join("")}|${"一二三四五六七八九"[y]}`,
    ),
    "+---------------------------+",
    `先手の持駒：${expectedHandText(hands, true)}`,
  ];
  expect(data.boardDiagram).toBe(diagramRows.join("\n"));
  // Material, declaration points, king-in-camp, hand totals,
  // promoted count and piece counts from the definitions: camp
  // is ranks 一–三 for sente and 七–九 for gote, rook and bishop
  // score five declaration points, every other piece one, the
  // king excluded.
  let materialSente = 0;
  let materialGote = 0;
  let declarationSente = 0;
  let declarationGote = 0;
  let promoted = 0;
  const counts = new Map<string, { sente: number; gote: number }>();
  for (const piece of "PLNSGBRK") counts.set(piece, { sente: 0, gote: 0 });
  cells.forEach((row, y) => {
    for (const cell of row) {
      if (cell === null) continue;
      const value = cell.promoted ? PROMOTED_VALUES[cell.type]! : VALUES[cell.type]!;
      if (cell.sente) materialSente += value;
      else materialGote += value;
      if (cell.promoted) promoted += 1;
      if (cell.type !== "K" && (cell.sente ? y <= 2 : y >= 6)) {
        const points = cell.type === "R" || cell.type === "B" ? 5 : 1;
        if (cell.sente) declarationSente += points;
        else declarationGote += points;
      }
      counts.get(cell.type)![cell.sente ? "sente" : "gote"] += 1;
    }
  });
  let handSente = 0;
  let handGote = 0;
  for (const [piece, entry] of hands) {
    materialSente += entry.sente * VALUES[piece]!;
    materialGote += entry.gote * VALUES[piece]!;
    const points = piece === "R" || piece === "B" ? 5 : 1;
    declarationSente += entry.sente * points;
    declarationGote += entry.gote * points;
    handSente += entry.sente;
    handGote += entry.gote;
    counts.get(piece)!.sente += entry.sente;
    counts.get(piece)!.gote += entry.gote;
  }
  expect([data.materialSente, data.materialGote]).toEqual([materialSente, materialGote]);
  expect(data.materialBalance).toBe(materialSente - materialGote);
  expect([data.declarationPointsSente, data.declarationPointsGote]).toEqual([
    declarationSente,
    declarationGote,
  ]);
  const kingRank = (sente: boolean): number =>
    cells.findIndex((row) => row.some((cell) => cell?.type === "K" && cell.sente === sente));
  expect(data.senteKingInCamp).toBe(kingRank(true) <= 2);
  expect(data.goteKingInCamp).toBe(kingRank(false) >= 6);
  expect([data.handCountSente, data.handCountGote]).toEqual([handSente, handGote]);
  expect(data.promotedOnBoard).toBe(promoted);
  // Attacked squares, from the movement rules alone: every
  // square a board piece steps to, and every square along a
  // sliding line up to and including the first occupied square.
  // Defended own pieces count; drops do not attack.
  const attackedSquares = (sente: boolean): Set<string> => {
    const squares = new Set<string>();
    const forward = sente ? -1 : 1;
    cells.forEach((row, y) => {
      row.forEach((cell, x) => {
        if (cell === null || cell.sente !== sente) return;
        const goldSteps: [number, number][] = [
          [0, forward],
          [-1, forward],
          [1, forward],
          [-1, 0],
          [1, 0],
          [0, -forward],
        ];
        let steps: [number, number][] = [];
        let slides: [number, number][] = [];
        if (cell.promoted && "PLNS".includes(cell.type)) steps = goldSteps;
        else if (cell.type === "P") steps = [[0, forward]];
        else if (cell.type === "L") slides = [[0, forward]];
        else if (cell.type === "N")
          steps = [
            [-1, 2 * forward],
            [1, 2 * forward],
          ];
        else if (cell.type === "S")
          steps = [
            [0, forward],
            [-1, forward],
            [1, forward],
            [-1, -forward],
            [1, -forward],
          ];
        else if (cell.type === "G") steps = goldSteps;
        else if (cell.type === "B") {
          slides = [
            [-1, -1],
            [1, -1],
            [-1, 1],
            [1, 1],
          ];
          if (cell.promoted)
            steps = [
              [0, -1],
              [0, 1],
              [-1, 0],
              [1, 0],
            ];
        } else if (cell.type === "R") {
          slides = [
            [0, -1],
            [0, 1],
            [-1, 0],
            [1, 0],
          ];
          if (cell.promoted)
            steps = [
              [-1, -1],
              [1, -1],
              [-1, 1],
              [1, 1],
            ];
        } else if (cell.type === "K") {
          for (const dx of [-1, 0, 1])
            for (const dy of [-1, 0, 1]) if (dx !== 0 || dy !== 0) steps.push([dx, dy]);
        }
        for (const [dx, dy] of steps) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx >= 0 && nx <= 8 && ny >= 0 && ny <= 8) squares.add(`${nx},${ny}`);
        }
        for (const [dx, dy] of slides) {
          let nx = x + dx;
          let ny = y + dy;
          while (nx >= 0 && nx <= 8 && ny >= 0 && ny <= 8) {
            squares.add(`${nx},${ny}`);
            if (cells[ny]![nx] !== null) break;
            nx += dx;
            ny += dy;
          }
        }
      });
    });
    return squares;
  };
  const senteAttacks = attackedSquares(true);
  const goteAttacks = attackedSquares(false);
  expect([data.attackedSquaresSente, data.attackedSquaresGote]).toEqual([
    senteAttacks.size,
    goteAttacks.size,
  ]);
  // King in check is the attacked-square definition applied to
  // the king's own square, for each side.
  const kingSquare = (sente: boolean): string => {
    for (let y = 0; y < 9; y += 1)
      for (let x = 0; x < 9; x += 1)
        if (cells[y]![x]?.type === "K" && cells[y]![x]?.sente === sente) return `${x},${y}`;
    throw new Error("no king");
  };
  expect(data.senteKingInCheck).toBe(goteAttacks.has(kingSquare(true)));
  expect(data.goteKingInCheck).toBe(senteAttacks.has(kingSquare(false)));
  expect(
    Object.fromEntries(data.pieceCounts.map((count) => [count.piece, [count.sente, count.gote]])),
  ).toEqual(
    Object.fromEntries([...counts].map(([piece, entry]) => [piece, [entry.sente, entry.gote]])),
  );
  // Legal move views agree, sort by piece kind (pawn first,
  // king last) then destination square, and carry unique
  // Japanese labels and
  // unique canonical tokens: the notation rules leave no two
  // legal moves with the same name.
  expect(data.legalMoves).toEqual(data.legalMoveSuccessors.map((move) => move.move));
  expect(data.legalMoveCount).toBe(data.legalMoves.length);
  const orderKey = (successor: (typeof data.legalMoveSuccessors)[number]): number => {
    const square = successor.move.includes("*")
      ? successor.move.slice(2)
      : successor.move.slice(2, 4);
    const destination = Number(square[0]) * 10 + (square.charCodeAt(1) - 96);
    const piece = successor.token.replace("+", "")[0]!;
    return (
      "PLNSGBRK".indexOf(piece) * 10000 + (successor.token.startsWith("+") ? 1000 : 0) + destination
    );
  };
  const keys = data.legalMoveSuccessors.map(orderKey);
  expect(keys).toEqual(keys.toSorted((a, b) => a - b));
  expect(new Set(data.legalMoves).size).toBe(data.legalMoves.length);
  expect(new Set(data.legalMoveSuccessors.map((move) => move.japanese)).size).toBe(
    data.legalMoveCount,
  );
  expect(new Set(data.legalMoveSuccessors.map((move) => move.token)).size).toBe(
    data.legalMoveCount,
  );
  for (const move of [...data.checkingMoves, ...data.capturingMoves])
    expect(data.legalMoves).toContain(move);
  expect(data.moveKinds).toEqual({
    captures: data.capturingMoves.length,
    checks: data.checkingMoves.length,
    promotions: data.legalMoves.filter((move) => move.endsWith("+")).length,
    drops: data.legalMoves.filter((move) => move.includes("*")).length,
  });
  const sideInCheck = data.sideToMove === "sente" ? data.senteKingInCheck : data.goteKingInCheck;
  expect(data.status).toBe(
    data.legalMoveCount === 0 ? "checkmate" : sideInCheck ? "check" : "normal",
  );
  expect(data.positionHash).toMatch(/^[0-9a-f]{16}$/);
  // Token and Japanese label definitions, per successor: the
  // token names the moving piece (leading "+" when promoted),
  // "-" for a plain move, "*" for a drop, "x" exactly on a
  // capture, an origin prefix only as the true origin, the
  // destination digits, trailing "+" exactly on promotion and
  // "=" exactly on declining one. The Japanese label starts
  // with the destination, names the piece by its glyph, ends
  // 成 on promotion, 不成 on declining, and carries 打 exactly
  // when a board piece of the same kind could also move there.
  for (const successor of data.legalMoveSuccessors) {
    const usi = successor.move;
    const drop = usi.includes("*");
    const destFile = usi[2]!;
    const destRank = usi[3]!.charCodeAt(0) - 96;
    const origin = drop ? null : cells[usi.charCodeAt(1) - 97]![9 - Number(usi[0])]!;
    const piece = drop ? usi[0]! : origin!.type;
    const tokenPattern = new RegExp(
      `^${origin?.promoted ? "\\+" : ""}${piece}(?:${drop ? "" : `${usi[0]}${usi.charCodeAt(1) - 96}`})?` +
        `${drop ? "\\*" : data.capturingMoves.includes(usi) ? "x" : "-"}${destFile}${destRank}` +
        `${usi.endsWith("+") ? "\\+" : "(?:=)?"}$`,
    );
    expect(successor.token, usi).toMatch(tokenPattern);
    expect(successor.japanese.endsWith("不成"), usi).toBe(successor.token.endsWith("="));
    expect(/成$/.test(successor.japanese), usi).toBe(
      usi.endsWith("+") || successor.token.endsWith("="),
    );
    expect(
      successor.japanese.startsWith(`${destFile}${"一二三四五六七八九"[destRank - 1]}`),
      usi,
    ).toBe(true);
    const glyph = origin?.promoted ? PROMOTED_GLYPHS[piece] : GLYPHS[piece];
    expect(successor.japanese, usi).toContain(glyph!);
    if (usi.endsWith("+")) expect(successor.japanese, usi).toMatch(/成$/);
    const boardAlternative = data.legalMoveSuccessors.some(
      (other) =>
        other !== successor &&
        !other.move.includes("*") &&
        other.move[2] === usi[2] &&
        other.move[3] === usi[3] &&
        cells[other.move.charCodeAt(1) - 97]![9 - Number(other.move[0])]?.type === piece &&
        // A promoted piece of the same kind has its own name
        // (と against 歩), so it never forces 打 on the drop.
        cells[other.move.charCodeAt(1) - 97]![9 - Number(other.move[0])]?.promoted === false,
    );
    expect(successor.japanese.endsWith("打"), usi).toBe(drop && boardAlternative);
  }
}

describe("conformance: legal positions", () => {
  for (const testCase of positionCases) {
    it(testCase.name, () => {
      const data = mustParse(testCase.sfen);
      expectDerivedFacts(data);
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
      expectDerivedFacts(data);
      expect(data.inputKind).toBe(testCase.inputKind);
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
