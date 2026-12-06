import { initChrome, $, esc } from "./main";
import { topSVG } from "./cube/svg";
import { mountWhenVisible } from "./cube/player";
import { NOTATION, STEPS, legend, moveWords } from "./data/beginner";
import type { BeginnerAlg, Diagram, Part } from "./data/beginner";
import { topView } from "./cube/state";
import type { TopView } from "./cube/state";
import type { TwistyPlayer } from "cubing/twisty";

initChrome("learn");

/** `pick` shows text buttons for the diagrams from `from` up to, not including, `to`. */
type ScreenPart = Part & { kind?: "notation" | "end"; pick?: { from: number; to: number } };

interface Screen {
  title: string;
  label: string;
  parts: ScreenPart[];
  diagrams: Diagram[];
  algs: BeginnerAlg[];
  /** Extra help shown under a link on every part. */
  help?: string[];
}

/** Greys out every piece except the listed ones. After z2 the top centre, top-front edge and top-front-right corner are these. */
const FULL = "EDGES:------------,CORNERS:--------,CENTERS:------";
const only = (edge: number | null, corner: number | null, centre: number | null) => {
  const mark = (n: number, keep: number | null) =>
    Array.from({ length: n }, (_, i) => (i === keep ? "-" : "I")).join("");
  return `EDGES:${mark(12, edge)},CORNERS:${mark(8, corner)},CENTERS:${mark(6, centre)}`;
};

/** Keeps the listed pieces and greys out the rest. Numbers are piece indexes in cubing.js order. */
const keep = (edges: number[], corners: number[], centres: number[]) => {
  const mark = (n: number, k: number[]) => Array.from({ length: n }, (_, i) => (k.includes(i) ? "-" : "I")).join("");
  return `EDGES:${mark(12, edges)},CORNERS:${mark(8, corners)},CENTERS:${mark(6, centres)}`;
};
/** After z2 the pieces of the old bottom layer are on top. */
const TOP_LAYER = keep([4, 5, 6, 7], [4, 5, 6, 7], [5]);
const MIDDLE_LAYER = keep([8, 9, 10, 11], [], [1, 2, 3, 4]);
const BOTTOM_LAYER = keep([0, 1, 2, 3], [0, 1, 2, 3], [0]);

const basicsDiagrams: Diagram[] = [
  { title: "A centre", setup: "z2", ring: ["t4"], focus: only(null, null, 5) },
  { title: "An edge", setup: "z2", ring: ["t7", "f1"], focus: only(4, null, null) },
  { title: "A corner", setup: "z2", ring: ["t8", "f2", "r2"], focus: only(null, 5, null) },
  { title: "Hold it like this", setup: "z2", hold: true },
  { title: "Top layer", setup: "z2", focus: TOP_LAYER },
  { title: "Middle layer", setup: "z2", focus: MIDDLE_LAYER },
  { title: "Bottom layer", setup: "z2", focus: BOTTOM_LAYER },
  { title: "White and yellow", setup: "z2", focus: keep([], [], [0, 5]) },
  { title: "Red and orange", setup: "z2", focus: keep([], [], [1, 3]) },
  { title: "Green and blue", setup: "z2", focus: keep([], [], [2, 4]) },
];

const basics: Screen = {
  title: "Cube basics",
  label: "Start",
  diagrams: basicsDiagrams,
  algs: [],
  parts: [
    { text: "Meet the three kinds of piece.", hint: "Tap one to see it on the cube.", choose: "diagrams" },
    { text: "Centres never move.", hint: "The centre colour is the colour of that face.", diagram: 0 },
    { text: "Edges have 2 colours. Corners have 3.", hint: "You solve pieces, not single stickers.", diagram: 1 },
    {
      text: "A layer is one row of the cube.",
      hint: "Top, middle and bottom. You will solve the cube one layer at a time. Tap one to see it.",
      pick: { from: 4, to: 7 },
    },
    {
      text: "Opposite colours.",
      hint: "Each colour has one opposite. Tap a pair to see it. Drag the cube to find both centres.",
      pick: { from: 7, to: 10 },
    },
    {
      text: "Hold your cube like the cube on screen.",
      hint: "Yellow on top, green in front. Turn your cube until it matches. This view stays fixed. Keep your cube that way unless a step says otherwise.",
      diagram: 3,
    },
  ],
};

