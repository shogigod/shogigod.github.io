# shogigod.github.io

Play shogi in the browser against the Rust `shogigod` USI engine.

The static site is the Web host for the React Native [`shogigod-gui`](https://github.com/shogigod/shogigod-gui)
codebase, pinned by commit sha. The board, rules adjudication, KIF
handling, and USI boundary come from that dependency; rules
adjudication is owned by `shogi-js-test` inside it. This repository
only supplies the host controls (side, engine time budget, new game)
and injects the pinned WASM engine into the GUI's Web USI worker.

`components.json` pins the `shogigod-gui` commit, the `shogigod` Rust
engine commit, and the `wasm-bindgen-cli` version. `public/wasm/`
carries the generated `--target web` package together with `PIN.json`;
`verify-wasm` checks the deterministic glue hashes, the pin, and the
WebAssembly header. The compiled `.wasm` bytes themselves embed host
source paths and are therefore not byte-identical across operating
systems, so the Pages workflow rebuilds them from the pinned engine
commit on Linux before deploying. The engine speaks USI through a
dedicated Web Worker; full move history is sent on every turn and
every `bestmove` is validated against shogi-js-test legal moves.

## Development

The tasks are Nx targets in `project.json`; run them through Nx (`pnpm exec nx <target>`).

- `pnpm exec nx setup`: installs dependencies and the Playwright Chromium browser.
- `pnpm exec nx dev`: runs the Vite development server.
- `pnpm exec nx check`: runs format, type, lint, unused-export, WASM pin verification, static build, and unit tests.
- `pnpm exec nx test-e2e`: runs the Playwright product tests against the built `dist/` served locally.
- `pnpm exec nx local-deploy`: runs the full check and browser product tests against the built `dist/` on localhost, mirroring the Pages deploy output before pushing.
- `pnpm exec nx preview`: builds the site and serves `dist/` locally.
- `./scripts/prepare-wasm.sh`: rebuilds `public/wasm/` from the pinned `shogigod` commit and verifies its pins (requires Rust `wasm32-unknown-unknown` target and `wasm-bindgen-cli` matching `components.json`).

Tests live in `test/` and `e2e/`; expectations come from the rules
of shogi, URL semantics, and the USI protocol, never from
implementation output. Fully static export; no server runtime is
required. `.github/workflows/pages.yml` rebuilds the pinned WASM
engine and deploys `dist/` to GitHub Pages on pushes to `main` that
can change the site output.

## License

MIT
