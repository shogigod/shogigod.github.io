// Browser checks: canonical permalinks, redirects from every
// accepted spelling, and the input box holding the actual position.

import { expect, test } from "@playwright/test";

const CANONICAL_MOVES_URL = "/?moves=P-76+P-34";
const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -";

// Query value encoding: spaces as "+", never "%20".
function encodeQueryValue(value: string): string {
  return encodeURIComponent(value).replaceAll("%20", "+");
}

test("moves permalink shows position and input value", async ({ page }) => {
  await page.goto(CANONICAL_MOVES_URL);
  await expect(page.getByRole("heading", { name: "Shogigod" })).toBeVisible();
  await expect(page.getByLabel("position")).toHaveValue("P-76 P-34");
  await expect(page).toHaveTitle("P-76 P-34 | Shogigod");
});

// Every non-canonical spelling redirects to the canonical permalink.
const redirectCases: readonly { name: string; from: string; to: string }[] = [
  { name: "hyphenless moves", from: "/?moves=P76+P34", to: CANONICAL_MOVES_URL },
  { name: "piece-square moves", from: "/?moves=P7f+P3d", to: CANONICAL_MOVES_URL },
  { name: "USI moves", from: "/?moves=7g7f+3c3d", to: CANONICAL_MOVES_URL },
  { name: "old kif parameter", from: "/?kif=P-76+P-34", to: CANONICAL_MOVES_URL },
  { name: "%20 spaces", from: "/?moves=P-76%20P-34", to: CANONICAL_MOVES_URL },
  {
    name: "Japanese kifu",
    from: `/?moves=${encodeURIComponent("▲７六歩△３四歩")}`,
    to: CANONICAL_MOVES_URL,
  },
  {
    name: "SFEN with a trailing ply",
    from: `/?sfen=${encodeQueryValue(`${INITIAL_SFEN} 41`)}`,
    to: `/?sfen=${encodeQueryValue(INITIAL_SFEN)}`,
  },
];

for (const { name, from, to } of redirectCases) {
  test(`redirects ${name} to the canonical permalink`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to.replace(/[?+]/g, "\\$&")}$`));
  });
}

test("SFEN permalink shows the canonical SFEN as the input value", async ({ page }) => {
  await page.goto(`/?sfen=${encodeQueryValue(INITIAL_SFEN)}`);
  await expect(page.getByLabel("position")).toHaveValue(INITIAL_SFEN);
});

test("illegal input shows an alert and does not redirect", async ({ page }) => {
  await page.goto("/?moves=P-75");
  await expect(page.locator('p[role="alert"]')).toBeVisible();
  await expect(page).toHaveURL(/\?moves=P-75$/);
});

test("legal move links from a moves position are moves permalinks", async ({ page }) => {
  await page.goto("/?moves=P-76");
  const link = page.getByRole("link", { name: "3四歩" });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "/?moves=P-76+P-34");
});

test("top page is the initial position without a redirect", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
  const input = page.getByLabel("position");
  await expect(input).toHaveValue(INITIAL_SFEN);
  await expect(input).not.toHaveAttribute("placeholder", /.*/);
  await expect(page.getByLabel("Shogi board")).toBeVisible();
  // The board is square with equal rows; empty ranks do not collapse.
  const boardBox = await page.getByLabel("Shogi board").boundingBox();
  expect(boardBox).not.toBeNull();
  expect(Math.abs(boardBox!.width - boardBox!.height)).toBeLessThan(2);
  const rowHeights = await page
    .locator("table.board tr")
    .evaluateAll((rows) => rows.map((row) => row.getBoundingClientRect().height));
  expect(rowHeights).toHaveLength(9);
  for (const height of rowHeights) expect(Math.abs(height - rowHeights[0]!)).toBeLessThan(2);
  // The page fits the viewport height without scrolling.
  const fits = await page.evaluate(
    () => document.documentElement.scrollHeight <= window.innerHeight,
  );
  expect(fits).toBe(true);
  // The legal move list is fully visible, never squeezed away.
  const movesBox = await page.locator("ul.moves").boundingBox();
  expect(movesBox).not.toBeNull();
  expect(movesBox!.height).toBeGreaterThan(100);
  await expect(page.getByRole("link", { name: "Shogigod" })).toHaveAttribute("href", "/");
  await expect(page.getByText("Gote hand: none")).toBeVisible();
  await expect(page.getByText("Sente hand: none")).toBeVisible();
  await expect(page.getByRole("link", { name: "7六歩" })).toHaveAttribute("href", "/?moves=P-76");
});

test("scrambled SFEN hands redirect to canonical hand order", async ({ page }) => {
  const scrambled = "4k4/9/9/9/9/9/9/9/4K4 b plnsgbrPLNSGBR";
  const canonical = "4k4/9/9/9/9/9/9/9/4K4 b RBGSNLPrbgsnlp";
  await page.goto(`/?sfen=${encodeQueryValue(scrambled)}`);
  await expect(page).toHaveURL(
    new RegExp(`\\?sfen=${encodeQueryValue(canonical).replace(/[?+]/g, "\\$&")}$`),
  );
  await expect(page.getByLabel("position")).toHaveValue(canonical);
});

test("capture without x redirects to the x form", async ({ page }) => {
  await page.goto("/?moves=P-76+P-34+B22%2B+S22");
  await expect(page).toHaveURL(/\?moves=P-76\+P-34\+Bx22%2B\+Sx22$/);
  await expect(page.getByLabel("position")).toHaveValue("P-76 P-34 Bx22+ Sx22");
});

test("illegal SFEN shows an alert and does not redirect", async ({ page }) => {
  const illegal = "4k4/4G4/9/9/9/9/9/9/4K4 b -";
  await page.goto(`/?sfen=${encodeQueryValue(illegal)}`);
  await expect(page.locator('p[role="alert"]')).toBeVisible();
  await expect(page).toHaveURL(
    new RegExp(`\\?sfen=${encodeQueryValue(illegal).replace(/[?+]/g, "\\$&")}$`),
  );
});
