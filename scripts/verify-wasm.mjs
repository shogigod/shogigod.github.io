// Verify committed WASM artifacts against the pinned engine build.
// The compiled .wasm binary embeds host source paths, so its bytes
// are not identical across OS toolchains; the deterministic glue
// hashes and the source/build pin are checked instead.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";

const components = JSON.parse(readFileSync(new URL("../components.json", import.meta.url), "utf8"));
const dir = new URL("../public/wasm/", import.meta.url);
const actual = readdirSync(dir).sort();
const expected = [...Object.keys(components.wasmSha256), "PIN.json", "shogigod_bg.wasm"].sort();

if (JSON.stringify(actual) !== JSON.stringify(expected)) {
  console.error(`wasm files mismatch: expected ${expected.join(", ")}, got ${actual.join(", ")}`);
  process.exit(1);
}

for (const [name, digest] of Object.entries(components.wasmSha256)) {
  const actualDigest = createHash("sha256")
    .update(readFileSync(new URL(name, dir)))
    .digest("hex");
  if (actualDigest !== digest) {
    console.error(`wasm glue hash mismatch for ${name}: ${actualDigest}`);
    process.exit(1);
  }
}

const pin = JSON.parse(readFileSync(new URL("PIN.json", dir), "utf8"));
if (pin.engine !== components.engine || pin.wasmBindgenCli !== components.wasmBindgenCli) {
  console.error("wasm PIN.json does not match components.json");
  process.exit(1);
}

const wasm = readFileSync(new URL("shogigod_bg.wasm", dir));
if (wasm.length < 10_000 || wasm.subarray(0, 4).toString("latin1") !== "\0asm") {
  console.error("shogigod_bg.wasm is not a valid WebAssembly binary");
  process.exit(1);
}
console.log(`wasm pin ok: ${components.engine.slice(0, 7)} (cli ${components.wasmBindgenCli})`);
