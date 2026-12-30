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
  return <main className="shell">{children}</main>;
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
  const langSuffix = `&lang=${lang}`;
  const canonicalSearch =
    result.ok && (query.sfen !== null || query.moves !== null)
      ? query.sfen !== null
        ? `?sfen=${encodeQueryValue(result.value.canonical)}${langSuffix}`
        : `?kifu=${encodeQueryValue(urlKifu(result.value.kifu ?? ""))}${langSuffix}`
      : searchParams.has("lang")
        ? `?lang=${lang}`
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
  lang: string,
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
      lang === "ja"
        ? result.ok && result.value.kifuJapanese
          ? `${result.value.kifuJapanese} - 将棋`
          : "将棋"
        : result.ok && result.value.kifu !== null && result.value.kifu !== ""
          ? `${result.value.kifu} - Shogi`
          : "Shogi";
  });
}

// Home button at the left, language dropdown at the right.
function TopBar({
  lang,
  navigate,
  langHref,
}: {
  lang: string;
  navigate: (href: string) => void;
  langHref: (next: string) => string;
}) {
  const home = lang === "ja" ? "/?lang=ja" : "/";
  return (
    <nav className="lang-switcher">
      <a
        href={home}
        aria-label="Home"
        onClick={(event) => {
          event.preventDefault();
          navigate(home);
        }}
      >
        ⌂
      </a>
      <select
        aria-label="Language"
        value={lang}
        onChange={(event) => navigate(langHref(event.target.value))}
      >
        <option value="en">English</option>
        <option value="ja">日本語</option>
      </select>
    </nav>
  );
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
  usePositionEffects(canonicalSearch, result, lang, setSearch);
  function langHref(next: string): string {
    const params = new URLSearchParams(search);
    params.set("lang", next);
    const query = params.toString();
    return query === "" ? "/" : `/?${query}`;
  }
  return (
    <Shell>
      <TopBar lang={lang} navigate={navigate} langHref={langHref} />
      {!result.ok ? (
        <p role="alert">{result.error}</p>
      ) : (
        <PositionView data={result.value} movesBase={movesBase} lang={lang} navigate={navigate} />
      )}
    </Shell>
  );
}
