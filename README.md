# shogipedia.github.io

Encyclopedia of shogi. Every shogi position has a permalink:

- `/?sfen=lnsgkgsnl%2F1r5b1%2Fppppppppp%2F9%2F9%2F9%2FPPPPPPPPP%2F1B5R1%2FLNSGKGSNL%20b%20-%201` — position by SFEN
- `/?kif=7g7f_3c3d_8h2b%2B_3a2b` — position reached by a kifu from the initial position (USI moves, underscore-separated; Japanese notation such as `☗7六歩☖3四歩☗2二角成☖同銀` is also accepted)

The board is shown as a BOD diagram including hands, and each legal move links to the resulting position. Legal moves are generated in full (drops, nifu, forced promotion, uchifuzume), giving the legal move count and list (USI), material scores per side and their difference (pawn 1, lance 3, knight 3, silver 5, gold 6, bishop 8, rook 10, promoted pieces counting as gold / 12 / 14, hands included), check / checkmate status, canonical SFEN normalization (hands in RBGSNLP order), rotation symmetry with sides swapped, attacked-square counts, entering-king declaration points (sente /28, gote /27), and a deterministic position hash. Illegal positions (side not to move in check, nifu, dead pieces, piece totals beyond the set) are rejected.

This code was migrated from `wikinder/data-test`, where shogi was one of eight data categories.

## Development

```sh
pnpm install
pnpm dev
```

Verification (typecheck, tests, lint, static build):

```sh
pnpm check
```

Fully static export; no server runtime is required. `.github/workflows/pages.yml` deploys to GitHub Pages on pushes to main.