const notation: Screen = {
  title: "Notation",
  label: "Moves",
  diagrams: [],
  algs: [],
  parts: [
    {
      text: "Each letter is a face. Tap one to see it turn.",
      hint: "R is right, L left, U up, D down, F front, B back. An apostrophe means the other way. A 2 means a half turn.",
      kind: "notation",
    },
    {
      text: "Turn the face, not the whole cube.",
      hint: "The only exception is when a step tells you to turn the whole cube.",
    },
  ],
};

const COMMON_HELP = [
  "Turned a face the wrong way? Turn it back the other way. R and R' undo each other.",
  "Turned the whole cube by mistake? Turn it back so yellow is on top and green is in front.",
];

const steps: Screen[] = STEPS.map((s, i) => ({
  title: s.title,
  label: `Step ${i + 1} of ${STEPS.length} · ${s.title}`,
  diagrams: s.diagrams,
  algs: s.algs,
  parts: s.parts,
  help: [...s.body, ...(s.tip ? [s.tip] : []), ...COMMON_HELP],
}));

const done: Screen = {
  title: "Done",
  label: "Done",
  diagrams: [],
  algs: [],
  parts: [
    {
      text: "You solved it.",
      hint: "Ready to go faster? Learn 2-look OLL next, and start timing your solves.",
      kind: "end",
    },
  ],
};

const screens = [basics, notation, ...steps, done];

const stepEl = $("#step");
const dotsEl = $("#dots");
const backBtn = $<HTMLButtonElement>("#back");
const nextBtn = $<HTMLButtonElement>("#next");
const caption = $("#player-caption");
const whereEl = $("#where");
const partCountEl = $("#part-count");
const DEFAULT_CAPTION = "Drag the cube to look around.";

const moveButtons = (items: typeof NOTATION) =>
  items
    .map(
      (n) =>
        `<button class="tile" data-move="${esc(n.move)}" aria-label="${esc(n.move)}: ${esc(moveWords(n.move) || n.text)}">${esc(n.move)}</button>`,
    )
    .join("");

/** One tile per move, with a small gap between groups. */
function moveTiles(moves: string, chunks?: number[]): string {
  const list = moves.split(/\s+/);
  const breaks = new Set<number>();
  let at = 0;
  for (const c of chunks ?? []) breaks.add((at += c));
  return list
    .map(
      (m, i) =>
        `<button class="mv${breaks.has(i) ? " gap" : ""}" data-i="${i}" aria-label="Show ${esc(m)}">${esc(m)}</button>`,
    )
    .join("");
}

/** Top-down picture of the cube: the top face plus the first row of each side. */
function diagramButton(d: Diagram, i: number, pressed: boolean): string {
  return `<button class="pick-pic" data-d="${i}" aria-pressed="${pressed}" aria-label="Show ${esc(d.title)} on the cube"><span class="pic" data-pic></span><span class="cap">${esc(d.title)}</span></button>`;
}

function algButton(a: BeginnerAlg, i: number, pressed: boolean): string {
  return `<button class="pick-alg" data-a="${i}" aria-pressed="${pressed}"><span>${esc(a.name)}</span>${a.note ? `<small>${esc(a.note)}</small>` : ""}</button>`;
}

const MOVE_PROMPT = "Press Next move, or tap a tile, to see it on the cube.";

function movesBlock(a: BeginnerAlg): string {
  return `<div class="moves-block">
    ${a.note ? `<p class="sub small">${esc(a.note)}</p>` : ""}
    <div class="tiles" aria-label="${esc(a.moves)}">${moveTiles(a.moves, a.chunks)}</div>
    <p class="words" id="move-words">${MOVE_PROMPT}</p>
    <p class="legend">${esc(legend(a.moves))}</p>
    <div class="actions-row">
      <button class="btn big accent" id="next-move">Next move</button>
      <button class="btn big" id="play-all">Play all</button>
      <button class="btn big" id="slow" aria-pressed="false">Slow: off</button>
    </div>
  </div>`;
}

let si = 0;
let pi = 0;
let player: TwistyPlayer | null = null;
let picked = -1;

const STEP_KEY = "cubelab-learn-step";
const SLOW_KEY = "cubelab-learn-slow";
let slow = false;
try {
  slow = localStorage.getItem(SLOW_KEY) === "1";
} catch {
  /* storage can be blocked */
}
function applySlow() {
  const btn = document.querySelector<HTMLButtonElement>("#slow");
  if (btn) {
    btn.setAttribute("aria-pressed", String(slow));
    btn.textContent = slow ? "Slow: on" : "Slow: off";
  }
  if (player) player.tempoScale = slow ? 0.5 : 1;
}

