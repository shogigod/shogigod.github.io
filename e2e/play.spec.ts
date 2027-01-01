// Product test against the built static site served locally.
import { expect, test } from "@playwright/test";

test("human move is answered by the Rust WASM USI engine", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.getByText("shogigod", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Play as sente")).toBeVisible();
  await expect(page.getByLabel("Engine 1000 ms")).toBeVisible();

  // 7七歩 (USI 7g7f) from the initial position, then the engine replies as gote.
  await page.getByLabel("7七 歩").click();
  await page.getByLabel("7六", { exact: true }).click();
  // Both the human move and the engine reply are applied, and it is
  // sente's turn again at the end of the line.
  await expect(page.getByText(/☗ Sente to move · 2\/2 moves/)).toBeVisible({ timeout: 15_000 });
  expect(errors).toEqual([]);
});

test("engine moves first when the visitor chooses gote", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await page.getByLabel("Play as gote").click();
  await expect(page.getByText(/1\/1 moves/)).toBeVisible({ timeout: 15_000 });
  expect(errors).toEqual([]);
});

test("legacy position permalinks redirect to shogidb", async ({ page }) => {
  // Intercepted so the product test never fetches a named host.
  await page.route("https://shogidb.github.io/**", (route) =>
    route.fulfill({ status: 200, body: "shogidb" }),
  );
  await page.goto("/?kifu=P76+P34");
  await page.waitForURL("https://shogidb.github.io/?kifu=P76+P34");
});
