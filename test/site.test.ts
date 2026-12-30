// Product test: the built static site itself must operate.
// Hosting is arbitrary, so the suite is locally complete: it serves
// the static export (out/) itself and fetches the canonical
// permalink from that local server, never from a named host.

import assert from "node:assert/strict";
import crypto from "node:crypto";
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
    "out/index.html is missing: build first (pnpm exec nx check builds before testing)",
  );
  const { server, origin } = await serveStaticExport();
  try {
    const response = await fetch(`${origin}/?kifu=P76+P34`);
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /text\/html/);
    const html = await response.text();
    assert.match(html, /<title>Shogi<\/title>/);
    assert.doesNotMatch(html, /Every shogi position has a permalink\./);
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
    // Every piece graphic operates too: one PNG per kind and
    // promotion per side, sente uppercase and gote with a 1 suffix
    // (SFEN names, the gote king as k). No two share a graphic.
    const komaFiles = [
      "+B.png",
      "+B1.png",
      "+L.png",
      "+L1.png",
      "+N.png",
      "+N1.png",
      "+P.png",
      "+P1.png",
      "+R.png",
      "+R1.png",
      "+S.png",
      "+S1.png",
      "B.png",
      "B1.png",
      "G.png",
      "G1.png",
      "K.png",
      "K1.png",
      "L.png",
      "L1.png",
      "N.png",
      "N1.png",
      "P.png",
      "P1.png",
      "R.png",
      "R1.png",
      "S.png",
      "S1.png",
    ];
    assert.deepEqual(fs.readdirSync(path.join(outDir, "koma")).toSorted(), komaFiles);
    const hashes = new Set<string>();
    for (const file of komaFiles) {
      const komaResponse = await fetch(`${origin}/koma/${file}`);
      assert.equal(komaResponse.status, 200, file);
      const bytes = Buffer.from(await komaResponse.arrayBuffer());
      // PNG signature.
      assert.deepEqual(
        [...bytes.subarray(0, 8)],
        [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
        file,
      );
      hashes.add(crypto.createHash("sha256").update(bytes).digest("hex"));
    }
    assert.equal(hashes.size, komaFiles.length);
  } finally {
    server.close();
  }
});
