/**
 * Mutation testing over the shogi core and the input machine: the score
 * is the unit suite's measured adequacy. Read it with `pnpm exec nx
 * test-mutation`, periodically -- minutes, not the
 * check chain. Speed is per-test coverage plus incremental mode (local
 * cache, not committed).
 */

/**
 * The plugins are named explicitly: default glob discovery looks for them
 * beside the core package, which pnpm's isolated layout does not provide.
 */
import type { PartialStrykerOptions } from "@stryker-mutator/api/core";

const config: PartialStrykerOptions = {
  packageManager: "pnpm",
  plugins: ["@stryker-mutator/typescript-checker", "@stryker-mutator/vitest-runner"],
  reporters: ["progress", "clear-text"],
  testRunner: "vitest",
  coverageAnalysis: "perTest",
  incremental: true,
  timeoutMS: 60000,
  dryRunTimeoutMinutes: 10,
  vitest: {
    configFile: "vitest.stryker.config.ts",
    dir: ".",
    pool: "forks",
  },
  checkers: ["typescript"],
  tsconfigFile: "tsconfig.stryker.json",
  mutate: ["src/**/*.ts", "app/input-machine.ts"],
  testFiles: ["test/shogi.test.ts", "test/conformance.test.ts", "test/input-machine.test.ts"],
  ignorePatterns: [
    "**",
    "!src/**",
    "!app/input-machine.ts",
    "!test/**",
    "!tsconfig.json",
    "!tsconfig.stryker.json",
    "!package.json",
    "!*.config.ts",
    "!vitest.stryker.config.ts",
  ],
};

export default config;
