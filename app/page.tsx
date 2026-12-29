"use client";

// Shogi position page: ?sfen= and ?moves= permalinks at the site root.

import { Suspense, useEffect } from "react";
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

export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-[min(72rem,calc(100%-2rem))] py-8 pb-16 max-sm:w-[calc(100%-1.5rem)] max-sm:py-5">
          <h1>Shogigod</h1>
        </main>
      }
    >
      <ShogiPage />
    </Suspense>
  );
}

function ShogiPage() {
  const searchParams = useSearchParams();
  // Query parameters validated at the boundary.
  const query = z
    .object({
      sfen: z.string().max(500).nullable(),
      moves: z.string().max(10000).nullable(),
    })
    .parse({
      sfen: searchParams.get("sfen"),
      moves: searchParams.get("moves") ?? searchParams.get("kif"),
    });
  const { sfen, moves } = query;
  const input = sfen ?? moves;

  // Document title follows the position.
  const result = input === null ? null : parseShogi(input);

  // The input box holds the actual input position as its value, in
  // canonical form; no placeholder.
  const inputValue =
    result !== null && result.ok
      ? sfen !== null
        ? result.value.canonical
        : (result.value.kifu ?? input ?? "")
      : (input ?? "");
  const [state, send] = useMachine(inputMachine, { input: { draft: inputValue } });
  const draft = state.context.draft;

  // Canonical permalink redirect: SFEN without the trailing ply; moves
  // in the hyphenated piece-destination form ("P-76 P-34") under the
  // "moves" parameter; spaces as "+" in the query string. Any other
  // accepted spelling (ply present, the old "kif" parameter, P7f / USI
  // moves, Japanese kifu in any marker/digit combination, "%20"
  // spaces, underscore separators) lands here and is replaced.
  const canonicalSearch =
    result !== null && result.ok
      ? sfen !== null
        ? `?sfen=${encodeQueryValue(result.value.canonical)}`
        : `?moves=${encodeQueryValue(result.value.kifu ?? "")}`
      : null;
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

  return (
    <main className="mx-auto w-[min(72rem,calc(100%-2rem))] py-8 pb-16 max-sm:w-[calc(100%-1.5rem)] max-sm:py-5">
      <h1>Shogigod</h1>
      <p>Every shogi position has a permalink: /?sfen=… or /?moves=…</p>

      {/* One input window: SFEN, moves, or Japanese kifu. */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const value = draft.trim();
          if (value === "") return;
          send({ type: "SUBMIT" });
          const parsed = parseShogi(value);
          const param = parsed.ok && parsed.value.inputKind !== "sfen" ? "moves" : "sfen";
          const canonical = !parsed.ok
            ? value
            : parsed.value.inputKind === "sfen"
              ? parsed.value.canonical
              : (parsed.value.kifu ?? value);
          window.location.search = `?${param}=${encodeQueryValue(canonical)}`;
        }}
      >
        <label htmlFor="shogi-input">Shogi position (SFEN / moves)</label>
        <div>
          <input
            id="shogi-input"
            value={draft}
            onChange={(event) => send({ type: "CHANGE", value: event.target.value })}
          />
          <button type="submit">Go</button>
        </div>
      </form>

      {input === null ? (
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
      ) : result === null || !result.ok ? (
        <p role="alert">{result !== null && !result.ok ? result.error : "Invalid input."}</p>
      ) : (
        <PositionView data={result.value} />
      )}
    </main>
  );
}

// Result pods: position, legal moves, material, symmetry and hash.
function PositionView({ data: d }: { data: ShogiData }) {
  const canonicalHref = `/?sfen=${encodeQueryValue(d.canonical)}`;
  const rows: readonly (readonly [string, string])[] = [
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

  return (
    <>
      <h2>Shogi position</h2>
      <div className="board">
        <pre>{d.boardDiagram}</pre>
      </div>
      <p className="canonical">
        Canonical SFEN: <a href={canonicalHref}>{d.canonical}</a>
      </p>

      {/* Legal moves link to the resulting position permalink. */}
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

      <table>
        <caption>Position data</caption>
        <tbody>
          {rows.map(([name, value]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              <td>{value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
