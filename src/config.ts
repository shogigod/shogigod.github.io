// Host configuration for the pinned Rust WASM engine.
import { createWebUsiWorker, type AiOptions } from "shogigod-gui/src/index";

// Engine time budgets offered to visitors, milliseconds per move.
export const MOVETIME_OPTIONS = [300, 1000, 3000] as const;
export type MovetimeMs = (typeof MOVETIME_OPTIONS)[number];

// Glue path of the pinned wasm-bindgen --target web package.
export const WASM_GLUE = "wasm/shogigod.js";

// Absolute glue URL beside the served index.html.
export const wasmGlueUrl = (base: string): string => new URL(WASM_GLUE, base).href;

// Build a fresh engine handle factory for the injected WASM URL.
export const engineFactory =
  (base: string): AiOptions["factory"] =>
  () =>
    createWebUsiWorker(wasmGlueUrl(base));
