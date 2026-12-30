"use client";

// Board, piece stands, and legal move list.

import { useState } from "react";

import { KOMA_SCALE } from "./koma";
import { LegalMoves } from "./moves";
import { encodeQueryValue, type ShogiData } from "../src/shogi";

// URL form of canonical kifu: hyphens and "=" dropped, URL only.
export function urlKifu(kifu: string): string {
  return kifu.replaceAll("-", "").replaceAll("=", "");
}

export type Successor = ShogiData["legalMoveSuccessors"][number];

// Successor permalink: kifu when reached by moves, else SFEN.
export function successorHref(move: Successor, movesBase: string | null, lang: string): string {
  const base =
    movesBase === null
      ? `/?sfen=${encodeQueryValue(move.canonical)}`
      : `/?kifu=${encodeQueryValue(
          urlKifu(movesBase === "" ? move.token : `${movesBase} ${move.token}`),
        )}`;
  return `${base}&lang=${lang}`;
}

// USI move split: origin square or drop type, destination square.
function moveSquares(move: Successor): { from: string; to: string } {
  return move.move.includes("*")
    ? { from: move.move.slice(0, 2), to: move.move.slice(2, 4) }
    : { from: move.move.slice(0, 2), to: move.move.slice(2, 4) };
}

// Square name for a board cell: files 9-1, ranks a-i.
function squareName(x: number, y: number): string {
  return `${9 - x}${"abcdefghi"[y]}`;
}

type Selection = { readonly from: string } | null;

// Piece image file by glyph; gote pieces render rotated 180 degrees.
const KOMA: Readonly<Record<string, string>> = {
  歩: "P",
  と: "+P",
  香: "L",
  杏: "+L",
  桂: "N",
  圭: "+N",
  銀: "S",
  全: "+S",
  金: "G",
  角: "B",
  馬: "+B",
  飛: "R",
  竜: "+R",
  玉: "K",
  王: "K",
};

function Koma({ glyph, gote }: { glyph: string; gote?: boolean }) {
  // Gote pieces have their own graphics (SFEN name plus "1", the
  // king as 王); text stays 玉 for both kings. No rotation.
  const base = KOMA[glyph];
  const file = base === undefined ? undefined : gote === true ? `${base}1` : base;
  if (file === undefined) return <>{glyph}</>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="koma"
      src={`/koma/${file}.svg`}
      alt={glyph}
      draggable={false}
      style={{ "--koma-scale": KOMA_SCALE[file] ?? 1 } as React.CSSProperties}
    />
  );
}

// One piece stand; the side to move can select a drop.
function HandStand({
  pieces,
  gote,
  selectable,
  selection,
  onSelect,
}: {
  pieces: ShogiData["handPieces"]["sente"];
  gote: boolean;
  selectable: boolean;
  selection: Selection;
  onSelect: (from: string) => void;
}) {
  return (
    <p className={gote ? "hand gote" : "hand"}>
      {pieces.map((piece) => {
        const from = `${piece.type}*`;
        const label = (
          <>
            <Koma glyph={piece.glyph} gote={gote} />
            {piece.count > 1 ? piece.count : null}
          </>
        );
        return selectable ? (
          <button
            key={piece.type}
            type="button"
            className={selection?.from === from ? "selected" : undefined}
            onClick={() => onSelect(from)}
          >
            {label}
          </button>
        ) : (
          <span key={piece.type}>{label}</span>
        );
      })}
    </p>
  );
}

// The board as a plain table; gote pieces are upside down. Clicking
// a piece of the side to move highlights its legal destinations;
// clicking a destination moves there.
type BoardProps = {
  data: ShogiData;
  movesBase: string | null;
  lang: string;
  navigate: (href: string) => void;
};

