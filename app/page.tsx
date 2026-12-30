"use client";

// Shogi position page: the top page is the initial position, and
// ?sfen= / ?moves= permalinks show any position. The board, the legal
// move list is the whole display.

import { Suspense, useEffect, useRef, type FormEvent, type ReactNode, type RefObject } from "react";
import { useMachine } from "@xstate/react";
import { z } from "zod";
import { inputMachine } from "./input-machine";
import { useSearchParams } from "next/navigation";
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
      className="mx-auto flex h-dvh w-[min(36rem,calc(100%-2rem))] flex-col justify-center py-4 text-center max-sm:w-[calc(100%-1.5rem)]"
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
      const available = main.clientHeight - padV - chrome;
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
  return (
    <Suspense fallback={null}>
      <ShogiPage />
    </Suspense>
  );
}

// Query parameters validated at the boundary. No parameter means the
// initial position, shown at the top page without a redirect.
function usePositionQuery() {
  const searchParams = useSearchParams();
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
  // The input box holds the actual input position as its value, in
  // canonical form; no placeholder.
  const inputValue =
    result.ok && query.moves !== null
      ? (result.value.kifu ?? input)
      : result.ok
        ? result.value.canonical
        : input;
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
  return { result, inputValue, canonicalSearch, movesBase };
}

// Canonical permalink redirect and document title.
function usePositionEffects(
  canonicalSearch: string | null,
  result: ReturnType<typeof parseShogi>,
): void {
  // Any other accepted spelling (ply present, the old "kif" parameter,
  // P7f / USI moves, Japanese kifu in any marker/digit combination,
  // "%20" spaces, underscore separators) lands here and is replaced.
  useEffect(() => {
    if (canonicalSearch !== null && window.location.search !== canonicalSearch)
      window.location.replace(
        `${window.location.pathname}${canonicalSearch}${window.location.hash}`,
      );
  }, [canonicalSearch]);

  useEffect(() => {
    document.title =
      result.ok && result.value.kifu !== null && result.value.kifu !== ""
        ? `${result.value.kifu} | Shogi`
        : "Shogi";
  }, [result]);
}

// URL form of canonical kifu: hyphens and "=" dropped, URL only.
function urlKifu(kifu: string): string {
  return kifu.replaceAll("-", "").replaceAll("=", "");
}

// Submitted draft to its canonical permalink.
function submitDraft(draft: string, markSubmitted: () => void): void {
  const value = draft.trim();
  if (value === "") return;
  markSubmitted();
  const parsed = parseShogi(value);
  const param = parsed.ok && parsed.value.inputKind !== "sfen" ? "kifu" : "sfen";
  const canonical = !parsed.ok
    ? value
    : parsed.value.inputKind === "sfen"
      ? parsed.value.canonical
      : urlKifu(parsed.value.kifu ?? value);
  window.location.search = `?${param}=${encodeQueryValue(canonical)}`;
}

// One input window: SFEN, moves, or Japanese kifu.
function InputForm({
  draft,
  onChange,
  onSubmit,
}: {
  draft: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    onSubmit();
  }
  return (
    <form onSubmit={handleSubmit}>
      <div>
        <input
          id="shogi-input"
          aria-label="position"
          value={draft}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    </form>
  );
}

// Position page body.
function ShogiPage() {
  const { result, inputValue, canonicalSearch, movesBase } = usePositionQuery();
  const [state, send] = useMachine(inputMachine, { input: { draft: inputValue } });
  const mainRef = useRef<HTMLElement>(null);
  usePositionEffects(canonicalSearch, result);
  useBoardFit(mainRef);
  return (
    <Shell mainRef={mainRef}>
      {!result.ok ? (
        <p role="alert">{result.error}</p>
      ) : (
        <PositionView data={result.value} movesBase={movesBase} />
      )}
      <InputForm
        draft={state.context.draft}
        onChange={(value) => send({ type: "CHANGE", value })}
        onSubmit={() => submitDraft(state.context.draft, () => send({ type: "SUBMIT" }))}
      />
    </Shell>
  );
}

// The board as a plain table; gote pieces are upside down.
function Board({ data: d }: { data: ShogiData }) {
  return (
    <>
      <p>Gote hand: {d.handsText.gote === "なし" ? "none" : d.handsText.gote}</p>
      <table className="board" aria-label="Shogi board">
        <tbody>
          {d.board.map((row, y) => (
            <tr key={y}>
              {row.map((cell, x) => (
                <td key={x} className={cell !== null && !cell.sente ? "gote" : undefined}>
                  {cell?.glyph ?? ""}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p>Sente hand: {d.handsText.sente === "なし" ? "none" : d.handsText.sente}</p>
    </>
  );
}

// Legal moves link to the resulting position: a moves permalink
// when the current position is reached by moves, else SFEN.
function LegalMoves({ data: d, movesBase }: { data: ShogiData; movesBase: string | null }) {
  return (
    <>
      <ul className="moves">
        {d.legalMoveSuccessors.map((move) => (
          <li key={move.move}>
            <a
              href={
                movesBase === null
                  ? `/?sfen=${encodeQueryValue(move.canonical)}`
                  : `/?kifu=${encodeQueryValue(
                      urlKifu(movesBase === "" ? move.token : `${movesBase} ${move.token}`),
                    )}`
              }
              title={move.move}
            >
              {move.token}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

// Board and legal moves; nothing else.
function PositionView({ data: d, movesBase }: { data: ShogiData; movesBase: string | null }) {
  return (
    <>
      <Board data={d} />
      <LegalMoves data={d} movesBase={movesBase} />
    </>
  );
}