/** The algorithm that is on screen, with the cube state it starts from. */
interface Scene {
  base: string;
  moves: string[];
  /** Number of moves already played in step mode. */
  k: number;
}
let scene: Scene | null = null;
let mode: "idle" | "step" | "all" = "idle";

let tiles: HTMLElement[] = [];
function paintTiles(now: number, next: number) {
  tiles.forEach((t, n) => {
    t.classList.toggle("now", n === now);
    t.classList.toggle("next", n === next);
    t.classList.toggle("past", now >= 0 && n < now);
  });
}

const ready = mountWhenVisible($("#player-host"), { alg: "", anchor: "start", controls: false }, (p) => {
  player = p;
  applySlow();
  p.experimentalModel.currentLeavesSimplified.addFreshListener(({ patternIndex }) => {
    if (mode === "all") paintTiles(patternIndex, -1);
  });
});

/** Locks the camera at its default angle, or lets the user drag it. */
function setLocked(locked: boolean) {
  void ready.then((p) => {
    p.experimentalDragInput = locked ? "none" : "auto";
    if (locked) {
      p.cameraLatitude = 35;
      p.cameraLongitude = 25;
    }
  });
}

/** Puts the cube in the state `setup` produces from solved, with `alg` ready to play. */
function setCube(setup: string, alg: string, play: boolean, focus?: string) {
  void ready.then((p) => {
    p.experimentalStickeringMaskOrbits = focus ?? FULL;
    p.alg = alg;
    p.experimentalSetupAlg = setup;
    p.experimentalSetupAnchor = "start";
    p.jumpToStart();
    if (play) p.play();
  });
}

const algModule = () => import("cubing/alg");

/** Loads an algorithm on the cube, shown from the case it solves. */
async function loadAlg(a: BeginnerAlg, setup: string | undefined, label: string) {
  const { Alg } = await algModule();
  const inverse = new Alg(a.moves).invert().toString();
  const base = setup ?? `z2 ${inverse}`;
  scene = { base, moves: a.moves.split(/\s+/), k: 0 };
  mode = "idle";
  caption.textContent = label;
  tiles = [...stepEl.querySelectorAll<HTMLElement>(".tiles .mv")];
  setWords(MOVE_PROMPT);
  paintTiles(-1, 0);
  setCube(base, a.moves, false);
  setNextMoveLabel();
}

function setWords(text: string) {
  const el = document.querySelector("#move-words");
  if (el) el.textContent = text;
}

function setNextMoveLabel() {
  const btn = document.querySelector<HTMLButtonElement>("#next-move");
  if (!btn || !scene) return;
  btn.textContent = scene.k >= scene.moves.length ? "Again" : "Next move";
}

function nextMove() {
  if (!scene) return;
  if (scene.k >= scene.moves.length) {
    scene.k = 0;
    mode = "idle";
    paintTiles(-1, 0);
    setWords(MOVE_PROMPT);
    setCube(scene.base, scene.moves.join(" "), false);
    setNextMoveLabel();
    return;
  }
  mode = "step";
  const done = scene.moves.slice(0, scene.k).join(" ");
  setCube(`${scene.base} ${done}`.trim(), scene.moves[scene.k], true);
  paintTiles(scene.k, scene.k + 1 < scene.moves.length ? scene.k + 1 : -1);
  const move = scene.moves[scene.k];
  setWords(`${move}: ${moveWords(move)}`);
  scene.k += 1;
  setNextMoveLabel();
}

function playAt(i: number) {
  if (!scene) return;
  scene.k = i;
  nextMove();
}

function playAll() {
  if (!scene) return;
  scene.k = 0;
  mode = "all";
  setWords("Watch the cube. The tile that is lit is the move being turned.");
  paintTiles(-1, -1);
  setCube(scene.base, scene.moves.join(" "), true);
  setNextMoveLabel();
}

