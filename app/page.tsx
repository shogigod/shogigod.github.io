"use client";

// Shogi position page: ?sfen= and ?kif= permalinks at the site root.

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { encodeQueryValue, parseShogi, type ShogiData } from "../src/shogi";

const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -";

const EXAMPLES: readonly { label: string; href: string }[] = [
  {
    label: "Initial position (SFEN)",
    href: `/?sfen=${encodeQueryValue(INITIAL_SFEN)}`,
  },
  {
    label: "Kifu from the initial position: P76 P34 Bx22+ Sx22",
    href: `/?kif=${encodeQueryValue("P76 P34 Bx22+ Sx22")}`,
  },
  {
    label: "Same kifu as P7f P3d Bx2b+ Sx2b (redirects to the canonical form)",
    href: `/?kif=${encodeQueryValue("P7f P3d Bx2b+ Sx2b")}`,
  },
  {
    label: "Same kifu as USI 7g7f 3c3d 8h2b+ 3a2b (redirects to the canonical form)",
    href: `/?kif=${encodeQueryValue("7g7f 3c3d 8h2b+ 3a2b")}`,
  },
  {
    label: "Same kifu in Japanese ☗7六歩☖3四歩☗2二角成☖同銀 / ▲７六歩△３四歩… (redirects to P76 P34 Bx22+ Sx22)",
    href: `/?kif=${encodeQueryValue("☗7六歩☖3四歩☗2二角成☖同銀")}`,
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

  // Canonical permalink redirect: SFEN without the trailing ply; kifu
  // in the piece-plus-destination form ("P76 P34"); spaces as "+" in
  // the query string. Any other accepted spelling (ply present,
  // P7f / USI kifu, Japanese kifu in any marker/digit combination,
  // "%20" spaces, underscore separators) lands here and is replaced.
  const canonicalSearch =
    result !== null && result.ok
      ? sfen !== null
        ? `?sfen=${encodeQueryValue(result.value.canonical)}`
        : `?kif=${encodeQueryValue(result.value.kifu ?? "")}`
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
          const canonical = !parsed.ok
            ? value
            : parsed.value.inputKind === "sfen"
              ? parsed.value.canonical
              : (parsed.value.kifu ?? value);
          window.location.search = `?${param}=${encodeQueryValue(canonical)}`;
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
  const canonicalHref = `/?sfen=${encodeQueryValue(d.canonical)}`;
  const rows: readonly (readonly [string, string])[] = [
    ["Input kind", d.inputKind],
    ...(d.kifu === null
      ? []
      : [
          ["Moves applied", String(d.movesApplied)] as const,
          ["Kifu", d.kifu] as const,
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
