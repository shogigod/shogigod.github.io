// Formal host-configuration tests: expectations from URL semantics
// and the pinned component manifest.
import { readFileSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MOVETIME_OPTIONS, WASM_GLUE, wasmGlueUrl } from "../src/config";

describe("WASM glue URL", () => {
  it("resolves beside the served index.html", () => {
    expect(WASM_GLUE).toBe("wasm/shogigod.js");
    expect(wasmGlueUrl("https://shogigod.github.io/")).toBe(
      "https://shogigod.github.io/wasm/shogigod.js",
    );
    expect(wasmGlueUrl("http://127.0.0.1:4322/")).toBe("http://127.0.0.1:4322/wasm/shogigod.js");
  });
});

describe("engine time budgets", () => {
  it("offers positive ascending movetimes in milliseconds", () => {
    expect(MOVETIME_OPTIONS.length).toBeGreaterThan(0);
    for (let i = 0; i < MOVETIME_OPTIONS.length; i++) {
      expect(MOVETIME_OPTIONS[i]).toBeGreaterThan(0);
      if (i > 0) expect(MOVETIME_OPTIONS[i]!).toBeGreaterThan(MOVETIME_OPTIONS[i - 1]!);
    }
  });
});

describe("pinned components", () => {
  it("pins SHA-256 commits and the exact WASM artifact set", () => {
    const components = JSON.parse(readFileSync("components.json", "utf8"));
    expect(components.gui).toMatch(/^[0-9a-f]{64}$/);
    expect(components.engine).toMatch(/^[0-9a-f]{64}$/);
    const expected = [...Object.keys(components.wasmSha256), "PIN.json", "shogigod_bg.wasm"].sort();
    expect(readdirSync("public/wasm").sort()).toEqual(expected);
    for (const name of Object.keys(components.wasmSha256)) {
      expect(components.wasmSha256[name]).toMatch(/^[0-9a-f]{64}$/);
    }
    const pin = JSON.parse(readFileSync("public/wasm/PIN.json", "utf8"));
    expect(pin.engine).toBe(components.engine);
    expect(pin.wasmBindgenCli).toBe(components.wasmBindgenCli);
    const wasm = readFileSync("public/wasm/shogigod_bg.wasm");
    expect(wasm.subarray(0, 4).toString("latin1")).toBe("\0asm");
  });
});