let pending = 0;
/** Moves already tapped on the notation part, so each tap builds on the last. */
let applied: string[] = [];
/** Draws each picture from the real cube state, so it always matches the 3D cube. */
async function drawDiagrams(s: Screen) {
  const token = ++pending;
  const els = [...stepEl.querySelectorAll<HTMLElement>(".pick-pic")];
  if (!els.length) return;
  const [{ Alg }, { cube3x3x3 }] = await Promise.all([algModule(), import("cubing/puzzles")]);
  const kp = await cube3x3x3.kpuzzle();
  if (token !== pending) return;
  els.forEach((el) => {
    const d = s.diagrams[Number(el.dataset.d)];
    const v: TopView = topView(kp.defaultPattern().applyAlg(new Alg(d.setup)));
    el.querySelector<HTMLElement>("[data-pic]")!.innerHTML = topSVG(v, { grey: d.grey, rings: d.ring });
  });
}

function showDiagram(s: Screen, i: number) {
  const d = s.diagrams[i];
  if (!d) return;
  scene = null;
  mode = "idle";
  caption.textContent = d.hold ? "Hold your cube like this" : d.title;
  setLocked(!!d.hold);
  setCube(d.setup, "", false, d.focus);
}

function partHTML(s: Screen, part: ScreenPart): string {
  const hint = part.hint ? `<p class="sub">${esc(part.hint)}</p>` : "";
  let body = "";
  if (part.choose === "diagrams") {
    body = `<div class="picks">${s.diagrams
      .map((d, n) => (d.hold ? "" : diagramButton(d, n, n === 0)))
      .join("")}</div>`;
  } else if (part.pick) {
    body = `<div class="picks col">${s.diagrams
      .slice(part.pick.from, part.pick.to)
      .map(
        (d, n) =>
          `<button class="pick-alg" data-d="${part.pick!.from + n}" aria-pressed="${n === 0}"><span>${esc(d.title)}</span></button>`,
      )
      .join("")}</div>`;
  } else if (part.choose === "algs") {
    body = `<div class="picks col">${s.algs.map((a, n) => algButton(a, n, false)).join("")}</div><div id="picked"></div>`;
  } else if (part.alg !== undefined) {
    body = movesBlock(s.algs[part.alg]);
  } else if (part.kind === "notation") {
    body = `<div class="tiles letters">${moveButtons(NOTATION.filter((n) => !n.later))}</div>
      <p class="sub small" id="notation-text">An apostrophe means counter-clockwise. A 2 means a half turn.</p>
      <button class="btn small" id="reset-cube">Reset cube</button>
      <details class="help"><summary>More moves, for later</summary><div class="tiles letters">${moveButtons(NOTATION.filter((n) => n.later))}</div></details>`;
  } else if (part.kind === "end") {
    body = `<div class="actions-row"><a class="btn big accent" href="algs.html?set=twolook-oll">Learn 2-look OLL</a><a class="btn big" href="timer.html">Open the timer</a></div>`;
  }
  const check = part.check ? `<p class="check"><strong>Check your cube.</strong> ${esc(part.check)}</p>` : "";
  const help = s.help?.length
    ? `<details class="help"><summary>Stuck?</summary>${s.help.map((b) => `<p>${esc(b)}</p>`).join("")}<button class="btn" data-restart>Start this step again</button></details>`
    : "";
  return `<h2 class="say">${esc(part.text)}</h2>${hint}${body}${check}${help}`;
}

function render() {
  const s = screens[si];
  const part = s.parts[pi];
  scene = null;
  mode = "idle";
  picked = -1;
  applied = [];
  setLocked(false);
  stepEl.innerHTML = partHTML(s, part);
  whereEl.textContent = s.label;
  partCountEl.textContent = `Part ${pi + 1} of ${s.parts.length}`;
  dotsEl.innerHTML = screens
    .map(
      (sc, i) =>
        `<button data-i="${i}" class="${i < si ? "done" : ""}" ${i === si ? 'aria-current="step"' : ""} aria-label="${esc(sc.title)}"></button>`,
    )
    .join("");
  backBtn.disabled = si === 0 && pi === 0;
  const last = si === screens.length - 1 && pi === s.parts.length - 1;
  nextBtn.hidden = last;
  nextBtn.textContent = pi === s.parts.length - 1 ? "Next step" : "Next";
  caption.textContent = DEFAULT_CAPTION;

  if (part.choose === "diagrams") {
    void drawDiagrams(s);
    showDiagram(s, 0);
  } else if (part.alg !== undefined) {
    const a = s.algs[part.alg];
    const setup = part.diagram !== undefined ? s.diagrams[part.diagram]?.setup : undefined;
    void loadAlg(a, setup, a.name);
    applySlow();
  } else if (part.pick) {
    showDiagram(s, part.pick.from);
  } else if (part.diagram !== undefined) {
    showDiagram(s, part.diagram);
  } else if (part.kind === "notation" || part.kind === "end") {
    setCube("z2", "", false);
  }
  const key = `${si}.${pi}`;
  history.replaceState(null, "", `#${key}`);
  try {
    localStorage.setItem(STEP_KEY, key);
  } catch {
    /* storage can be blocked */
  }
}