function Board({ data: d, movesBase, lang, navigate }: BoardProps) {
  const [selection, setSelection] = useState<Selection>(null);
  const [promotion, setPromotion] = useState<readonly Successor[] | null>(null);
  const selectedMoves =
    selection === null
      ? []
      : d.legalMoveSuccessors.filter((move) => moveSquares(move).from === selection.from);
  const targets = new Set(selectedMoves.map((move) => moveSquares(move).to));

  function clickSquare(x: number, y: number): void {
    const square = squareName(x, y);
    if (selection !== null && targets.has(square)) {
      const moves = selectedMoves.filter((move) => moveSquares(move).to === square);
      if (moves.length === 1) navigate(successorHref(moves[0]!, movesBase, lang));
      else setPromotion(moves);
      return;
    }
    setPromotion(null);
    const movable = d.legalMoveSuccessors.some((move) => moveSquares(move).from === square);
    setSelection(movable && selection?.from !== square ? { from: square } : null);
  }

  function selectHand(from: string): void {
    setPromotion(null);
    setSelection(selection?.from === from ? null : { from });
  }

  return (
    <>
      <HandStand
        pieces={d.handPieces.gote}
        gote
        selectable={d.sideToMove === "gote"}
        selection={selection}
        onSelect={selectHand}
      />
      <BoardTable data={d} selection={selection} targets={targets} onClick={clickSquare} />
      <HandStand
        pieces={d.handPieces.sente}
        gote={false}
        selectable={d.sideToMove === "sente"}
        selection={selection}
        onSelect={selectHand}
      />
      <PromotionChoice
        promotion={promotion}
        movesBase={movesBase}
        lang={lang}
        navigate={navigate}
      />
    </>
  );
}

// Piece glyphs by letter, base and promoted.
const GLYPHS: Readonly<Record<string, readonly [string, string]>> = {
  R: ["飛", "竜"],
  B: ["角", "馬"],
  G: ["金", "金"],
  S: ["銀", "全"],
  N: ["桂", "圭"],
  L: ["香", "杏"],
  P: ["歩", "と"],
};

// Promotion dialog, when both promotion and decline are legal.
function PromotionChoice({
  promotion,
  movesBase,
  lang,
  navigate,
}: {
  promotion: readonly Successor[] | null;
  movesBase: string | null;
  lang: string;
  navigate: (href: string) => void;
}) {
  if (promotion === null || promotion.length === 0) return null;
  const letter = promotion[0]!.token.replace("+", "").charAt(0);
  const glyphs = GLYPHS[letter] ?? [letter, letter];
  return (
    <div className="dialog-backdrop">
      <div className="dialog" role="dialog" aria-label="Promotion">
        <div className="dialog-actions">
          {promotion.map((move) => {
            const promote = move.token.endsWith("+");
            return (
              <button
                key={move.move}
                type="button"
                aria-label={promote ? "Promote" : "Do not promote"}
                onClick={() => navigate(successorHref(move, movesBase, lang))}
              >
                <Koma glyph={promote ? glyphs[1]! : glyphs[0]!} />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// The 9x9 table; gote pieces upside down, targets highlighted.
function BoardTable({
  data: d,
  selection,
  targets,
  onClick,
}: {
  data: ShogiData;
  selection: Selection;
  targets: ReadonlySet<string>;
  onClick: (x: number, y: number) => void;
}) {
  return (
    <table className="board" aria-label="Shogi board">
      <tbody>
        {d.board.map((row, y) => (
          <tr key={y}>
            {row.map((cell, x) => {
              const square = squareName(x, y);
              const classes = [
                selection?.from === square ? "selected" : "",
                targets.has(square) ? "target" : "",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <td
                  key={x}
                  className={classes === "" ? undefined : classes}
                  onPointerDown={() => onClick(x, y)}
                >
                  {cell === null ? "" : <Koma glyph={cell.glyph} gote={!cell.sente} />}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Board and legal moves; nothing else.
export function PositionView({
  data: d,
  movesBase,
  lang,
  navigate,
}: {
  data: ShogiData;
  movesBase: string | null;
  lang: string;
  navigate: (href: string) => void;
}) {
  return (
    <>
      <Board
        key={`${movesBase ?? ""}|${d.canonical}`}
        data={d}
        movesBase={movesBase}
        lang={lang}
        navigate={navigate}
      />
      <LegalMoves data={d} movesBase={movesBase} lang={lang} navigate={navigate} />
    </>
  );
}
