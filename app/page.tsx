"use client";

// Shogi position page: the top page is the initial position, and
// ?sfen= / ?kifu= permalinks show any position. The board, the legal
// move list is the whole display.

import { useEffect, useState, type ReactNode } from "react";
import { z } from "zod";
import { encodeQueryValue, parseShogi } from "../src/shogi";
import { PositionView, urlKifu } from "./board";

const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -";

// Page shell: centred narrow column filling the viewport height, so
// the page fits vertically without a scrollbar in principle.
function Shell({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex h-dvh w-[min(36rem,calc(100%-2rem))] flex-col gap-3 py-4 text-center max-sm:w-[calc(100%-1.5rem)]">
      {children}
    </main>
  );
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
  const lang = searchParams.get("lang") === "ja" ? "ja" : "en";
  const langSuffix = lang === "ja" ? "&lang=ja" : "";
  const canonicalSearch =
    result.ok && (query.sfen !== null || query.moves !== null)
      ? query.sfen !== null
        ? `?sfen=${encodeQueryValue(result.value.canonical)}${langSuffix}`
        : `?kifu=${encodeQueryValue(urlKifu(result.value.kifu ?? ""))}${langSuffix}`
      : lang === "ja"
        ? "?lang=ja"
        : searchParams.has("lang")
          ? ""
          : null;
  // Successors of a moves position (and of the initial position on
  // the top page) are moves permalinks, never SFEN.
  const movesBase =
    result.ok && query.moves !== null
      ? (result.value.kifu ?? "")
      : query.sfen === null && query.moves === null
        ? ""
        : null;
  return { result, canonicalSearch, movesBase, lang };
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

// Position page body.
function ShogiPage() {
  // SPA navigation: the search string is state, history is pushed,
  // and no move ever reloads the page.
  const [search, setSearch] = useState(() =>
    typeof window === "undefined" ? "" : window.location.search,
  );
  useEffect(() => {
    document.body.style.visibility = "";
    function onPop(): void {
      setSearch(window.location.search);
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);
  function navigate(href: string): void {
    window.history.pushState(null, "", href);
    setSearch(new URL(href, window.location.href).search);
  }
  const { result, canonicalSearch, movesBase, lang } = usePositionQuery(search);
  usePositionEffects(canonicalSearch, result, setSearch);
  function langHref(next: string): string {
    const params = new URLSearchParams(search);
    if (next === "ja") params.set("lang", "ja");
    else params.delete("lang");
    const query = params.toString();
    return query === "" ? "/" : `/?${query}`;
  }
  return (
    <Shell>
      <nav className="lang-switcher">
        {["en", "ja"].map((code) => (
          <a
            key={code}
            href={langHref(code)}
            aria-current={lang === code ? "true" : undefined}
            onClick={(event) => {
              event.preventDefault();
              navigate(langHref(code));
            }}
          >
            {code.toUpperCase()}
          </a>
        ))}
      </nav>
      {!result.ok ? (
        <p role="alert">{result.error}</p>
      ) : (
        <PositionView data={result.value} movesBase={movesBase} lang={lang} navigate={navigate} />
      )}
    </Shell>
  );
}
