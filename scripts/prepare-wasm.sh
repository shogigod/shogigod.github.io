#!/usr/bin/env bash
# Rebuild public/wasm from the pinned shogigod commit and verify pins.
set -euo pipefail
cd "$(dirname "$0")/.."
engine=$(node -e 'console.log(JSON.parse(require("fs").readFileSync("components.json","utf8")).engine)')
cli=$(node -e 'console.log(JSON.parse(require("fs").readFileSync("components.json","utf8")).wasmBindgenCli)')
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git init --object-format=sha256 "$tmp/shogigod"
git -C "$tmp/shogigod" remote add origin https://github.com/shogigod/shogigod.git
git -C "$tmp/shogigod" fetch origin main
git -C "$tmp/shogigod" checkout "$engine"
(cd "$tmp/shogigod" && ./scripts/build-wasm.sh)
rm -rf public/wasm
mkdir -p public/wasm
cp "$tmp/shogigod/out/wasm/"* public/wasm/
node -e '
  const fs = require("node:fs");
  const c = JSON.parse(fs.readFileSync("components.json", "utf8"));
  fs.writeFileSync("public/wasm/PIN.json", JSON.stringify({ engine: c.engine, wasmBindgenCli: c.wasmBindgenCli }, null, 2) + "\n");
'
node scripts/verify-wasm.mjs
