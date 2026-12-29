# Instructions for coding agents

## Build and test commands

See `README.md` (Development) for the commands themselves; this section only adds what the README does not say.

- The tasks are Nx targets in `project.json`; run them through Nx (`pnpm exec nx <target>`). `package.json` scripts hold only the test variants and `mutate`.
- Verification runs where the change was made: whoever produces a change runs `pnpm exec nx check` in their own environment and reports what ran and the counts. Browser behaviour also runs `pnpm exec nx test-e2e`.
- Mutation testing is periodic only, never part of `check`: `pnpm exec nx test-mutation`.

## Gotchas

- The product is the static site itself; hosting is arbitrary. Tests are locally complete: the product test serves the built static export (`out/`) itself and never fetches a named host.
- Tests live in the repository-root `test/`; `vitest.config.ts` fixes discovery to `test/**/*.test.ts`. Never put tests in `src/`.
- `src/` is the pure shogi core and imports neither `app/` nor Next nor React. Its public surface is exactly `encodeQueryValue`, `normalizeSfen` and `parseShogi`.
- Expected values come from the README, the canonical-form rules and the rules of shogi — never from the implementation's current output. Input notation, legal moves and illegal positions use conformance-style case data separated from the runner.
- The canonical permalink is `?moves=P-76+P-34`: hyphenated piece-destination moves, spaces as `+`, a literal promotion `+` as `%2B`, declining promotion as `=`, captures with `x`, and SFEN without the trailing ply. Every other accepted spelling redirects there; the top page is the initial position without a redirect, showing the board table, both hands, and the legal move list with its count only, and the input box holds the actual input position as its value, with no placeholder.
- Japanese kifu input supports only natural disambiguation (`右`/`左`/`直`/`上`/`寄`/`引`), never parenthesised origins; `不成` is required where declining promotion was a choice, `打` appears only where a board move could be confused with the drop, and the promoted rook is canonically `竜`.
- Dependencies are always the latest version, declared with `^` ranges. After an update, `pnpm outdated` is empty.
- Keep the ordinary suite fast: measure its duration, constrain heavy property tests, and keep mutation testing out of the check chain.
