import { describe, expect, it } from "vitest";
import { encodeQueryValue, normalizeSfen, parseShogi } from "../src/shogi";

describe("shogi positions (position only)", () => {
  it("start position has 30 legal moves", () => {
    const result = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1");
    expect(result.ok && result.value.legalMoveCount).toBe(30);
    expect(result.ok && result.value.status).toBe("normal");
    expect(result.ok && result.value.pieceCounts.find((p) => p.piece === "P")).toEqual({
      piece: "P",
      sente: 9,
      gote: 9,
    });
    expect(result.ok && result.value.legalMoves).toContain("7g7f");
    expect(result.ok && result.value.legalMoves.length).toBe(30);
    expect(result.ok && result.value.boardDiagram).toContain("玉");
  });

  it("hands and promotion", () => {
    const result = parseShogi("lnsgkgsnl/1r5b1/1pppppppp/9/9/9/PPPPPPPP1/1B5R1/LNSGKGSNL w Pp 5");
    expect(result.ok && result.value.pieceCounts.find((p) => p.piece === "P")).toEqual({
      piece: "P",
      sente: 9,
      gote: 9,
    });
  });

  it("rejects illegal positions", () => {
    expect(parseShogi("9/9/9/9/9/9/9/9/9 b - 1").ok).toBe(false);
    // Nifu: two sente pawns on one file.
    expect(parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/P8/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1").ok).toBe(
      false,
    );
    // Dead pawn on the last rank.
    expect(parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/1PPPPPPPP/1B5R1/LNSGKGSNL b - 1").ok).toBe(
      true,
    );
    expect(parseShogi("Pnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1").ok).toBe(
      false,
    );
    // Too many pawns in total.
    expect(parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b P 1").ok).toBe(
      false,
    );
  });
});

describe("material scores", () => {
  it("shogi start position is balanced including hands", () => {
    const result = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1");
    if (!result.ok) throw new Error(result.error);
    // Per side: 9P + 2L + 2N + 2S + 2G + B + R = 9+6+6+10+12+8+10 = 61.
    expect(result.value.materialSente).toBe(61);
    expect(result.value.materialGote).toBe(61);
    expect(result.value.materialBalance).toBe(0);
  });

  it("shogi hands and promoted pieces score", () => {
    // Sente has a rook in hand and a promoted pawn; gote is missing both.
    const result = parseShogi("4k4/9/9/9/9/9/9/9/4K3+R b R 1");
    if (!result.ok) throw new Error(result.error);
    expect(result.value.materialSente).toBe(14 + 10);
    expect(result.value.materialGote).toBe(0);
    expect(result.value.materialBalance).toBe(24);
  });
});

describe("position normalization and symmetry", () => {
  it("normalizes SFEN hands order and counts", () => {
    const result = parseShogi("4k4/9/9/9/9/9/9/9/4K4 b p2P 1");
    expect(result.ok && result.value.canonical).toBe("4k4/9/9/9/9/9/9/9/4K4 b 2Pp");
    const initial = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1");
    expect(initial.ok && initial.value.rotationSymmetric).toBe(true);
  });
});

describe("position hashes", () => {
  it("hashes shogi positions ignoring the move number", () => {
    const sfen = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";
    const first = parseShogi(sfen);
    const later = parseShogi(sfen.replace(/ 1$/, " 41"));
    expect(first.ok && first.value.positionHash).toMatch(/^[0-9a-f]{16}$/);
    expect(first.ok && later.ok && first.value.positionHash).toBe(
      later.ok ? later.value.positionHash : "",
    );
    const goteToMove = parseShogi(sfen.replace(" b ", " w "));
    expect(goteToMove.ok && goteToMove.value.positionHash).not.toBe(
      first.ok ? first.value.positionHash : "",
    );
  });
});

