// Test discovery: root test/ only, never src/.

import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts", "app/input-machine.ts"],
      reporter: ["text", "html"],
      reportsDirectory: "reports/coverage",
      thresholds: { statements: 90, branches: 90, functions: 95, lines: 95 },
    },
  },
});
