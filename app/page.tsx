"use client";

// Shogi position page: the top page is the initial position, and
// ?sfen= / ?moves= permalinks show any position. The board, the legal
// move list and its count are the whole display.

import { Suspense, useEffect, type FormEvent, type ReactNode } from "react";
import { useMachine } from "@xstate/react";
import { z } from "zod";
import { inputMachine } from "./input-machine";
import { useSearchParams } from "next/navigation";
import { encodeQueryValue, parseShogi, type ShogiData } from "../src/shogi";

const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -";

// Page shell: centred column, mobile width.
function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-[min(36rem,calc(100%-2rem))] py-8 pb-16 text-center max-sm:w-[calc(100%-1.5rem)] max-sm:py-5">
      {children}
    </main>
  );
}

export default function Page() {
  return (
    <Suspense
      fallback={
        <Shell>
          <h1>Shogigod</h1>
        </Shell>
      }
    >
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
      moves: searchParams.get("moves") ?? searchParams.get("kif"),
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
  // Canonical permalink: SFEN without the trailing ply; moves in the
  // hyphenated piece-destination form ("P-76 P-34") under the "moves"
  // parameter; spaces as "+" in the query string. The top page itself
  // never redirects.
  const canonicalSearch =
    result.ok && (query.sfen !== null || query.moves !== null)
      ? query.sfen !== null
        ? `?sfen=${encodeQueryValue(result.value.canonical)}`
        : `?moves=${encodeQueryValue(result.value.kifu ?? "")}`
      : null;
  return { result, inputValue, canonicalSearch };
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
    document.title = result.ok
      ? `Shogi: ${result.value.sideToMove} to move, ${result.value.status} | Shogigod`
      : "Shogigod";
  }, [result]);
}

// Submitted draft to its canonical permalink.
function submitDraft(draft: string, markSubmitted: () => void): void {
  const value = draft.trim();
  if (value === "") return;
  markSubmitted();
  const parsed = parseShogi(value);
  const param = parsed.ok && parsed.value.inputKind !== "sfen" ? "moves" : "sfen";
  const canonical = !parsed.ok
    ? value
    : parsed.value.inputKind === "sfen"
      ? parsed.value.canonical
      : (parsed.value.kifu ?? value);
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
        <button type="submit">Go</button>
      </div>
    </form>
  );
}

// Position page body.
function ShogiPage() {
  const { result, inputValue, canonicalSearch } = usePositionQuery();
  const [state, send] = useMachine(inputMachine, { input: { draft: inputValue } });
  usePositionEffects(canonicalSearch, result);
  return (
    <Shell>
      <h1>
        <a href="/">Shogigod</a>
      </h1>
      {!result.ok ? <p role="alert">{result.error}</p> : <PositionView data={result.value} />}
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

// Legal moves link to the resulting position permalink.
function LegalMoves({ data: d }: { data: ShogiData }) {
  return (
    <>
      <h2>{d.legalMoveCount}</h2>
      <ul className="moves">
        {d.legalMoveSuccessors.map((move) => (
          <li key={move.move}>
            <a href={`/?sfen=${encodeQueryValue(move.canonical)}`} title={move.move}>
              {move.japanese}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

// Board and legal moves; nothing else.
function PositionView({ data: d }: { data: ShogiData }) {
  return (
    <>
      <Board data={d} />
      <LegalMoves data={d} />
    </>
  );
}