describe("shogi kifu input", () => {
  it("accepts USI kifu from the initial position", () => {
    const r = parseShogi("7g7f 3c3d 2g2f");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.inputKind).toBe("usi-kifu");
    expect(r.value.movesApplied).toBe(3);
    expect(r.value.kifu).toBe("P-76 P-34 P-26");
    expect(r.value.sideToMove).toBe("gote");
    expect(r.value.moveNumber).toBe(4);
  });
  it("accepts Japanese kifu in the same window", () => {
    const r = parseShogi("▲７六歩 △３四歩 ▲２六歩");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.inputKind).toBe("japanese-kifu");
    expect(r.value.kifu).toBe("P-76 P-34 P-26");
    const usi = parseShogi("7g7f 3c3d 2g2f");
    expect(usi.ok && r.value.canonical).toBe(usi.ok ? usi.value.canonical : "");
  });
  it("handles 同, promotion, and drops in Japanese notation", () => {
    // 7六歩 3四歩 2二角成 同銀 ... then a bishop drop is not yet possible;
    // use a short capture sequence instead.
    const r = parseShogi("▲７六歩 △３四歩 ▲２二角成 △同銀");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.kifu).toBe("P-76 P-34 Bx22+ Sx22");
    expect(r.value.hands).toContain("B");
  });
  it("rejects illegal and ambiguous kifu", () => {
    expect(parseShogi("7g7e").ok).toBe(false);
    expect(parseShogi("▲７五歩").ok).toBe(false);
  });
  it("still accepts SFEN", () => {
    const r = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1");
    expect(r.ok && r.value.inputKind).toBe("sfen");
    expect(r.ok && r.value.legalMoveCount).toBe(30);
  });
});

describe("legal move successors", () => {
  it("shogi successors are canonical SFENs of the next position", () => {
    const r = parseShogi("▲７六歩");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.legalMoveSuccessors.length).toBe(r.value.legalMoveCount);
    for (const { canonical } of r.value.legalMoveSuccessors)
      expect(parseShogi(canonical).ok).toBe(true);
    const reply = r.value.legalMoveSuccessors.find((m) => m.move === "3c3d");
    expect(reply?.canonical.endsWith(" b -")).toBe(true);
  });
  it("legal moves sort by piece kind, pawn first, then destination", () => {
    const r = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const keys = r.value.legalMoveSuccessors.map(({ move, token }) => {
      const square = move.includes("*") ? move.slice(2) : move.slice(2, 4);
      const destination = Number(square[0]) * 10 + (square.charCodeAt(1) - 96);
      return "PLNSGBRK".indexOf(token.replace("+", "")[0]!) * 10000 + destination;
    });
    expect(keys).toEqual(keys.toSorted((a, b) => a - b));
    expect(r.value.legalMoveSuccessors[0]?.token).toBe("P-16");
    expect(r.value.legalMoves).toEqual(r.value.legalMoveSuccessors.map((m) => m.move));
    expect(r.value.legalMoveSuccessors[0]?.japanese).toBe("1六歩");
  });
  it("perft: every first move leaves thirty replies, 900 in two plies", () => {
    // No sente first move captures, checks, or reaches a square
    // a gote reply needs, so each of the thirty first moves
    // leaves gote the same thirty replies as the initial
    // position mirrored. Depth two only: deeper perft belongs
    // to periodic runs, not the ordinary suite.
    const r = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    let total = 0;
    for (const successor of r.value.legalMoveSuccessors) {
      const reply = parseShogi(successor.canonical);
      expect(reply.ok, successor.move).toBe(true);
      if (!reply.ok) continue;
      expect(reply.value.legalMoveCount, successor.move).toBe(30);
      total += reply.value.legalMoveCount;
    }
    expect(total).toBe(900);
  });
});

