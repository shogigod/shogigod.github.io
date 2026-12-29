// Product test: the deployed GitHub Pages site itself must operate.
// Unlike an NPM module, this repository's product is the Pages site,
// so the suite depends on its live operation.

import assert from "node:assert/strict";
import { test } from "vitest";

const CANONICAL_URL = "https://shogigod.github.io/?moves=P-76+P-34";

test("the canonical permalink operates on GitHub Pages", async () => {
  const response = await fetch(CANONICAL_URL);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /text\/html/);
  const html = await response.text();
  assert.match(html, /<title>Shogigod<\/title>/);
  assert.match(html, /<h1>Shogigod<\/h1>/);
  assert.match(html, /Every shogi position has a permalink\./);
  // Every script and stylesheet the page names must also operate.
  const assets = [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map(
    (match) => match[1]!,
  );
  assert.ok(assets.length > 0, "page names no static assets");
  for (const asset of assets) {
    const assetResponse = await fetch(new URL(asset, CANONICAL_URL));
    assert.equal(assetResponse.status, 200, asset);
    await assetResponse.arrayBuffer();
  }
}, 30_000);
