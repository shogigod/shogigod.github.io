// Layering: src/ is the pure core, app/ renders it, tests live in test/.

import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "vitest";
import * as shogi from "../src/shogi";
import { positionCases } from "./conformance/cases";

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

test("no conformance data file exceeds 300 lines", () => {
  for (const file of collect(path.join(repoRoot, "test", "conformance"))) {
    const lines = fs.readFileSync(file, "utf8").split("\n").length;
    assert.ok(lines <= 300, `${file}: ${lines} lines`);
  }
});

// Variants of one rule are not test expansion. The position case
// count is capped; raising it needs a new rule or dimension, argued
// in the commit, not silent accumulation.
test("conformance position cases stay under the variant cap", () => {
  assert.ok(positionCases.length <= 100, `${positionCases.length} position cases`);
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

// Documentation and deployment wiring: every Nx command the README
// names exists as a target, format keeps its "run" form, and the
// Pages workflow deploys only when site output can change.
test("documented Nx commands exist as targets", () => {
  const readme = fs.readFileSync(path.join(repoRoot, "README.md"), "utf8");
  const projectJson = JSON.parse(fs.readFileSync(path.join(repoRoot, "project.json"), "utf8")) as {
    targets: Record<string, unknown>;
  };
  const documented = [...readme.matchAll(/pnpm exec nx (?:run )?([a-z][a-z-]*)/g)].map(
    (match) => match[1]!,
  );
  assert.ok(documented.length > 0);
  for (const target of documented) assert.ok(target in projectJson.targets, target);
  for (const target of ["setup", "dev", "check", "format", "test", "preview"])
    assert.ok(documented.includes(target), target);
  // "nx format" without "run" is Nx's built-in, never documented.
  assert.match(readme, /pnpm exec nx run format/);
  assert.doesNotMatch(readme, /pnpm exec nx format\b/);
});

test("deploy workflow triggers only on site-output paths", () => {
  const workflow = fs.readFileSync(path.join(repoRoot, ".github/workflows/pages.yml"), "utf8");
  for (const triggerPath of [
    '"app/**"',
    '"src/**"',
    '"public/**"',
    '"next.config.ts"',
    '"package.json"',
    '"pnpm-lock.yaml"',
  ])
    assert.ok(workflow.includes(triggerPath), triggerPath);
  // Test-only pushes skip deployment.
  assert.doesNotMatch(workflow, /"test\/\*\*"/);
  assert.doesNotMatch(workflow, /"e2e\/\*\*"/);
  // Tests run locally, never during deploy.
  assert.doesNotMatch(workflow, /nx test/);
  assert.match(workflow, /pnpm exec nx build/);
  assert.match(workflow, /path: out/);
});

// Test lanes: Vitest discovers only root test/, Stryker mutates the
// core and the input machine with test files that exist, and
// Playwright serves the built export locally, never a named host.
test("test, mutation and browser configs stay in their lanes", () => {
  const vitest = fs.readFileSync(path.join(repoRoot, "vitest.config.ts"), "utf8");
  assert.match(vitest, /include: \["test\/\*\*\/\*\.test\.ts"\]/);
  const stryker = fs.readFileSync(path.join(repoRoot, "stryker.config.ts"), "utf8");
  assert.match(stryker, /mutate: \["src\/\*\*\/\*\.ts", "app\/input-machine\.ts"\]/);
  const testFiles = [...stryker.matchAll(/"(test\/[a-z.-]+\.test\.ts)"/g)].map(
    (match) => match[1]!,
  );
  assert.ok(testFiles.length > 0);
  for (const file of testFiles) assert.ok(fs.existsSync(path.join(repoRoot, file)), file);
  const playwright = fs.readFileSync(path.join(repoRoot, "playwright.config.ts"), "utf8");
  assert.match(playwright, /testDir: "e2e"/);
  assert.match(playwright, /127\.0\.0\.1:4322/);
  assert.doesNotMatch(playwright, /github\.io/);
});

// Import boundary: tests reach the core only through its public
// window, never through src/shogi/* internals, so the suite
// measures the permalink surface a reader of the site gets. The
// one app import is the input machine, a unit in its own right.
test("tests import the core only through the public window", () => {
  for (const file of collect(path.join(repoRoot, "test"))) {
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(/from\s+"(\.[^"]+)"/g)) {
      const specifier = match[1]!;
      assert.ok(
        specifier === "../src/shogi" ||
          specifier === "../app/input-machine" ||
          specifier.startsWith("./conformance/") ||
          (file.includes(`${path.sep}conformance${path.sep}`) && specifier.startsWith("./")),
        `${file}: ${specifier}`,
      );
    }
  }
  // Browser tests drive the served site, not the core.
  for (const file of collect(path.join(repoRoot, "e2e"))) {
    const source = fs.readFileSync(file, "utf8");
    assert.doesNotMatch(source, /from\s+"\.\./, file);
  }
});