describe("successor order and display data", () => {
  it("promotion is listed before declining promotion", () => {
    const r = parseShogi("P-76 P-34");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const tokens = r.value.legalMoveSuccessors.map((m) => m.token);
    // The bishop can take 2二 with or without promoting; the
    // promoting move comes first in the legal move list.
    expect(tokens.indexOf("Bx22+")).toBeGreaterThanOrEqual(0);
    expect(tokens.indexOf("Bx22+")).toBeLessThan(tokens.indexOf("Bx22="));
    const moves = r.value.legalMoves;
    expect(moves.indexOf("8h2b+")).toBeLessThan(moves.indexOf("8h2b"));
  });
  it("hand pieces are RBGSNLP order with counts, per side", () => {
    const r = parseShogi("4k4/9/9/9/9/9/9/9/4K4 b 2PbpR");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.handPieces.sente).toEqual([
      { type: "R", glyph: "飛", count: 1 },
      { type: "P", glyph: "歩", count: 2 },
    ]);
    expect(r.value.handPieces.gote).toEqual([
      { type: "B", glyph: "角", count: 1 },
      { type: "P", glyph: "歩", count: 1 },
    ]);
    const initial = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -");
    expect(initial.ok && initial.value.handPieces).toEqual({ sente: [], gote: [] });
  });
  it("board cells are ranks 一 to 九, files 9 to 1, with sides", () => {
    const r = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.board).toHaveLength(9);
    expect(r.value.board[0]?.[0]).toEqual({ glyph: "香", sente: false });
    expect(r.value.board[0]?.[4]).toEqual({ glyph: "玉", sente: false });
    expect(r.value.board[8]?.[4]).toEqual({ glyph: "玉", sente: true });
    expect(r.value.board[8]?.[8]).toEqual({ glyph: "香", sente: true });
    expect(r.value.board[4]?.every((cell) => cell === null)).toBe(true);
  });
  it("successor tokens carry drop, capture, and origin marks", () => {
    const drop = parseShogi("P-76 P-34 Bx22+ Sx22");
    expect(drop.ok).toBe(true);
    if (!drop.ok) return;
    expect(drop.value.legalMoveSuccessors.map((m) => m.token)).toContain("B*45");
    const capture = parseShogi("P-76 P-34");
    expect(capture.ok).toBe(true);
    if (!capture.ok) return;
    expect(capture.value.legalMoveSuccessors.map((m) => m.token)).toContain("Bx22+");
  });
});

describe("successor token round-trip", () => {
  it("appending a successor token reaches exactly that successor", () => {
    for (const base of ["", "P-76", "P-76 P-34", "P-76 P-34 Bx22+ Sx22"]) {
      const r = parseShogi(
        base === "" ? "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -" : base,
      );
      expect(r.ok, base).toBe(true);
      if (!r.ok) continue;
      for (const successor of r.value.legalMoveSuccessors) {
        const kifu = base === "" ? successor.token : `${base} ${successor.token}`;
        const next = parseShogi(kifu);
        expect(next.ok, kifu).toBe(true);
        if (!next.ok) continue;
        expect(next.value.canonical, kifu).toBe(successor.canonical);
        expect(next.value.kifu, kifu).toBe(kifu);
      }
    }
  });
});

describe("shogi BOD board", () => {
  it("renders BOD with both hands and move number", () => {
    const r = parseShogi("▲７六歩 △３四歩 ▲２二角成 △同銀");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.value.boardDiagram).toContain("後手の持駒：角");
    expect(r.value.boardDiagram).toContain("先手の持駒：角");
    expect(r.value.boardDiagram).toContain("+---------------------------+");
    expect(r.value.boardDiagram).not.toContain("手数");
    expect(r.value.boardDiagram).toContain("v玉");
  });
});

describe("shogi Japanese move notation", () => {
  it("labels legal moves in Japanese", () => {
    const r = parseShogi("▲７六歩 △３四歩");
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    const labels = r.value.legalMoveSuccessors.map((m) => m.japanese);
    expect(labels).toContain("2二角成");
    expect(labels).toContain("2六歩");
  });
});

describe("positions deepening 5", () => {
  it("shogi attack and declaration points", () => {
    const start = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1");
    expect(start.ok).toBe(true);
    if (!start.ok) return;
    expect(start.value.attackedSquaresSente).toBe(start.value.attackedSquaresGote);
    expect(start.value.declarationPointsSente).toBe(0);
    expect(start.value.senteKingInCamp).toBe(false);
    expect(start.value.handCountSente).toBe(0);
    const camp = parseShogi("4K4/9/9/9/9/9/9/9/4k4 b RB 1");
    expect(camp.ok && camp.value.senteKingInCamp).toBe(true);
    expect(camp.ok && camp.value.declarationPointsSente).toBe(10);
    expect(camp.ok && camp.value.handCountSente).toBe(2);
  });
});

