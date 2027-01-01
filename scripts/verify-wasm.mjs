// Verify committed WASM artifacts against the pinned engine build.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";

const components = JSON.parse(readFileSync(new URL("../components.json", import.meta.url), "utf8"));
const dir = new URL("../public/wasm/", import.meta.url);
const actual = readdirSync(dir).sort();
const expected = Object.keys(components.wasmSha256).sort();

if (JSON.stringify(actual) !== JSON.stringify(expected)) {
  console.error(`wasm files mismatch: expected ${expected.join(", ")}, got ${actual.join(", ")}`);
  process.exit(1);
}

for (const name of expected) {
  const digest = createHash("sha256")
    .update(readFileSync(new URL(name, dir)))
    .digest("hex");
  if (digest !== components.wasmSha256[name]) {
    console.error(`wasm hash mismatch for ${name}: ${digest}`);
    process.exit(1);
  }
}
console.log(`wasm pin ok: ${components.engine.slice(0, 7)} (${expected.length} files)`);
