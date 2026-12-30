// Browser checks: canonical permalinks, redirects from every
// accepted spelling.

import { expect, test } from "@playwright/test";

const CANONICAL_MOVES_URL = "/?kifu=P76+P34&lang=en";
const INITIAL_SFEN = "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b -";

// Query value encoding: spaces as "+", never "%20".
function encodeQueryValue(value: string): string {
  return encodeURIComponent(value).replaceAll("%20", "+");
}

test("moves permalink shows position", async ({ page }) => {
  await page.goto(CANONICAL_MOVES_URL);
  await expect(page).toHaveTitle("P-76 P-34 - Shogi");
});

// Every non-canonical spelling redirects to the canonical permalink.
const redirectCases: readonly { name: string; from: string; to: string }[] = [
  { name: "hyphenated moves", from: "/?kifu=P76+P34", to: CANONICAL_MOVES_URL },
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
    to: `/?sfen=${encodeQueryValue(INITIAL_SFEN)}&lang=en`,
  },
];

for (const { name, from, to } of redirectCases) {
  test(`redirects ${name} to the canonical permalink`, async ({ page }) => {
    await page.goto(from);
    await expect(page).toHaveURL(new RegExp(`${to.replace(/[?+]/g, "\\$&")}$`));
  });
}

test("illegal input shows an alert and does not redirect", async ({ page }) => {
  await page.goto("/?kifu=P75");
  await expect(page.locator('p[role="alert"]')).toBeVisible();
  await expect(page).toHaveURL(/\?kifu=P75$/);
});

test("legal move links from a moves position are moves permalinks", async ({ page }) => {
  await page.goto("/?kifu=P76");
  const link = page.getByRole("link", { name: "☖P-34" });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "/?kifu=P76+P34&lang=en");
});

test("top page is the initial position without a redirect", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/$/);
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
  // Both piece stands are boxed at exactly the board width.
  const boardWidth = (await page.getByLabel("Shogi board").boundingBox())!.width;
  for (const hand of await page.locator(".hand").all()) {
    expect(Math.abs((await hand.boundingBox())!.width - boardWidth)).toBeLessThan(1);
  }
  const movesWidth = (await page.locator("ul.moves").boundingBox())!.width;
  expect(Math.abs(movesWidth - boardWidth)).toBeLessThan(1);
  await expect(page.getByRole("link", { name: "☗P-76" })).toHaveAttribute(
    "href",
    "/?kifu=P76&lang=en",
  );
});

test("scrambled SFEN hands redirect to canonical hand order", async ({ page }) => {
  const scrambled = "4k4/9/9/9/9/9/9/9/4K4 b plnsgbrPLNSGBR";
  const canonical = "4k4/9/9/9/9/9/9/9/4K4 b RBGSNLPrbgsnlp";
  await page.goto(`/?sfen=${encodeQueryValue(scrambled)}`);
  await expect(page).toHaveURL(
    new RegExp(`\\?sfen=${encodeQueryValue(canonical).replace(/[?+]/g, "\\$&")}&lang=en$`),
  );
});

test("capture without x redirects to the x form", async ({ page }) => {
  await page.goto("/?kifu=P76+P34+B22%2B+S22");
  await expect(page).toHaveURL(/\?kifu=P76\+P34\+Bx22%2B\+Sx22&lang=en$/);
});

test("illegal SFEN shows an alert and does not redirect", async ({ page }) => {
  const illegal = "4k4/4G4/9/9/9/9/9/9/4K4 b -";
  await page.goto(`/?sfen=${encodeQueryValue(illegal)}`);
  await expect(page.locator('p[role="alert"]')).toBeVisible();
  await expect(page).toHaveURL(
    new RegExp(`\\?sfen=${encodeQueryValue(illegal).replace(/[?+]/g, "\\$&")}$`),
  );
});

test("clicking a piece and its destination moves there", async ({ page }) => {
  await page.goto("/");
  const cells = page.locator("table.board td");
  await cells.nth(6 * 9 + 2).click();
  await cells.nth(5 * 9 + 2).click();
  await expect(page).toHaveURL(/\?kifu=P76&lang=en$/);
});

test("promotion choice offers both moves", async ({ page }) => {
  await page.goto("/?kifu=P76+P34");
  const cells = page.locator("table.board td");
  await cells.nth(7 * 9 + 1).click();
  await cells.nth(1 * 9 + 7).click();
  await expect(page.locator(".dialog button")).toHaveCount(2);
  await page.getByRole("button", { name: "Promote", exact: true }).click();
  await expect(page).toHaveURL(/\?kifu=P76\+P34\+Bx22%2B&lang=en$/);
});

test("moving does not reload the page", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => {
    (window as unknown as { marker: number }).marker = 42;
  });
  await page.getByRole("link", { name: "☗P-76" }).click();
  await expect(page).toHaveURL(/\?kifu=P76&lang=en$/);
  const marker = await page.evaluate(() => (window as unknown as { marker?: number }).marker);
  expect(marker).toBe(42);
  await page.goBack();
  await expect(page).toHaveURL(/\/$/);
});

