"use client";

// Shogi position page: ?sfen= and ?kif= permalinks at the site root.

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { parseShogi, type ShogiData } from "../src/shogi";

const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";

const EXAMPLES: readonly { label: string; href: string }[] = [
  {
    label: "Initial position (SFEN)",
    href: `/?sfen=${encodeURIComponent(INITIAL_SFEN)}`,
  },
  {
    label: "Kifu from the initial position (Japanese): ☗7六歩☖3四歩☗2二角成☖同銀",
    href: `/?kif=${encodeURIComponent("☗7六歩☖3四歩☗2二角成☖同銀")}`,
  },
  {
    label: "Kifu from the initial position (USI): 7g7f_3c3d_8h2b+_3a2b",
    href: "/?kif=7g7f_3c3d_8h2b%2B_3a2b",
  },
];

export default function Page() {
  return (
    <Suspense
      fallback={
        <main>
          <h1>Shogipedia</h1>
        </main>
      }
    >
      <ShogiPage />
    </Suspense>
  );
}

function ShogiPage() {
  const searchParams = useSearchParams();
  const sfen = searchParams.get("sfen");
  const kif = searchParams.get("kif");
  const input = sfen ?? kif;
  const [draft, setDraft] = useState("");

  // Document title follows the position.
  const result = input === null ? null : parseShogi(input);
  useEffect(() => {
    document.title =
      result !== null && result.ok
        ? `Shogi: ${result.value.sideToMove} to move, ${result.value.status} | Shogipedia`
        : "Shogipedia";
  }, [result]);

  return (
    <main>
      <h1>Shogipedia</h1>
      <p>Encyclopedia of shogi. Every position has a permalink: /?sfen=… or /?kif=…</p>

      {/* One input window: SFEN, USI kifu, or Japanese kifu. */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          const value = draft.trim();
          if (value === "") return;
          const parsed = parseShogi(value);
          const param = parsed.ok && parsed.value.inputKind !== "sfen" ? "kif" : "sfen";
          const canonical =
            parsed.ok && parsed.value.kifu !== null
              ? parsed.value.kifu
              : parsed.ok
                ? parsed.value.canonical
                : value;
          window.location.search = `?${param}=${encodeURIComponent(canonical)}`;
        }}
      >
        <label htmlFor="shogi-input">Shogi position (SFEN / kifu)</label>
        <div>
          <input
            id="shogi-input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="☗7六歩☖3四歩☗2二角成☖同銀"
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
  const canonicalHref = `/?sfen=${encodeURIComponent(d.canonical)}`;
  const rows: readonly (readonly [string, string])[] = [
    ["Input kind", d.inputKind],
    ...(d.kifu === null
      ? []
      : [
          ["Moves applied", String(d.movesApplied)] as const,
          ["Kifu (USI)", d.kifu] as const,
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
      <pre>{d.boardDiagram}</pre>
      <p>
        Canonical SFEN: <a href={canonicalHref}>{d.canonical}</a>
      </p>

      {/* Legal moves link to the resulting position permalink. */}
      <h3>Legal moves</h3>
      <ul className="moves">
        {d.legalMoveSuccessors.map((move) => (
          <li key={move.move}>
            <a href={`/?sfen=${encodeURIComponent(move.canonical)}`} title={move.move}>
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