describe("move kinds", () => {
  it("shogi", () => {
    const start = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1");
    expect(start.ok && start.value.moveKinds).toEqual({
      captures: 0,
      checks: 0,
      promotions: 0,
      drops: 0,
    });
    const withHand = parseShogi("4k4/9/9/9/9/9/9/9/4K4 b P 1");
    expect(withHand.ok && withHand.value.moveKinds.drops).toBeGreaterThan(0);
  });
});

describe("top page shogi examples", () => {
  it("Japanese and USI kifu reach the same position", () => {
    const jp = parseShogi("▲７六歩 △３四歩 ▲２二角成 △同銀");
    const usi = parseShogi("7g7f 3c3d 8h2b+ 3a2b");
    expect(jp.ok).toBe(true);
    expect(usi.ok).toBe(true);
    if (!jp.ok || !usi.ok) return;
    expect(jp.value.canonical).toBe(usi.value.canonical);
    expect(jp.value.movesApplied).toBe(4);
  });
});

describe("shogi canonical kifu forms", () => {
  const canonicalJp = "☗7六歩☖3四歩☗2二角成☖同銀";
  const canonicalKif = "P-76 P-34 Bx22+ Sx22";
  it("canonical forms from any input form", () => {
    for (const input of [
      canonicalJp,
      "▲７六歩 △３四歩 ▲２二角成 △同銀",
      "7六歩3四歩2二角成同銀",
      canonicalKif,
      "P7f P3d Bx2b+ Sx2b",
      "7g7f_3c3d_8h2b+_3a2b",
      "7g7f 3c3d 8h2b+ 3a2b",
      "7g7f/3c3d/8h2b+/3a2b",
      "7g7f3c3d8h2b+3a2b",
    ]) {
      const r = parseShogi(input);
      expect(r.ok, input).toBe(true);
      if (!r.ok) continue;
      expect(r.value.kifu).toBe(canonicalKif);
      expect(r.value.kifuJapanese).toBe(canonicalJp);
    }
  });
  it("slash USI kifu is not mistaken for SFEN, and vice versa", () => {
    const kifu = parseShogi(canonicalKif);
    expect(kifu.ok && kifu.value.inputKind).toBe("kif");
    const sfen = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1");
    expect(sfen.ok && sfen.value.inputKind).toBe("sfen");
    expect(sfen.ok && sfen.value.kifu).toBeNull();
  });
  it("drop moves in concatenated and slash USI", () => {
    // 7g7f 3c3d 8h2b+ 3a2b B*4e ... bishop drop after capture.
    const slash = parseShogi("7g7f_3c3d_8h2b+_3a2b/B*4e");
    const concat = parseShogi("7g7f3c3d8h2b+3a2bB*4e");
    expect(slash.ok).toBe(true);
    expect(concat.ok).toBe(true);
    if (!slash.ok || !concat.ok) return;
    expect(slash.value.kifu).toBe("P-76 P-34 Bx22+ Sx22 B*45");
    expect(concat.value.canonical).toBe(slash.value.canonical);
    expect(slash.value.kifuJapanese).toContain("☗4五角");
    expect(slash.value.kifuJapanese).not.toContain("角打");
  });
});

describe("checking and capturing moves", () => {
  it("shogi initial position has no checks or captures", () => {
    const r = parseShogi("lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1");
    expect(r.ok && r.value.checkingMoves).toEqual([]);
    expect(r.ok && r.value.capturingMoves).toEqual([]);
  });
});

