# CubeLab

Beginner-to-advanced 3x3 Rubik's Cube site: 7-step guide, 3D algorithm library (F2L, OLL, PLL),
solver/method pages with live WCA ranks, and a timer with random-state scrambles.

```
npm install
npm run dev      # http://localhost:5173
npm test         # validates every algorithm with cubing.js
npm run build    # static site in dist/
```

- Algorithms live in `src/data/*.ts`. `npm test` fails if an alg breaks F2L, if OLL/PLL are not
  complete and distinct, or if two F2L entries are the same case.
- Solvers live in `src/data/solvers.ts`. Add the WCA ID and a source for any method claim.
- Times are stored in the browser only (IndexedDB), with JSON/CSV export and import.
