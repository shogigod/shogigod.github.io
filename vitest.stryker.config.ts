// Vitest under Stryker instrumentation: same discovery, longer
// timeout because instrumented code runs slower.
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    testTimeout: 60000,
  },
});
