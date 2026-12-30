"use client";

// Shogi position page: the top page is the initial position, and
// ?sfen= / ?kifu= permalinks show any position. The board, the legal
// move list is the whole display.

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { z } from "zod";
import { encodeQueryValue, parseShogi, type ShogiData } from "../src/shogi";

const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -";

// Page shell: centred narrow column filling the viewport height, so
// the page fits vertically without a scrollbar in principle.
function Shell({
  children,
  mainRef,
}: {
  children: ReactNode;
  mainRef?: RefObject<HTMLElement | null>;
}) {
  return (
    <main
      ref={mainRef}
      className="mx-auto flex h-dvh w-[min(36rem,calc(100%-2rem))] flex-col justify-center gap-3 py-4 text-center max-sm:w-[calc(100%-1.5rem)]"
    >
      {children}
    </main>
  );
}

// Board size from the remaining viewport height: measure every other
// element in the column and give the board what is left, capped by
// the column width. Expanding chrome shrinks the board instead of
// scrolling.
function useBoardFit(mainRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const main = mainRef.current;
    if (main === null) return;
    const update = () => {
      const styles = getComputedStyle(main);
      const padV = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
      const padH = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
      let chrome = 0;
      for (const child of main.children) {
        if (child.classList.contains("board")) continue;
        const rect = child.getBoundingClientRect();
        const childStyles = getComputedStyle(child);
        // The move list must reserve its natural height, never the
        // squeezed height a too-large board would leave it.
        const height = child.classList.contains("moves") ? child.scrollHeight : rect.height;
        chrome += height + parseFloat(childStyles.marginTop) + parseFloat(childStyles.marginBottom);
      }
      const gaps = parseFloat(styles.rowGap) * Math.max(0, main.children.length - 1);
      const available = main.clientHeight - padV - chrome - gaps;
      const size = Math.max(110, Math.min(main.clientWidth - padH, available));
      main.style.setProperty("--board-size", `${size}px`);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(main);
    for (const child of main.children) observer.observe(child);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  });
}

export default function Page() {
  return <ShogiPage />;
}

// Query parameters validated at the boundary. No parameter means the
// initial position, shown at the top page without a redirect.
function usePositionQuery(search: string) {
  const searchParams = new URLSearchParams(search);
  const query = z
    .object({
      sfen: z.string().max(500).nullable(),
      moves: z.string().max(10000).nullable(),
    })
    .parse({
      sfen: searchParams.get("sfen"),
      moves: searchParams.get("kifu") ?? searchParams.get("moves") ?? searchParams.get("kif"),
    });
  const input = query.sfen ?? query.moves ?? INITIAL_SFEN;
  const result = parseShogi(input);
  // Canonical permalink: SFEN without the trailing ply; kifu under
  // the "kifu" parameter, hyphenless and without "=" in the URL only
  // ("?kifu=P76+P34"); spaces as "+" in the query string. The top
  // page itself never redirects.
  const canonicalSearch =
    result.ok && (query.sfen !== null || query.moves !== null)
      ? query.sfen !== null
        ? `?sfen=${encodeQueryValue(result.value.canonical)}`
        : `?kifu=${encodeQueryValue(urlKifu(result.value.kifu ?? ""))}`
      : null;
  // Successors of a moves position (and of the initial position on
  // the top page) are moves permalinks, never SFEN.
  const movesBase =
    result.ok && query.moves !== null
      ? (result.value.kifu ?? "")
      : query.sfen === null && query.moves === null
        ? ""
        : null;
  return { result, canonicalSearch, movesBase };
}

// Canonical permalink redirect and document title.
function usePositionEffects(
  canonicalSearch: string | null,
  result: ReturnType<typeof parseShogi>,
  setSearch: (search: string) => void,
): void {
  // Any other accepted spelling (ply present, the old "kif" parameter,
  // P7f / USI moves, Japanese kifu in any marker/digit combination,
  // "%20" spaces, underscore separators) lands here and is replaced.
  useEffect(() => {
    if (canonicalSearch !== null && window.location.search !== canonicalSearch) {
      window.history.replaceState(null, "", `${window.location.pathname}${canonicalSearch}`);
      setSearch(canonicalSearch);
    }
  }, [canonicalSearch, setSearch]);

  // Every render: the framework reapplies the static metadata title.
  useEffect(() => {
    document.title =
      result.ok && result.value.kifu !== null && result.value.kifu !== ""
        ? `${result.value.kifu} | Shogi`
        : "Shogi";
  });
}

// URL form of canonical kifu: hyphens and "=" dropped, URL only.
function urlKifu(kifu: string): string {
  return kifu.replaceAll("-", "").replaceAll("=", "");
}

// Position page body.
function ShogiPage() {
  // SPA navigation: the search string is state, history is pushed,
  // and no move ever reloads the page.
  const [search, setSearch] = useState(() =>
    typeof window === "undefined" ? "" : window.location.search,
  );
  useEffect(() => {
    const onPop = () => setSearch(window.location.search);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  const navigate = (href: string) => {
    window.history.pushState(null, "", href);
    setSearch(new URL(href, window.location.href).search);
  };
  const { result, canonicalSearch, movesBase } = usePositionQuery(search);
  const mainRef = useRef<HTMLElement>(null);
  usePositionEffects(canonicalSearch, result, setSearch);
  useBoardFit(mainRef);
  return (
    <Shell mainRef={mainRef}>
      {!result.ok ? (
        <p role="alert">{result.error}</p>
      ) : (
        <PositionView data={result.value} movesBase={movesBase} navigate={navigate} />
      )}
    </Shell>
  );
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
function Board({
  data: d,
  movesBase,
  navigate,
}: {
  data: ShogiData;
  movesBase: string | null;
  navigate: (href: string) => void;
}) {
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

  return (
    <>
      <HandStand
        pieces={d.handPieces.gote}
        gote
        selectable={d.sideToMove === "gote"}
        selection={selection}
        onSelect={(from) => {
          setPromotion(null);
          setSelection(selection?.from === from ? null : { from });
        }}
      />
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
                    onClick={() => clickSquare(x, y)}
                  >
                    {cell?.glyph ?? ""}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <HandStand
        pieces={d.handPieces.sente}
        gote={false}
        selectable={d.sideToMove === "sente"}
        selection={selection}
        onSelect={(from) => {
          setPromotion(null);
          setSelection(selection?.from === from ? null : { from });
        }}
      />
      {promotion === null ? null : (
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
      )}
    </>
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
function PositionView({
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
      <Board data={d} movesBase={movesBase} navigate={navigate} />
      <LegalMoves data={d} movesBase={movesBase} navigate={navigate} />
    </>
  );
}
