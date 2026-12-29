# shogigod.github.io

Every shogi position has a permalink:

- `/?sfen=lnsgkgsnl%2F1r5b1%2Fppppppppp%2F9%2F9%2F9%2FPPPPPPPPP%2F1B5R1%2FLNSGKGSNL+b+-` — position by SFEN (canonical form omits the trailing ply/move number, which defaults to 1; a ply on input redirects to the ply-less form)
- `/?moves=P-76+P-34+Bx22%2B+Sx22` — position reached by moves from the initial position, in the canonical hyphenated piece-destination form (`P-76 P-34 Bx22+ Sx22`, space-separated)

Spaces in query values encode as `+`, never `%20` (a literal `+`, as in promotion, encodes as `%2B`). Moves are also accepted as `P7f P3d Bx2b+ Sx2b`, as USI `7g7f 3c3d 8h2b+ 3a2b`, and in Japanese notation in any marker/digit combination (`☗7六歩☖3四歩☗2二角成☖同銀`, `▲７六歩△３四歩▲２二角成△同銀`, …); every spelling redirects to the canonical `P-76 P-34 Bx22+ Sx22` form. The hyphen may be omitted on input (`P76 P34`) and redirects to the hyphenated form. Japanese notation supports only the natural disambiguation marks `右`/`左`/`直`/`上`/`寄`/`引` (for example `5八金左`, `5八金右`), never parenthesised origins, and declining an available promotion must be written with `不成` (`2二角不成`; bare `2二角` is illegal). The promoted rook is canonically `竜`, as in current official JSA kifu; `龍` on input redirects to `竜`. A drop carries `打` only where a board piece of the same kind could also move to that square; otherwise `打` is illegal. In canonical moves, `*` marks a drop (`B*45`), `x` marks a capture (`Bx22+`, `Bx22=` declining promotion, with the "=" omittable on input), a leading `+` marks a promoted piece (`+P-76`), a trailing `+` marks promotion, a trailing `=` marks declining an available promotion, and a full origin written out after the destination (`G-5869`) appears only where the move would otherwise be ambiguous. The `x` may be omitted on input and redirects to the `x` form.

The board is shown as a BOD diagram including hands, and each legal move links to the resulting position. Legal moves are sorted by destination square in `11`–`19`, `21`–`29`, …, `91`–`99` order. Legal moves are generated in full (drops, nifu, forced promotion, uchifuzume), giving the legal move count and list (USI), material scores per side and their difference (pawn 1, lance 3, knight 3, silver 5, gold 6, bishop 8, rook 10, promoted pieces counting as gold / 12 / 14, hands included), check / checkmate status, canonical SFEN normalization (hands in RBGSNLP order), rotation symmetry with sides swapped, attacked-square counts, entering-king declaration points (sente /28, gote /27), and a deterministic position hash. Illegal positions (side not to move in check, nifu, dead pieces, piece totals beyond the set) are rejected.

This code was migrated from `wikinder/data-test`, where shogi was one of eight data categories.

## Development

The tasks are Nx targets in `project.json`; run them through Nx (`pnpm exec nx <target>`).

- `pnpm exec nx setup`
  Installs the NPM dependencies and the Playwright Chromium browser.
- `pnpm exec nx dev`
  Runs the Next.js development server.
- `pnpm exec nx check`
  Runs the format, type, lint and unused-export checks, builds the static site, and runs the tests.
- `pnpm exec nx run format`
  Formats the source and configuration files with Oxfmt.
  (`nx format` without `run` is Nx's built-in Prettier command and does not run this target.)
- `pnpm exec nx test`
  Builds the static site and runs the unit and product tests.
  - `… test-changed`
    Runs only the tests affected by the files changed since HEAD (a loop accelerator, not a gate).
  - `… test-coverage`
    Runs the tests with coverage. The thresholds are a floor, not a goal: adequacy is measured by mutation testing.
  - `… test-e2e`
    Runs the Playwright tests against the built static export served locally.
  - `… test-mutation`
    Runs Stryker mutation testing. Periodic only; not part of `check` and not run frequently.
- `pnpm exec nx preview`
  Builds the static site and serves `out/` locally.

Tooling: pnpm, Nx, TypeScript 7, oxlint, oxfmt, knip, Vitest, fast-check, Stryker, Playwright, Zod at the query boundary, XState for the input box, and Tailwind CSS.

Tests live in `test/` and include a product test against the built static site: the product of this repository is the static site itself, hosting is arbitrary, and the suite is locally complete — it serves the static export (`out/`) itself rather than fetching any named host. Fully static export; no server runtime is required. `.github/workflows/pages.yml` deploys to GitHub Pages on pushes to main that can change the site output.
