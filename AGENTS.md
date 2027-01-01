# Instructions for coding agents

## Build and test commands

See `README.md` (Development) for the commands themselves; this section only adds what the README does not say.

- The tasks are Nx targets in `project.json`; run them through Nx (`pnpm exec nx <target>`). `package.json` scripts hold only test variants.
- Verification runs where the change was made: whoever produces a change runs `pnpm exec nx check` in their own environment and reports what ran and the counts. Browser behaviour also runs `pnpm exec nx test-e2e`.

## Gotchas

- The product is the static site itself; hosting is arbitrary. Tests are locally complete: the product test serves the built static export (`dist/`) itself and never fetches a named host.
- Tests live in the repository-root `test/`; `vitest.config.ts` fixes discovery to `test/**/*.test.ts`. Never put tests in `src/`. Playwright product tests live in `e2e/`.
- The board, rules adjudication, and USI boundary come from `shogigod-gui`, pinned by commit sha in `package.json`. Rules adjudication belongs to `shogi-js-test` inside that dependency; duplicated logic here must say so.
- The Rust engine is compiled to `wasm32-unknown-unknown` with `wasm-bindgen --target web` in `shogigod`, pinned by commit sha and CLI version in `components.json` and `public/wasm/PIN.json`, and served from `public/wasm/`. `verify-wasm` checks deterministic glue hashes, the pin, and the WebAssembly header; the `.wasm` binary itself embeds host source paths and is not byte-identical across OS toolchains. `scripts/prepare-wasm.sh` rebuilds them from the pinned engine commit; `pnpm exec nx local-deploy` mirrors the deploy output on localhost before pushing.
- The host injects the WASM glue URL into `shogigod-gui`'s Web USI worker; no engine source lives in this repository.
- Dependencies are always the latest version, declared with `^` ranges. After an update, `pnpm outdated` is empty.
- SHA-256 object format: `actions/checkout` cannot fetch this repository, so workflows clone explicitly with `git init --object-format=sha256`.
