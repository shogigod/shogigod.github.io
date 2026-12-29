"use client";

// Shogi position page: ?sfen= and ?moves= permalinks at the site root.

import { Suspense, useEffect, type FormEvent, type ReactNode } from "react";
import { useMachine } from "@xstate/react";
import { z } from "zod";
import { inputMachine } from "./input-machine";
import { useSearchParams } from "next/navigation";
import { encodeQueryValue, parseShogi, type ShogiData } from "../src/shogi";

const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -";

const EXAMPLES: readonly { label: string; href: string }[] = [
  {
    label: "Initial position (SFEN)",
    href: `/?sfen=${encodeQueryValue(INITIAL_SFEN)}`,
  },
  {
    label: "Moves from the initial position: P-76 P-34 Bx22+ Sx22",
    href: `/?moves=${encodeQueryValue("P-76 P-34 Bx22+ Sx22")}`,
  },
];

// Page shell: centred column, mobile width.
function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto w-[min(72rem,calc(100%-2rem))] py-8 pb-16 max-sm:w-[calc(100%-1.5rem)] max-sm:py-5">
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

// Query parameters validated at the boundary.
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
  const input = query.sfen ?? query.moves;
  const result = input === null ? null : parseShogi(input);
  // The input box holds the actual input position as its value, in
  // canonical form; no placeholder.
  const inputValue =
    result !== null && result.ok
      ? query.sfen !== null
        ? result.value.canonical
        : (result.value.kifu ?? input ?? "")
      : (input ?? "");
  // Canonical permalink: SFEN without the trailing ply; moves in the
  // hyphenated piece-destination form ("P-76 P-34") under the "moves"
  // parameter; spaces as "+" in the query string.
  const canonicalSearch =
    result !== null && result.ok
      ? query.sfen !== null
        ? `?sfen=${encodeQueryValue(result.value.canonical)}`
        : `?moves=${encodeQueryValue(result.value.kifu ?? "")}`
      : null;
  return { input, result, inputValue, canonicalSearch };
}

// Canonical permalink redirect and document title.
function usePositionEffects(
  canonicalSearch: string | null,
  result: ReturnType<typeof parseShogi> | null,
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
      result !== null && result.ok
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
      <label htmlFor="shogi-input">Shogi position (SFEN / moves)</label>
      <div>
        <input id="shogi-input" value={draft} onChange={(event) => onChange(event.target.value)} />
        <button type="submit">Go</button>
      </div>
    </form>
  );
}

// Canonical examples on the top page.
function Examples() {
  return (
    <>
      <h2>Examples</h2>
      <ul>
        {EXAMPLES.map((example) => (
          <li key={example.href}>
            <a href={example.href}>{example.label}</a>
          </li>
        ))}
      </ul>
    </>
  );
}

// Position page body.
function ShogiPage() {
  const { input, result, inputValue, canonicalSearch } = usePositionQuery();
  const [state, send] = useMachine(inputMachine, { input: { draft: inputValue } });
  usePositionEffects(canonicalSearch, result);
  return (
    <Shell>
      <h1>Shogigod</h1>
      <p>Every shogi position has a permalink: /?sfen=… or /?moves=…</p>
      <InputForm
        draft={state.context.draft}
        onChange={(value) => send({ type: "CHANGE", value })}
        onSubmit={() => submitDraft(state.context.draft, () => send({ type: "SUBMIT" }))}
      />
      {input === null ? (
        <Examples />
      ) : result === null || !result.ok ? (
        <p role="alert">{result !== null && !result.ok ? result.error : "Invalid input."}</p>
      ) : (
        <PositionView data={result.value} />
      )}
    </Shell>
  );
}

// Position data rows.
function positionRows(d: ShogiData): readonly (readonly [string, string])[] {
  return [
    ["Input kind", d.inputKind],
    ...(d.kifu === null
      ? []
      : [
          ["Moves applied", String(d.movesApplied)] as const,
          ["Moves", d.kifu] as const,
          ...(d.kifuJapanese === null ? [] : [["Kifu (Japanese)", d.kifuJapanese] as const]),
        ]),
    ["Side to move", d.sideToMove],
    ["Status", d.status],
    ["Move number", String(d.moveNumber)],
    ["Hands", d.hands],
    ["Promoted on board", String(d.promotedOnBoard)],
    ["Sente king in check", String(d.senteKingInCheck)],
    ["Gote king in check", String(d.goteKingInCheck)],
    ["Legal moves", String(d.legalMoveCount)],
    ["Legal move list (USI)", d.legalMoves.join(" ")],
    [
      "Move kinds",
      `captures ${d.moveKinds.captures}, checks ${d.moveKinds.checks}, promotions ${d.moveKinds.promotions}, drops ${d.moveKinds.drops}`,
    ],
    ["Checking moves", d.checkingMoves.join(" ") || "none"],
    ["Capturing moves", d.capturingMoves.join(" ") || "none"],
    ["Material (sente)", String(d.materialSente)],
    ["Material (gote)", String(d.materialGote)],
    ["Material balance (sente - gote)", String(d.materialBalance)],
    ["Attacked squares (sente)", String(d.attackedSquaresSente)],
    ["Attacked squares (gote)", String(d.attackedSquaresGote)],
    ["Declaration points (sente)", `${d.declarationPointsSente} / 28`],
    ["Declaration points (gote)", `${d.declarationPointsGote} / 27`],
    ["Sente king in camp", String(d.senteKingInCamp)],
    ["Gote king in camp", String(d.goteKingInCamp)],
    ["Pieces in hand (sente)", String(d.handCountSente)],
    ["Pieces in hand (gote)", String(d.handCountGote)],
    ["Rotation symmetric", String(d.rotationSymmetric)],
    ["Position hash", d.positionHash],
    ...d.pieceCounts.map(
      ({ piece, sente, gote }) => [`Pieces ${piece}`, `sente ${sente}, gote ${gote}`] as const,
    ),
  ];
}

// Legal moves link to the resulting position permalink.
function LegalMoves({ data: d }: { data: ShogiData }) {
  return (
    <>
      <h3>Legal moves</h3>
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

// Position data table.
function PositionTable({ data: d }: { data: ShogiData }) {
  return (
    <table>
      <caption>Position data</caption>
      <tbody>
        {positionRows(d).map(([name, value]) => (
          <tr key={name}>
            <th scope="row">{name}</th>
            <td>{value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// Result pods: position, legal moves, material, symmetry and hash.
function PositionView({ data: d }: { data: ShogiData }) {
  const canonicalHref = `/?sfen=${encodeQueryValue(d.canonical)}`;
  return (
    <>
      <h2>Shogi position</h2>
      <div className="board">
        <pre>{d.boardDiagram}</pre>
      </div>
      <p className="canonical">
        Canonical SFEN: <a href={canonicalHref}>{d.canonical}</a>
      </p>
      <LegalMoves data={d} />
      <PositionTable data={d} />
    </>
  );
}