describe("canonical permalink forms", () => {
  it("ASCII kifu forms canonicalise to hyphenated piece-destination digits", () => {
    for (const input of ["P-76 P-34", "P76 P34", "P-7f P-3d", "P7f P3d", "7g7f 3c3d"]) {
      const r = parseShogi(input);
      expect(r.ok, input).toBe(true);
      if (!r.ok) continue;
      expect(r.value.kifu).toBe("P-76 P-34");
    }
    const compact = parseShogi("P-76 P-34");
    expect(compact.ok && compact.value.inputKind).toBe("kif");
    const square = parseShogi("P7f P3d");
    expect(square.ok && square.value.inputKind).toBe("kif");
    const usi = parseShogi("7g7f 3c3d");
    expect(usi.ok && usi.value.inputKind).toBe("usi-kifu");
  });

  it("Japanese kifu in any marker/digit combination canonicalises to P-76 form", () => {
    for (const input of [
      "☗7六歩☖3四歩☗2二角成☖同銀",
      "▲７六歩△３四歩▲２二角成△同銀",
      "▲7六歩 △3四歩 ▲2二角成 △同銀",
      "☗７六歩 ☖３四歩 ☗２二角成 ☖同銀",
      "７六歩３四歩２二角成同銀",
    ]) {
      const r = parseShogi(input);
      expect(r.ok, input).toBe(true);
      if (!r.ok) continue;
      expect(r.value.inputKind).toBe("japanese-kifu");
      expect(r.value.kifu).toBe("P-76 P-34 Bx22+ Sx22");
      expect(r.value.kifuJapanese).toBe("☗7六歩☖3四歩☗2二角成☖同銀");
    }
  });

  it("canonical kifu marks drops, promoted pieces, non-promotion, ambiguity", () => {
    // Drop after the bishop exchange.
    const drop = parseShogi("P-76 P-34 Bx22+ Sx22 B*45");
    expect(drop.ok && drop.value.kifu).toBe("P-76 P-34 Bx22+ Sx22 B*45");
    // Legal move labels: destination plus 同 on the previous square.
    const sameSquare = parseShogi("P-76 P-34 B-33+");
    expect(
      sameSquare.ok && sameSquare.value.legalMoveSuccessors.some((m) => m.japanese === "3三同角"),
    ).toBe(true);
    const dropSquare = parseShogi("P7f P3d Bx2b+ Sx2b B*4e");
    expect(dropSquare.ok && dropSquare.value.kifu).toBe("P-76 P-34 Bx22+ Sx22 B*45");
    // Declining an available promotion is canonically "="; omitting
    // it on input redirects to the "=" form.
    const decline = parseShogi("7g7f 3c3d 8h2b 3a2b");
    expect(decline.ok && decline.value.kifu).toBe("P-76 P-34 Bx22= Sx22");
    const declineNoMark = parseShogi("P-76 P-34 Bx22 Sx22");
    expect(declineNoMark.ok && declineNoMark.value.kifu).toBe("P-76 P-34 Bx22= Sx22");
    const declineCompact = parseShogi("P-76 P-34 Bx22= Sx22");
    expect(declineCompact.ok && declineCompact.value.canonical).toBe(
      decline.ok ? decline.value.canonical : "",
    );
    // Both golds can reach 5八 at the start: natural left/right marks.
    const gold = parseShogi("6i5h");
    expect(gold.ok && gold.value.kifu).toBe("G69-58");
    expect(gold.ok && gold.value.kifuJapanese).toBe("☗5八金左");
    const goldRight = parseShogi("4i5h");
    expect(goldRight.ok && goldRight.value.kifuJapanese).toBe("☗5八金右");
    const goldCompact = parseShogi("G69-58");
    expect(goldCompact.ok && goldCompact.value.canonical).toBe(gold.ok ? gold.value.canonical : "");
    expect(parseShogi("G58").ok).toBe(false);
    const goldHyphenless = parseShogi("G69-58");
    expect(goldHyphenless.ok && goldHyphenless.value.kifu).toBe("G69-58");
    // Omitting x on a capture redirects to the x form.
    const captureNoX = parseShogi("P-76 P-34 B22+ S22");
    expect(captureNoX.ok && captureNoX.value.kifu).toBe("P-76 P-34 Bx22+ Sx22");
    const captureHyphen = parseShogi("P-76 P-34 B-22+ S-22");
    expect(captureHyphen.ok && captureHyphen.value.kifu).toBe("P-76 P-34 Bx22+ Sx22");
    // Non-standard spellings are illegal: x on a non-capture, "="
    // where no promotion was available, and parenthesised origin.
    expect(parseShogi("P-76 P-34 Bx-22+").ok).toBe(false);
    expect(parseShogi("Px76").ok).toBe(false);
    expect(parseShogi("P-76=").ok).toBe(false);
    expect(parseShogi("G58(69)").ok).toBe(false);
  });

  it("Japanese kifu accepts only natural disambiguation and 不成", () => {
    const left = parseShogi("☗5八金左");
    const right = parseShogi("▲５八金右");
    expect(left.ok && left.value.kifu).toBe("G69-58");
    expect(right.ok && right.value.kifu).toBe("G49-58");
    // Parentheses are never supported, halfwidth or fullwidth.
    expect(parseShogi("☗5八金(69)").ok).toBe(false);
    expect(parseShogi("▲５八金（６９）").ok).toBe(false);
    // Missing, wrong, and redundant disambiguation are all illegal.
    expect(parseShogi("☗5八金").ok).toBe(false);
    expect(parseShogi("☗5八金直").ok).toBe(false);
    expect(parseShogi("☗5八金左上").ok).toBe(false);
    expect(parseShogi("☗7六歩直不成").ok).toBe(false);
    // Declining an available promotion requires 不成; bare is illegal.
    const decline = parseShogi("☗7六歩☖3四歩☗2二角不成");
    expect(decline.ok && decline.value.kifu).toBe("P-76 P-34 Bx22=");
    expect(decline.ok && decline.value.kifuJapanese).toBe("☗7六歩☖3四歩☗2二角不成");
    expect(parseShogi("☗7六歩☖3四歩☗2二角").ok).toBe(false);
    expect(parseShogi("☗7六歩不成").ok).toBe(false);
    // 打 only where a board piece could also move to the same square.
    const drop = parseShogi("☗7六歩☖3四歩☗2二角成☖同銀☗4五角");
    expect(drop.ok && drop.value.kifu).toBe("P-76 P-34 Bx22+ Sx22 B*45");
    expect(parseShogi("☗7六歩☖3四歩☗2二角成☖同銀☗4五角打").ok).toBe(false);
    const ambiguousDrop = parseShogi("4k4/9/9/9/9/9/9/9/3GK4 b G");
    expect(ambiguousDrop.ok).toBe(true);
    if (ambiguousDrop.ok) {
      const labels = ambiguousDrop.value.legalMoveSuccessors.map((m) => m.japanese);
      expect(labels).toContain("5八金");
      expect(labels).toContain("5八金打");
      expect(labels).toContain("4八金");
      expect(labels).not.toContain("4八金打");
    }
    // 龍 on input canonicalises to 竜, the official JSA glyph.
    const dragon = parseShogi(
      "☗7六歩☖3四歩☗2六歩☖8四歩☗2五歩☖8五歩☗2四歩☖同歩☗同飛☖3二金☗2二飛成☖4二金☗3二龍",
    );
    expect(dragon.ok && dragon.value.kifuJapanese).toContain("☗3二竜");
    expect(dragon.ok && dragon.value.kifuJapanese).not.toContain("龍");
  });

  it("Japanese disambiguation follows movement, straight, and combined marks", () => {
    const labels = (sfen: string): string[] => {
      const r = parseShogi(sfen);
      expect(r.ok, sfen).toBe(true);
      return r.ok ? r.value.legalMoveSuccessors.map((m) => m.japanese) : [];
    };
    // Movement alone identifies each gold, so it takes priority.
    expect(labels("4k4/2G6/G8/9/9/9/9/9/4K4 b -")).toEqual(
      expect.arrayContaining(["8二金上", "8二金寄"]),
    );
    // Gold straight up beside another gold is 直, not 上.
    expect(labels("4k4/9/9/9/9/9/9/9/1GG5K b -")).toEqual(
      expect.arrayContaining(["7八金左", "7八金直"]),
    );
    // Three-plus promoted pawns: combined 左上 only where needed.
    expect(labels("4k4/9/9/9/9/9/1+P7/+P8/+P+P+P5K b -")).toEqual(
      expect.arrayContaining(["8八と右", "8八と直", "8八と左上", "8八と寄", "8八と引"]),
    );
    // Dragons never use 直; left/right compare the candidate origins.
    expect(labels("4k4/9/9/9/9/9/9/9/+R+R6K b -")).toEqual(
      expect.arrayContaining(["8八竜左", "8八竜右"]),
    );
    expect(labels("8k/4+R4/7+R1/9/9/9/9/9/4K4 b -")).toEqual(
      expect.arrayContaining(["4三竜寄", "4三竜引"]),
    );
  });

  it("SFEN ply is optional on input and omitted from the canonical form", () => {
    const board = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL";
    const noPly = parseShogi(`${board} b -`);
    expect(noPly.ok).toBe(true);
    if (!noPly.ok) return;
    expect(noPly.value.moveNumber).toBe(1);
    expect(noPly.value.canonical).toBe(`${board} b -`);
    const withPly = parseShogi(`${board} b - 41`);
    expect(withPly.ok && withPly.value.moveNumber).toBe(41);
    expect(withPly.ok && withPly.value.canonical).toBe(`${board} b -`);
  });

  it("query values encode spaces as +, never %20", () => {
    expect(encodeQueryValue("P-76 P-34 Bx22+ Sx22")).toBe("P-76+P-34+Bx22%2B+Sx22");
    expect(encodeQueryValue("lnsgkgsnl/1r5b1 b -")).toBe("lnsgkgsnl%2F1r5b1+b+-");
    expect(encodeQueryValue("P-76 P-34")).not.toContain("%20");
    expect(encodeQueryValue("")).toBe("");
    // ☗ is U+2617, UTF-8 E2 98 97, percent-encoded byte by byte.
    expect(encodeQueryValue("☗7六歩")).toBe("%E2%98%977%E5%85%AD%E6%AD%A9");
  });
});