function go(nextS: number, nextP: number) {
  si = nextS;
  pi = nextP;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function forward() {
  if (pi < screens[si].parts.length - 1) go(si, pi + 1);
  else if (si < screens.length - 1) go(si + 1, 0);
}
function back() {
  if (pi > 0) go(si, pi - 1);
  else if (si > 0) go(si - 1, screens[si - 1].parts.length - 1);
}

backBtn.addEventListener("click", back);
nextBtn.addEventListener("click", forward);
dotsEl.addEventListener("click", (e) => {
  const i = (e.target as HTMLElement).closest<HTMLElement>("[data-i]")?.dataset.i;
  if (i !== undefined) go(Number(i), 0);
});
window.addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === "ArrowRight") forward();
  if (e.key === "ArrowLeft") back();
});

stepEl.addEventListener("click", (e) => {
  const target = e.target as HTMLElement;
  const s = screens[si];
  const pic = target.closest<HTMLElement>("[data-d]");
  if (pic) {
    const i = Number(pic.dataset.d);
    stepEl
      .querySelectorAll<HTMLElement>("[data-d]")
      .forEach((el) => el.setAttribute("aria-pressed", String(Number(el.dataset.d) === i)));
    return showDiagram(s, i);
  }
  const alg = target.closest<HTMLElement>("[data-a]");
  if (alg) {
    picked = Number(alg.dataset.a);
    stepEl
      .querySelectorAll<HTMLElement>(".pick-alg")
      .forEach((el, n) => el.setAttribute("aria-pressed", String(n === picked)));
    const a = s.algs[picked];
    $("#picked").innerHTML = movesBlock(a);
    void loadAlg(a, undefined, a.name);
    applySlow();
    return;
  }
  const move = target.closest<HTMLElement>("[data-move]");
  if (move?.dataset.move) {
    const n = NOTATION.find((x) => x.move === move.dataset.move)!;
    $("#notation-text").textContent = `${n.move}: ${moveWords(n.move) || n.text}`;
    caption.textContent = `Move ${n.move}`;
    scene = null;
    mode = "idle";
    setCube(["z2", ...applied].join(" "), n.move, true);
    applied.push(n.move);
    return;
  }
  if (target.closest("#reset-cube")) {
    applied = [];
    caption.textContent = DEFAULT_CAPTION;
    $("#notation-text").textContent = "An apostrophe means counter-clockwise. A 2 means a half turn.";
    return setCube("z2", "", false);
  }
  if (target.closest("[data-restart]")) return go(si, 0);
  const tile = target.closest<HTMLElement>(".tiles .mv");
  if (tile?.dataset.i !== undefined) return playAt(Number(tile.dataset.i));
  if (target.closest("#next-move")) return nextMove();
  if (target.closest("#play-all")) return playAll();
  if (target.closest("#slow")) {
    slow = !slow;
    try {
      localStorage.setItem(SLOW_KEY, slow ? "1" : "0");
    } catch {
      /* storage can be blocked */
    }
    applySlow();
  }
});

/** Reads "#screen.part" (or an old "#screen") and falls back to the last place saved. */
function fromHash(): [number, number] {
  let raw = location.hash.slice(1);
  if (raw === "") {
    try {
      raw = localStorage.getItem(STEP_KEY) ?? "";
    } catch {
      /* storage can be blocked */
    }
  }
  const [a, b = "0"] = raw.split(".");
  const s = Number(a);
  const p = Number(b);
  if (raw === "" || !Number.isInteger(s) || s < 0 || s >= screens.length) return [0, 0];
  return [s, Number.isInteger(p) && p >= 0 && p < screens[s].parts.length ? p : 0];
}
window.addEventListener("hashchange", () => {
  const [s, p] = fromHash();
  if (s !== si || p !== pi) {
    si = s;
    pi = p;
    render();
  }
});
[si, pi] = fromHash();
render();
