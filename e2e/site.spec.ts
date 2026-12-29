// Browser check: canonical moves permalink and input box value.
import { expect, test } from "@playwright/test";

test("moves permalink shows position and input value", async ({ page }) => {
  await page.goto("/?moves=P-76+P-34");
  await expect(page.getByRole("heading", { name: "Shogigod" })).toBeVisible();
  await expect(page.getByLabel("Shogi position (SFEN / moves)")).toHaveValue("P-76 P-34");
  await expect(page.getByRole("heading", { name: "Legal moves" })).toBeVisible();
});
