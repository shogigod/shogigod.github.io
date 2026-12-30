"use client";

// Board, piece stands, and legal move list.

import { useState } from "react";
import { encodeQueryValue, type ShogiData } from "../src/shogi";

// URL form of canonical kifu: hyphens and "=" dropped, URL only.
export function urlKifu(kifu: string): string {
  return kifu.replaceAll("-", "").replaceAll("=", "");
}

type Successor = ShogiData["legalMoveSuccessors"][number];

// Successor permalink: kifu when reached by moves, else SFEN.
function successorHref(move: Successor, movesBase: string | null): string {
  return movesBase === null
    ? `/?sfen=${encodeQueryValue(move.canonical)}`
    : `/?kifu=${encodeQueryValue(
        urlKifu(movesBase === "" ? move.token : `${movesBase} ${move.token}`),
      )}`;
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
        const label = piece.count > 1 ? `${piece.glyph}${piece.count}` : piece.glyph;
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
  navigate: (href: string) => void;
};

function Board({ data: d, movesBase, navigate }: BoardProps) {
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
      if (moves.length === 1) navigate(successorHref(moves[0]!, movesBase));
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
      <PromotionChoice promotion={promotion} movesBase={movesBase} navigate={navigate} />
    </>
  );
}

// Promotion or decline, when both are legal.
function PromotionChoice({
  promotion,
  movesBase,
  navigate,
}: {
  promotion: readonly Successor[] | null;
  movesBase: string | null;
  navigate: (href: string) => void;
}) {
  if (promotion === null) return null;
  return (
    <p className="promotion">
      {promotion.map((move) => (
        <a
          key={move.move}
          href={successorHref(move, movesBase)}
          onClick={(event) => {
            event.preventDefault();
            navigate(successorHref(move, movesBase));
          }}
        >
          {move.token}
        </a>
      ))}
    </p>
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
                cell !== null && !cell.sente ? "gote" : "",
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
                  {cell?.glyph ?? ""}
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Legal moves link to the resulting position.
function LegalMoves({
  data: d,
  movesBase,
  navigate,
}: {
  data: ShogiData;
  movesBase: string | null;
  navigate: (href: string) => void;
}) {
  return (
    <ul className="moves">
      {d.legalMoveSuccessors.map((move) => (
        <li key={move.move}>
          <a
            href={successorHref(move, movesBase)}
            title={move.move}
            onClick={(event) => {
              event.preventDefault();
              navigate(successorHref(move, movesBase));
            }}
          >
            {move.token}
          </a>
        </li>
      ))}
    </ul>
  );
}

// Board and legal moves; nothing else.
export function PositionView({
  data: d,
  movesBase,
  navigate,
}: {
  data: ShogiData;
  movesBase: string | null;
  navigate: (href: string) => void;
}) {
  return (
    <>
      <Board
        key={`${movesBase ?? ""}|${d.canonical}`}
        data={d}
        movesBase={movesBase}
        navigate={navigate}
      />
      <LegalMoves data={d} movesBase={movesBase} navigate={navigate} />
    </>
  );
}
