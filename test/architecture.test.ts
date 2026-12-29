// Layering: src/ is the pure core, app/ renders it, tests live in test/.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "vitest";
import * as shogi from "../src/shogi";

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

function collect(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? collect(full) : [full];
  });
}

test("the public surface is exactly the permalink window", () => {
  assert.deepEqual(Object.keys(shogi).sort(), [
    "encodeQueryValue",
    "normalizeSfen",
    "parseShogi",
  ]);
});

test("src/ imports neither app/ nor Next nor React", () => {
  for (const file of collect(path.join(repoRoot, "src"))) {
    const source = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(source, /from\s+"(?:\.\.\/app\/|next(?:\/|")|react(?:\/|"))/, file);
  }
});

test("no test files live under src/", () => {
  const tests = collect(path.join(repoRoot, "src")).filter((file) =>
    /\.(?:test|spec)\.tsx?$/.test(file),
  );
  assert.deepEqual(tests, []);
});
