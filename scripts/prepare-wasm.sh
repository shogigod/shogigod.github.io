#!/usr/bin/env bash
# Rebuild public/wasm from the pinned shogigod commit and verify hashes.
set -euo pipefail
cd "$(dirname "$0")/.."
engine=$(node -e 'console.log(JSON.parse(require("fs").readFileSync("components.json","utf8")).engine)')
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
node scripts/verify-wasm.mjs