describe("normalizeSfen", () => {
  // Board fixture built by square: index 0 is 9一, files run
  // 9 to 1 across a rank, ranks run 一 to 九.
  function boardWith(
    pieces: readonly { square: string; type: string; promoted: boolean; sente: boolean }[],
  ) {
    const board: ({ type: string; promoted: boolean; sente: boolean } | null)[] = Array.from(
      { length: 81 },
      () => null,
    );
    for (const piece of pieces) {
      const file = Number(piece.square[0]);
      const rank = Number(piece.square[1]);
      board[(rank - 1) * 9 + (9 - file)] = {
        type: piece.type,
        promoted: piece.promoted,
        sente: piece.sente,
      };
    }
    return board;
  }

  it("writes maximal empty runs, promotion marks and side case", () => {
    const board = boardWith([
      { square: "51", type: "K", promoted: false, sente: false },
      { square: "55", type: "B", promoted: true, sente: true },
      { square: "59", type: "K", promoted: false, sente: true },
      { square: "91", type: "L", promoted: false, sente: false },
      { square: "19", type: "L", promoted: true, sente: true },
    ]);
    // Hands come out RBGSNLP, sente before gote, however the map
    // was built; a count of one carries no digit and a zero
    // count is omitted entirely.
    const hands = new Map([
      ["P", { sente: 2, gote: 1 }],
      ["R", { sente: 0, gote: 1 }],
      ["G", { sente: 1, gote: 0 }],
    ]);
    expect(normalizeSfen(board, "b", hands)).toBe("l3k4/9/9/9/4+B4/9/9/9/4K3+L b G2Prp");
  });

  it("writes an empty board and empty hands in full", () => {
    expect(normalizeSfen(boardWith([]), "w", new Map())).toBe("9/9/9/9/9/9/9/9/9 w -");
    // A hand map holding only zeros is still empty hands.
    expect(normalizeSfen(boardWith([]), "b", new Map([["P", { sente: 0, gote: 0 }]]))).toBe(
      "9/9/9/9/9/9/9/9/9 b -",
    );
  });

  it("keeps two-digit hand counts", () => {
    const hands = new Map([["P", { sente: 18, gote: 10 }]]);
    expect(normalizeSfen(boardWith([]), "b", hands)).toBe("9/9/9/9/9/9/9/9/9 b 18P10p");
  });
});
