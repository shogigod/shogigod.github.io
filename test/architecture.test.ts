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
  assert.deepEqual(Object.keys(shogi).sort(), ["encodeQueryValue", "normalizeSfen", "parseShogi"]);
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

// Dependency policy: latest versions under caret ranges, never
// pinned exactly, and the pnpm settings that keep the lockfile
// meaning the same thing on a cold machine.
test("dependencies use caret ranges and pnpm settings hold", () => {
  const packageJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8")) as {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
  };
  for (const [name, range] of Object.entries({
    ...packageJson.dependencies,
    ...packageJson.devDependencies,
  })) {
    assert.match(range, /^\^\d+\.\d+\.\d+$/, name);
  }
  const workspace = fs.readFileSync(path.join(repoRoot, "pnpm-workspace.yaml"), "utf8");
  assert.match(workspace, /^minimumReleaseAge: 0$/m);
  assert.match(workspace, /^allowBuilds:\n {2}nx: true$/m);
});

// Task ownership: Nx targets hold the commands; package scripts stay minimal.
test("tasks are Nx targets, not package scripts", () => {
  const packageJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "package.json"), "utf8")) as {
    scripts: Record<string, string>;
  };
  const projectJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "project.json"), "utf8")) as {
    targets: Record<
      string,
      { dependsOn?: string[]; options?: { command?: string; commands?: string[] } }
    >;
  };

  assert.deepEqual(packageJson.scripts, {
    test: "vitest run",
    "test:changed": "vitest run --changed",
    "test:coverage": "vitest run --coverage",
    mutate: "stryker run stryker.config.ts",
  });
  assert.deepEqual(Object.keys(projectJson.targets).sort(), [
    "build",
    "check",
    "check-exports",
    "check-format",
    "dev",
    "format",
    "lint",
    "preview",
    "setup",
    "test",
    "test-changed",
    "test-coverage",
    "test-e2e",
    "test-mutation",
    "typecheck",
  ]);
  assert.deepEqual(projectJson.targets.check?.dependsOn, [
    "check-format",
    "typecheck",
    "lint",
    "check-exports",
    "build",
    "test",
  ]);

  // No target delegates back to a package script except the test variants and mutate.
  const commands = Object.values(projectJson.targets).flatMap(
    (target) =>
      target.options?.commands ?? (target.options?.command ? [target.options.command] : []),
  );
  assert.deepEqual(
    commands.filter((command) => command.startsWith("pnpm ")),
    [
      "pnpm install",
      "pnpm run test",
      "pnpm run mutate",
      "pnpm run test:changed",
      "pnpm run test:coverage",
    ],
  );

  // Command surfaces name Nx targets, never removed package scripts.
  for (const file of [
    "README.md",
    "AGENTS.md",
    ".github/workflows/pages.yml",
    "playwright.config.ts",
    "test/site.test.ts",
    "stryker.config.ts",
  ]) {
    const source = fs.readFileSync(path.join(repoRoot, file), "utf8");
    assert.doesNotMatch(
      source,
      /\bpnpm (?:build|check|dev|e2e|format(?::check)?|knip|lint|mutation|preview|setup:browser|test|typecheck)\b/,
      file,
    );
    // Single-project workspace: Nx commands omit the project name.
    assert.doesNotMatch(source, /\bnx (?:run )?[a-z0-9<>-]+ shogigod\.github\.io\b/, file);
    assert.doesNotMatch(source, /\bnx run shogigod\.github\.io:/, file);
  }
});
