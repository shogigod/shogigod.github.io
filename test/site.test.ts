// Product test: the built static site itself must operate.
// Hosting is arbitrary, so the suite is locally complete: it serves
// the static export (out/) itself and fetches the canonical
// permalink from that local server, never from a named host.

import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "vitest";

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "out");

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

// Minimal static file server: the least a host must do.
function serveStaticExport(): Promise<{ server: http.Server; origin: string }> {
  const server = http.createServer((request, response) => {
    const pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
    const relative = pathname.endsWith("/") ? `${pathname}index.html` : pathname;
    const file = path.join(outDir, relative);
    if (!file.startsWith(outDir) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      "content-type": CONTENT_TYPES[path.extname(file)] ?? "application/octet-stream",
    });
    response.end(fs.readFileSync(file));
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      assert.ok(address !== null && typeof address === "object");
      resolve({ server, origin: `http://127.0.0.1:${address.port}` });
    });
  });
}

test("the canonical permalink operates in the built static site", async () => {
  assert.ok(
    fs.existsSync(path.join(outDir, "index.html")),
    "out/index.html is missing: build first (pnpm exec nx check shogigod.github.io builds before testing)",
  );
  const { server, origin } = await serveStaticExport();
  try {
    const response = await fetch(`${origin}/?moves=P-76+P-34`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
    const html = await response.text();
    assert.match(html, /<title>Shogigod<\/title>/);
    assert.match(html, /<h1>Shogigod<\/h1>/);
    assert.match(html, /Every shogi position has a permalink\./);
    // Every script and stylesheet the page names must also operate,
    // under root-relative paths any static host can serve.
    const assets = [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)].map(
      (match) => match[1]!,
    );
    assert.ok(assets.length > 0, "page names no static assets");
    for (const asset of assets) {
      const assetResponse = await fetch(`${origin}${asset}`);
      assert.equal(assetResponse.status, 200, asset);
      await assetResponse.arrayBuffer();
    }
  } finally {
    server.close();
  }
});
