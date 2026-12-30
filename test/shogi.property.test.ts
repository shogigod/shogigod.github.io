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

// Total pieces on board and in hands in a canonical SFEN: board
// letters plus hand counts. A move never creates or destroys a
// piece; a capture only moves one from board to hand.
function totalPieces(canonical: string): number {
  const [board, , hands] = canonical.split(" ");
  let total = [...board!].filter((ch) => /[A-Za-z]/.test(ch)).length;
  if (hands !== "-") {
    for (const match of hands!.matchAll(/(\d*)([A-Za-z])/g)) {
      total += match[1] === "" ? 1 : Number(match[1]);
    }
  }
  return total;
}

// Invariants every reachable position must satisfy.
function expectPositionInvariants(data: ShogiData): void {
  // Canonical SFEN is a fixed point of parsing.
  expect(mustParse(data.canonical).canonical).toBe(data.canonical);
  // Legal move views agree with each other.
  expect(data.legalMoves).toEqual(data.legalMoveSuccessors.map((m) => m.move));
  expect(data.legalMoveCount).toBe(data.legalMoves.length);
  expect(new Set(data.legalMoves).size).toBe(data.legalMoves.length);
  // Legal moves sort by piece kind, pawn first, then destination.
  const keys = data.legalMoveSuccessors.map(
    (successor) =>
      "PLNSGBRK".indexOf(successor.token.replace("+", "")[0]!) * 10000 +
      (successor.token.startsWith("+") ? 1000 : 0) +
      destinationOf(successor.move),
  );
  expect(keys).toEqual(keys.toSorted((a, b) => a - b));
  // Every successor carries a Japanese label; the chosen successor
  // is reparsed at each step of the game below.
  for (const successor of data.legalMoveSuccessors) {
    expect(successor.japanese.length).toBeGreaterThan(0);
    expect(successor.canonical).toMatch(/^[0-9a-zA-Z+/]+ [bw] (?:-|[0-9A-Za-z]+)$/);
    // The turn passes to the other side and no piece is created
    // or destroyed by the move.
    expect(successor.canonical.split(" ")[1]).toBe(data.sideToMove === "sente" ? "w" : "b");
    expect(totalPieces(successor.canonical)).toBe(totalPieces(data.canonical));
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
  // Drops and promotions are read off the USI notation itself:
  // "*" marks a drop and a trailing "+" marks promotion.
  expect(data.moveKinds.drops).toBe(data.legalMoves.filter((m) => m.includes("*")).length);
  expect(data.moveKinds.promotions).toBe(data.legalMoves.filter((m) => m.endsWith("+")).length);
  // No two legal moves share a Japanese label or a canonical
  // token; the disambiguation rules exist to keep names unique.
  expect(new Set(data.legalMoveSuccessors.map((m) => m.japanese)).size).toBe(data.legalMoveCount);
  expect(new Set(data.legalMoveSuccessors.map((m) => m.token)).size).toBe(data.legalMoveCount);
  for (const successor of data.legalMoveSuccessors) {
    expect(successor.token).toMatch(/^\+?[PLNSGBRK](?:[1-9][1-9])?(?:-|\*|x)[1-9][1-9][+=]?$/);
    // A drop token drops the piece its USI move drops, on the
    // same square; a capture token carries x, others never do.
    if (successor.move.includes("*")) {
      expect(successor.token.startsWith(`${successor.move[0]}*`)).toBe(true);
    }
    expect(successor.token.includes("x")).toBe(data.capturingMoves.includes(successor.move));
  }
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
  // Display data agrees with the position: a 9x9 board holding
  // exactly one 玉 per side, promoted glyphs counted by
  // promotedOnBoard, and hands in RBGSNLP order whose counts sum
  // to the hand totals. Board plus hands is the full 40 pieces.
  expect(data.board).toHaveLength(9);
  const cells = data.board.flat();
  expect(cells).toHaveLength(81);
  const occupied = cells.filter((cell) => cell !== null);
  expect(occupied.filter((cell) => cell.glyph === "玉" && cell.sente)).toHaveLength(1);
  expect(occupied.filter((cell) => cell.glyph === "玉" && !cell.sente)).toHaveLength(1);
  expect(occupied.filter((cell) => "と杏圭全馬竜".includes(cell.glyph))).toHaveLength(
    data.promotedOnBoard,
  );
  for (const [hand, total] of [
    [data.handPieces.sente, data.handCountSente],
    [data.handPieces.gote, data.handCountGote],
  ] as const) {
    expect(hand.map((piece) => piece.type)).toEqual(
      [..."RBGSNLP"].filter((type) => hand.some((piece) => piece.type === type)),
    );
    expect(hand.every((piece) => piece.count > 0)).toBe(true);
    expect(hand.reduce((sum, piece) => sum + piece.count, 0)).toBe(total);
  }
  expect(occupied.length + data.handCountSente + data.handCountGote).toBe(40);
}

// Board cells of a canonical SFEN, rank 1 first, file 9 first;
// a cell is null or a piece token such as "P", "+B" or "r".
type Cells = readonly (readonly (string | null)[])[];

function parseCells(sfen: string): Cells {
  return sfen
    .split(" ")[0]!
    .split("/")
    .map((rank) => {
      const cells: (string | null)[] = [];
      for (let i = 0; i < rank.length; i += 1) {
        const ch = rank[i]!;
        if (/[1-9]/.test(ch)) {
          for (let n = 0; n < Number(ch); n += 1) cells.push(null);
        } else if (ch === "+") {
          cells.push(`+${rank[i + 1]!}`);
          i += 1;
        } else {
          cells.push(ch);
        }
      }
      return cells;
    });
}

// Canonical board field: maximal empty-run digits.
function serializeCells(cells: Cells): string {
  return cells
    .map((rank) => {
      let text = "";
      let empty = 0;
      for (const cell of rank) {
        if (cell === null) empty += 1;
        else {
          if (empty > 0) text += String(empty);
          empty = 0;
          text += cell;
        }
      }
      if (empty > 0) text += String(empty);
      return text;
    })
    .join("/");
}

// Hand counts per piece kind from a canonical hand field.
function parseHands(field: string): Map<string, { sente: number; gote: number }> {
  const counts = new Map<string, { sente: number; gote: number }>();
  for (const piece of "RBGSNLP") counts.set(piece, { sente: 0, gote: 0 });
  if (field !== "-") {
    for (const match of field.matchAll(/(\d*)([A-Za-z])/g)) {
      const count = match[1] === "" ? 1 : Number(match[1]);
      const entry = counts.get(match[2]!.toUpperCase())!;
      if (match[2] === match[2]!.toUpperCase()) entry.sente += count;
      else entry.gote += count;
    }
  }
  return counts;
}

// Canonical hand field: RBGSNLP order, sente before gote.
function serializeHands(
  counts: ReadonlyMap<string, { sente: number; gote: number }>,
  swapSides: boolean,
): string {
  let hands = "";
  for (const sente of [true, false]) {
    for (const piece of "RBGSNLP") {
      const entry = counts.get(piece)!;
      const n = sente !== swapSides ? entry.sente : entry.gote;
      if (n > 0) hands += `${n > 1 ? n : ""}${sente ? piece : piece.toLowerCase()}`;
    }
  }
  return hands === "" ? "-" : hands;
}

// The same position mirrored left-right: files reverse, the side
// to move and the hands stay. The rules are mirror-symmetric, so
// every derived fact must be identical.
function mirrorSfen(sfen: string): string {
  const [, turn, hands] = sfen.split(" ");
  const mirrored = parseCells(sfen).map((rank) => [...rank].reverse());
  return `${serializeCells(mirrored)} ${turn} ${hands}`;
}

// One cell with its side swapped.
function swapSide(cell: string | null): string | null {
  if (cell === null) return null;
  const promoted = cell.startsWith("+");
  const letter = promoted ? cell[1]! : cell;
  const swapped = letter === letter.toUpperCase() ? letter.toLowerCase() : letter.toUpperCase();
  return promoted ? `+${swapped}` : swapped;
}

// The same position rotated 180 degrees with sides swapped: the
// board turns, hands swap, and the other side moves. Every
// derived fact must swap sente and gote.
function rotateSfen(sfen: string): string {
  const [, turn, hands] = sfen.split(" ");
  const cells = parseCells(sfen);
  const rotated = cells.map((rank, y) => rank.map((_, x) => swapSide(cells[8 - y]![8 - x]!)));
  return `${serializeCells(rotated)} ${turn === "b" ? "w" : "b"} ${serializeHands(parseHands(hands!), true)}`;
}

// One USI square mirrored left-right: the file reverses, the
// rank stays.
function mirrorSquare(square: string): string {
  return `${10 - Number(square[0])}${square[1]}`;
}

// One USI square rotated 180 degrees: file and rank reverse.
function rotateSquare(square: string): string {
  return `${10 - Number(square[0])}${String.fromCharCode(202 - square.charCodeAt(1))}`;
}

// One USI move under a square transform: a drop keeps its
// piece, a board move transforms both squares, and a trailing
// promotion mark stays.
function transformMove(move: string, square: (square: string) => string): string {
  if (move.includes("*")) return `${move[0]}*${square(move.slice(2))}`;
  return `${square(move.slice(0, 2))}${square(move.slice(2, 4))}${move.slice(4)}`;
}

// A move set under a square transform, sorted for comparison.
function transformMoves(moves: readonly string[], square: (square: string) => string): string[] {
  return moves.map((move) => transformMove(move, square)).sort();
}

// Mirror image keeps every derived fact.
function expectMirror(data: ShogiData): void {
  const mirrored = mustParse(mirrorSfen(data.canonical));
  expect(mirrored.canonical).toBe(mirrorSfen(data.canonical));
  expect(mirrored.sideToMove).toBe(data.sideToMove);
  expect(mirrored.status).toBe(data.status);
  expect(mirrored.legalMoveCount).toBe(data.legalMoveCount);
  expect(mirrored.moveKinds).toEqual(data.moveKinds);
  expect([mirrored.materialSente, mirrored.materialGote]).toEqual([
    data.materialSente,
    data.materialGote,
  ]);
  expect([mirrored.attackedSquaresSente, mirrored.attackedSquaresGote]).toEqual([
    data.attackedSquaresSente,
    data.attackedSquaresGote,
  ]);
  expect([mirrored.declarationPointsSente, mirrored.declarationPointsGote]).toEqual([
    data.declarationPointsSente,
    data.declarationPointsGote,
  ]);
  expect([mirrored.handCountSente, mirrored.handCountGote]).toEqual([
    data.handCountSente,
    data.handCountGote,
  ]);
  expect([mirrored.senteKingInCamp, mirrored.goteKingInCamp]).toEqual([
    data.senteKingInCamp,
    data.goteKingInCamp,
  ]);
  expect([mirrored.senteKingInCheck, mirrored.goteKingInCheck]).toEqual([
    data.senteKingInCheck,
    data.goteKingInCheck,
  ]);
  expect(mirrored.promotedOnBoard).toBe(data.promotedOnBoard);
  expect(mirrored.rotationSymmetric).toBe(data.rotationSymmetric);
  expect(mirrored.pieceCounts).toEqual(data.pieceCounts);
  // The legal, checking and capturing move sets are the mirror
  // images of the original sets, move for move.
  expect([...mirrored.legalMoves].sort()).toEqual(transformMoves(data.legalMoves, mirrorSquare));
  expect([...mirrored.checkingMoves].sort()).toEqual(
    transformMoves(data.checkingMoves, mirrorSquare),
  );
  expect([...mirrored.capturingMoves].sort()).toEqual(
    transformMoves(data.capturingMoves, mirrorSquare),
  );
}

// Rotation swaps every sente/gote fact.
function expectRotation(data: ShogiData): void {
  const rotated = mustParse(rotateSfen(data.canonical));
  expect(rotated.canonical).toBe(rotateSfen(data.canonical));
  expect(rotated.sideToMove).toBe(data.sideToMove === "sente" ? "gote" : "sente");
  expect(rotated.status).toBe(data.status);
  expect(rotated.legalMoveCount).toBe(data.legalMoveCount);
  expect(rotated.moveKinds).toEqual(data.moveKinds);
  expect([rotated.materialSente, rotated.materialGote]).toEqual([
    data.materialGote,
    data.materialSente,
  ]);
  expect([rotated.attackedSquaresSente, rotated.attackedSquaresGote]).toEqual([
    data.attackedSquaresGote,
    data.attackedSquaresSente,
  ]);
  expect([rotated.declarationPointsSente, rotated.declarationPointsGote]).toEqual([
    data.declarationPointsGote,
    data.declarationPointsSente,
  ]);
  expect([rotated.handCountSente, rotated.handCountGote]).toEqual([
    data.handCountGote,
    data.handCountSente,
  ]);
  expect([rotated.senteKingInCamp, rotated.goteKingInCamp]).toEqual([
    data.goteKingInCamp,
    data.senteKingInCamp,
  ]);
  expect([rotated.senteKingInCheck, rotated.goteKingInCheck]).toEqual([
    data.goteKingInCheck,
    data.senteKingInCheck,
  ]);
  expect(rotated.promotedOnBoard).toBe(data.promotedOnBoard);
  expect(rotated.rotationSymmetric).toBe(data.rotationSymmetric);
  expect(
    rotated.pieceCounts.map((count) => ({
      piece: count.piece,
      sente: count.gote,
      gote: count.sente,
    })),
  ).toEqual(data.pieceCounts);
  // The legal, checking and capturing move sets are the
  // rotations of the original sets, move for move: a drop
  // keeps its piece letter, which USI writes uppercase for
  // either side.
  expect([...rotated.legalMoves].sort()).toEqual(transformMoves(data.legalMoves, rotateSquare));
  expect([...rotated.checkingMoves].sort()).toEqual(
    transformMoves(data.checkingMoves, rotateSquare),
  );
  expect([...rotated.capturingMoves].sort()).toEqual(
    transformMoves(data.capturingMoves, rotateSquare),
  );
  // Rotating twice returns the original position.
  expect(rotateSfen(rotated.canonical)).toBe(data.canonical);
  expect(mirrorSfen(mirrorSfen(data.canonical))).toBe(data.canonical);
}

describe("shogi property tests", () => {
  it("query encoding round-trips and never emits %20 or a literal space", () => {
    fc.assert(
      fc.property(fc.string(), (value) => {
        const encoded = encodeQueryValue(value);
        expect(encoded).not.toContain("%20");
        expect(encoded).not.toContain(" ");
        // A literal "+" in the value encodes as %2B, so every
        // "+" in the output comes from a space, one for one.
        expect(encoded.split("+").length - 1).toBe(value.split(" ").length - 1);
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

  it("arbitrary move-token sequences never throw and accepted kifu is a fixed point", () => {
    // Tokens drawn from the compact/USI/Japanese alphabets, so
    // many sequences parse partway before failing; none may throw,
    // and any accepted sequence canonicalises to kifu that
    // reparses to itself and to the same position.
    const token = fc.constantFrom(
      "P-76",
      "P34",
      "7g7f",
      "Bx22+",
      "B*45",
      "G-58",
      "☗7六歩",
      "3四歩",
      "同銀",
      "5八金左",
      "K-58",
      "P-26",
      "8h2b+",
      "成香",
      "9二成香",
      "投了",
    );
    fc.assert(
      fc.property(fc.array(token, { maxLength: 12 }), (tokens) => {
        const result = parseShogi(tokens.join(" "));
        if (result.ok && result.value.kifu !== null && result.value.kifu !== "") {
          const again = mustParse(result.value.kifu);
          expect(again.kifu).toBe(result.value.kifu);
          expect(again.canonical).toBe(result.value.canonical);
          expect(again.kifuJapanese).toBe(result.value.kifuJapanese);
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
        // The reached position, mirrored and rotated, keeps or
        // swaps every derived fact as the rules require.
        expectMirror(data);
        expectRotation(data);
      }),
      // Bounded so the whole suite stays in seconds under
      // parallel load; measured about 0.6s at 10 runs after the
      // hash/movement caching, so 25 runs stays near 1.5s.
      { numRuns: 25 },
    );
  });

  it("mirror and rotation symmetry hold on fixed positions", () => {
    for (const input of [
      INITIAL_SFEN,
      "P-76 P-34 Bx22+ Sx22",
      "4k4/9/9/9/4+B4/9/9/9/4K4 b GPrp",
      "4k4/1BG6/R8/9/9/9/8r/7b1/4K1g2 b Pp",
      "4k4/4G4/4G4/9/9/9/9/9/4K4 w -",
      // Gote to move, a check to answer, a pin, and hands split
      // between the sides: mirror and rotation must still swap
      // or keep every derived fact as the rules require.
      "8k/9/9/9/9/4n4/9/9/4K4 w -",
      "8k/9/9/9/9/9/9/3Gs4/4K4 b -",
      "8k/9/9/9/b8/9/9/3R5/4K4 b -",
      "4k4/9/9/9/9/9/9/9/4K4 b 2G2g",
      // Gote horse and dragon in the centre, gote to move.
      "8k/9/9/9/4+b4/9/9/9/4K4 w -",
      "k8/9/9/9/4+r4/9/9/9/8K w -",
    ]) {
      const data = mustParse(input);
      expectMirror(data);
      expectRotation(data);
    }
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
          expect(token).toMatch(/^\+?[PLNSGBRK](?:[1-9][1-9])?(?:-|\*|x)[1-9][1-9][+=]?$/);
        }
        const byKifu = mustParse(kifu);
        expect(byKifu.canonical).toBe(data.canonical);
        expect(byKifu.kifu).toBe(kifu);
        // Japanese kifu reaches the same position and is canonical too.
        const byJapanese = mustParse(byUsi.kifuJapanese!);
        expect(byJapanese.canonical).toBe(data.canonical);
        expect(byJapanese.kifu).toBe(kifu);
        expect(byJapanese.kifuJapanese).toBe(byUsi.kifuJapanese);
        // The hyphen may be omitted on input: the hyphenless
        // spelling of the same game reaches the same position
        // and canonicalises back to the hyphenated form.
        const byHyphenless = mustParse(kifu.replaceAll("-", ""));
        expect(byHyphenless.canonical).toBe(data.canonical);
        expect(byHyphenless.kifu).toBe(kifu);
        // USI needs no separators, and slash or underscore
        // separators read as the same game.
        for (const spelling of [usiMoves.join(""), usiMoves.join("/"), usiMoves.join("_")]) {
          const bySpelling = mustParse(spelling);
          expect(bySpelling.canonical).toBe(data.canonical);
          expect(bySpelling.kifu).toBe(kifu);
        }
        // The permalink query value decodes back to the canonical kifu.
        expect(decodeURIComponent(encodeQueryValue(kifu).replaceAll("+", "%20"))).toBe(kifu);
      }),
      { numRuns: 30 },
    );
  });
});
