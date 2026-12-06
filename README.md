# CubeLab

CubeLab is a free 3x3 Rubik's Cube site. It has a step-by-step beginner guide, an algorithm library for F2L, OLL and PLL on an interactive 3D cube, and a timer with random-state scrambles. Everything runs in the browser. There are no accounts, and your times stay on your device.

## What's in it

| Page       | What it does                                                                                                                                                                                                                         |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Learn      | Cube basics, move notation and seven beginner steps. Each step is split into short parts with one idea each. A part shows the same state on the 3D cube, highlights the pieces to look at, and lists the moves to run.               |
| Algorithms | 2-look OLL and PLL, all 41 F2L cases, all 57 OLL cases, all 21 PLL cases, 40 COLL cases and 472 ZBLL cases. Pick a case to see it on the cube in 3D or 2D, replay the moves at a speed you choose, copy them and mark your progress. |
| Timer      | WCA-style inspection, ao5, ao12 and ao100, +2 and DNF, practice scrambles for OLL and PLL, JSON and CSV export and import, full screen, and undo after you delete a solve.                                                           |

Each algorithm page lists solvers who use that stage, with their current WCA world rank.

## How it was made

**Stack.** Vite, TypeScript in strict mode and plain DOM code. There is no UI framework. The site builds to static files. [cubing.js](https://js.cubing.net/cubing/) provides the 3D cube, the random-state scrambles and the cube maths. [idb-keyval](https://github.com/jakearchibald/idb-keyval) stores timer data in IndexedDB.

**Research.** The structure follows how speedcubers learn: the layer-by-layer method first, then CFOP in stages. Algorithms come from widely published community lists. The sources are credited below.

**Algorithms are checked by code.** `npm test` runs every algorithm on a virtual cube.

- OLL and PLL tests confirm that each algorithm keeps the first two layers intact and that no two cases are the same.
- F2L has 41 cases, one for each distinct arrangement of a corner and its edge, up to turns of the top layer. A test confirms that all 41 are covered and that each algorithm solves exactly one slot. Some F2L algorithms were found by a search over R, U and F turns, then verified the same way.
- COLL and ZBLL algorithms come from an existing community list. Each one is checked to keep the first two layers and the edge orientation, and no two cases are the same.
- The beginner algorithms are checked to leave the solved layers untouched.

**Pictures come from the cube state.** The case thumbnails and the Learn diagrams are SVG drawn from a virtual cube, so they load instantly and always match the 3D cube. Only the large cube uses WebGL, and there is one per page.

**Fast and light.** The 3D library loads on demand. Scrambles are generated in a Web Worker. Thumbnails are drawn only when they scroll into view.

**WCA data.** Solver ranks come from the official WCA API and are cached for 24 hours. A dated snapshot is shown if the request fails. Each solver entry in `src/data/solvers.ts` has a WCA ID and a source for the method claim, because the WCA does not record which method a competitor uses.

**Design.** Light theme by default, with a dark theme you can switch to. Inter and JetBrains Mono fonts, one accent colour, and the cube's own colours as the only decoration. Colour letters can be turned on in the footer.

## Project layout

```
src/data/        algorithm sets, beginner steps and solver entries
src/cube/        3D player, state reading and SVG drawing
src/learn.ts     Learn page: parts, highlights and move tiles
src/ui/          shared dialogs
src/styles/      the one stylesheet
src/algs/        algorithm browser
src/timer/       timer, stats, scrambles and storage
src/wca/         WCA API client
tests/           algorithm, stats and data tests
```

To add or change an algorithm, edit the file in `src/data/`. The tests fail if the change breaks the first two layers or duplicates a case.

## Thanks

Thanks to the [cubing.js](https://github.com/cubing/cubing.js) team, led by Lucas Garron, for the 3D cube, the scramblers and the cube maths that this site is built on.

Thanks to the [World Cube Association](https://www.worldcubeassociation.org) for the public results API behind the solver ranks.

Thanks to [moishy-cubing](https://github.com/moishy-r/moishy-cubing) by Moshe Rosenberg (MIT) for the COLL and ZBLL algorithm lists, which it collected from [SpeedCubeDB](https://speedcubedb.com).

Thanks to the cubing community for the algorithm knowledge collected over decades, in particular [Speedsolving.com](https://www.speedsolving.com/wiki/index.php/Main_Page), [SpeedCubeDB](https://speedcubedb.com), [AlgDB](https://algdb.net), [J Perm](https://jperm.net) and the official [Rubik's beginner guide](https://www.rubiks.com). Algorithms are sequences of moves, and the lists here were checked on a virtual cube before they went in. Visit those sites for alternative algorithms and for solvers' own guides.

Thanks to the speedcubers listed on the site for the sources that document their methods.

## Legal

CubeLab is an independent fan project. It is not affiliated with or endorsed by the World Cube Association, Rubik's Brand Ltd or any solver mentioned on the site. Rubik's Cube is a trademark of Rubik's Brand Ltd. WCA is a trademark of the World Cube Association.

Solver names, countries and ranks are public information from the WCA. Method statements link to public sources. Open an issue if you want an entry corrected or removed.

The site stores your timer data in your browser. It sends nothing to a server of its own. The only request it makes to another service is to the WCA API for ranks.

The software is provided as it is, without warranty of any kind.

## Licence

CubeLab is released under the [MIT licence](LICENSE).

It uses cubing.js under the MPL-2.0 option of its dual licence (MPL-2.0 or GPL-3.0-or-later). idb-keyval is Apache-2.0. Vite, Vitest and the other build tools are MIT or Apache-2.0. These packages are installed with `npm install` and carry their own licences.
