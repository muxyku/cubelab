# CubeLab

A calm 3x3 Rubik's Cube site: a 7-step beginner guide, a 3D algorithm library (F2L, OLL, PLL),
solver methods with live WCA ranks, and a timer with random-state scrambles.

```
npm install
npm run dev           # http://localhost:5173
npm run build         # static site in dist/
npm run preview       # serve the built site
```

## Checks

```
npm test              # validates every algorithm on a virtual cube, plus timer and data tests
npm run lint
npm run typecheck
npm run format:check  # npm run format to fix
```

CI runs all of these on every push and pull request (`.github/workflows/ci.yml`).

## Content

- Algorithms live in `src/data/*.ts`. Tests fail if an algorithm breaks the first two layers, if OLL or PLL
  is incomplete or has duplicates, or if two F2L entries are the same case.
- The "Used by" lists on the algorithms page come from `src/data/solvers.ts`. Add the WCA ID and a source link for every method claim.
- Times are stored only in the browser (IndexedDB), with JSON and CSV export and import.

## Deploy

`npm run build` produces a fully static site in `dist/` that works from any path. Host it on GitHub Pages,
Netlify, Cloudflare Pages or similar. On the host, add a Content-Security-Policy that allows
`worker-src blob:` and `'wasm-unsafe-eval'`, which the scramble generator needs.

## License

MIT