test("the board never moves when the legal move list changes", async ({ page }) => {
  await page.goto("/");
  const before = await page.getByLabel("Shogi board").boundingBox();
  await page.getByRole("link", { name: "☗P-76" }).click();
  await expect(page).toHaveURL(/\?kifu=P76&lang=en$/);
  const after = await page.getByLabel("Shogi board").boundingBox();
  expect(after).toEqual(before);
});

// Language parameter: Japanese labels, preserved across moves and
// canonical redirects; any other value canonicalises away.
test("lang=ja shows Japanese move labels and keeps lang in links", async ({ page }) => {
  await page.goto("/?lang=ja");
  await expect(page).toHaveURL(/\?lang=ja$/);
  const link = page.getByRole("link", { name: "☗7六歩" });
  await expect(link).toBeVisible();
  await expect(link).toHaveAttribute("href", "/?kifu=P76&lang=ja");
  await link.click();
  await expect(page).toHaveURL(/\?kifu=P76&lang=ja$/);
  await expect(page.getByRole("link", { name: "3四歩" })).toHaveAttribute(
    "href",
    "/?kifu=P76+P34&lang=ja",
  );
});

test("language dropdown switches labels without reloading", async ({ page }) => {
  await page.goto("/?kifu=P76+P34");
  await page.evaluate(() => {
    (window as unknown as { marker: number }).marker = 7;
  });
  await page.getByLabel("Language").selectOption("ja");
  await expect(page).toHaveURL(/\?kifu=P76\+P34&lang=ja$/);
  await expect(page.getByRole("link", { name: "2二角成" })).toBeVisible();
  const marker = await page.evaluate(() => (window as unknown as { marker?: number }).marker);
  expect(marker).toBe(7);
  await page.getByLabel("Language").selectOption("en");
  await expect(page).toHaveURL(/\?kifu=P76\+P34&lang=en$/);
  await expect(page.getByRole("link", { name: "Bx22+" })).toBeVisible();
});

test("canonical redirect preserves lang=ja and drops other lang values", async ({ page }) => {
  await page.goto("/?kifu=P-76+P-34&lang=ja");
  await expect(page).toHaveURL(/\?kifu=P76\+P34&lang=ja$/);
  await page.goto("/?kifu=P76+P34&lang=fr");
  await expect(page).toHaveURL(/\?kifu=P76\+P34&lang=en$/);
  await page.goto("/?lang=en");
  await expect(page).toHaveURL(/\/$/);
});

// Titles follow the language: Japanese kifu and 将棋 under
// lang=ja, hyphenated kifu and Shogi under lang=en; a position
// reached by SFEN alone has no kifu, so the title is the bare
// game name in either language.
test("document title follows lang and kifu presence", async ({ page }) => {
  await page.goto("/?kifu=P76+P34&lang=ja");
  await expect(page).toHaveTitle("☗7六歩☖3四歩 - 将棋");
  await expect(page.getByRole("link", { name: "☗2二角成", exact: true })).toHaveAttribute(
    "href",
    "/?kifu=P76+P34+Bx22%2B&lang=ja",
  );
  await page.goto(`/?sfen=${encodeQueryValue(INITIAL_SFEN)}&lang=ja`);
  await expect(page).toHaveTitle("将棋");
  await page.goto(`/?sfen=${encodeQueryValue(INITIAL_SFEN)}&lang=en`);
  await expect(page).toHaveTitle("Shogi");
});

// Successors of an SFEN position are SFEN permalinks (never kifu)
// and always carry lang, in either language. After P-76 the
// initial SFEN's successor list is gote's, so its labels carry ☖.
test("SFEN successors are SFEN permalinks carrying lang", async ({ page }) => {
  const afterP76 = "lnsgkgsnl/1r5b1/ppppppppp/9/9/2P6/PP1PPPPPP/1B5R1/LNSGKGSNL w -";
  await page.goto(`/?sfen=${encodeQueryValue(INITIAL_SFEN)}&lang=ja`);
  await expect(page.getByRole("link", { name: "☗7六歩", exact: true })).toHaveAttribute(
    "href",
    `/?sfen=${encodeQueryValue(afterP76)}&lang=ja`,
  );
  await page.goto(`/?sfen=${encodeQueryValue(afterP76)}&lang=en`);
  await expect(page.getByRole("link", { name: "☖P-34", exact: true })).toHaveAttribute(
    "href",
    `/?sfen=${encodeQueryValue(
      "lnsgkgsnl/1r5b1/pppppp1pp/6p2/9/2P6/PP1PPPPPP/1B5R1/LNSGKGSNL b -",
    )}&lang=en`,
  );
});

// The move list shrinks its font to fit: it never scrolls, even in
// a position with many legal moves.
test("legal move list fits without scrolling", async ({ page }) => {
  await page.goto("/?kifu=P76+P34+Bx22%2B+Sx22");
  const fits = await page
    .locator("ul.moves")
    .evaluate((list) => list.scrollHeight <= list.clientHeight + 1);
  expect(fits).toBe(true);
});
