import { initChrome, $, esc } from "./main";
import { topSVG } from "./cube/svg";
import { mountWhenVisible } from "./cube/player";
import { NOTATION, STEPS } from "./data/beginner";
import type { Diagram } from "./data/beginner";
import { topView } from "./cube/state";
import type { TopView } from "./cube/state";
import type { TwistyPlayer } from "cubing/twisty";

initChrome("learn");

interface Screen {
  title: string;
  label: string;
  html: string;
  /** Algorithm loaded on the cube when this screen opens. */
  alg?: string;
  diagrams?: Diagram[];
}

const basicsDiagrams: Diagram[] = [
  { title: "A centre", setup: "z2", ring: ["t4"] },
  { title: "An edge", setup: "z2", ring: ["t7", "f1"] },
  { title: "A corner", setup: "z2", ring: ["t8", "f2", "r2"] },
];

const basics: Screen = {
  title: "Cube basics",
  label: "Start",
  diagrams: basicsDiagrams,
  html: `<h2>Cube basics</h2>
    <p>Tap a picture to see the piece on the 3D cube.</p>
    <div class="diagrams">${basicsDiagrams.map((d, n) => diagram(d, n)).join("")}</div>
    <ul class="how basics">
      <li>Centres never move. The centre colour is the colour of that face.</li>
      <li>Edges have 2 colours. Corners have 3. You solve pieces, not single stickers.</li>
      <li>Opposite colours: white and yellow, red and orange, blue and green.</li>
      <li>Hold the cube with one face toward you. That face is the front.</li>
    </ul>`,
};

const moveButtons = (items: typeof NOTATION) =>
  items
    .map(
      (n) => `<button data-move="${esc(n.move)}" aria-label="${esc(n.move)}: ${esc(n.text)}">${esc(n.move)}</button>`,
    )
    .join("");

const intro: Screen = {
  title: "Notation",
  label: "Moves",
  html: `<h2>Notation</h2>
    <p>Each letter is a face. Tap one to see it turn. Turn the face, not the whole cube, unless the step tells you to.</p>
    <div class="chips">${moveButtons(NOTATION.filter((n) => !n.later))}</div>
    <p class="small muted" id="notation-text" style="margin:0">Tap a move to see what it does.</p>
    <p class="small muted" style="margin:16px 0 0">Not needed for this guide, but you will see them later:</p>
    <div class="chips later">${moveButtons(NOTATION.filter((n) => n.later))}</div>`,
};

/** One token per move, with a small gap between groups. */
function moveTokens(moves: string, chunks?: number[]): string {
  const list = moves.split(/\s+/);
  const breaks = new Set<number>();
  let at = 0;
  for (const c of chunks ?? []) breaks.add((at += c));
  return list.map((m, i) => `<span class="mv${breaks.has(i) ? " gap" : ""}">${esc(m)}</span>`).join("");
}

/** Top-down picture of the cube: the top face plus the first row of each side. */
function diagram(d: Diagram, i: number): string {
  return `<button class="diagram" data-setup="${esc(d.setup)}" data-d="${i}" aria-label="Show ${esc(d.title)} on the cube"><span class="pic" data-pic></span><span class="cap">${esc(d.title)}</span></button>`;
}

/** Fills the top-down picture from the real cube state, so it always matches the 3D cube. */
function drawDiagram(host: HTMLElement, v: TopView, d: Diagram) {
  host.innerHTML = topSVG(v, { grey: d.grey, rings: d.ring });
}

const steps: Screen[] = STEPS.map((s, i) => ({
  title: s.title,
  label: `Step ${i + 1} of ${STEPS.length} · ${s.title}`,
  alg: s.algs[0]?.moves,
  diagrams: s.diagrams,
  html: `<h2><span class="num">${i + 1}</span>${esc(s.title)}</h2>
    <p>${esc(s.goal)}</p>
    <div class="diagrams">${s.diagrams.map((d, n) => diagram(d, n)).join("")}</div>
    <dl class="guide">
      <dt>Look for</dt><dd>${esc(s.look)}</dd>
      <dt>Hold</dt><dd>${esc(s.hold)}</dd>
      <dt>Done when</dt><dd>${esc(s.done)}</dd>
    </dl>
    ${s.how ? `<p class="eyebrow" style="margin: 20px 0 8px">How to do it</p><ol class="how">${s.how.map((h) => `<li>${esc(h)}</li>`).join("")}</ol>` : ""}
    ${
      s.algs.length
        ? `<p class="eyebrow" style="margin: 20px 0 0">${s.how ? "Which row to use" : "Moves"}</p>` +
          s.algs
            .map(
              (a) => `<div class="alg-row">
          <span class="label">${esc(a.name)}${a.note ? `<span class="note">${esc(a.note)}</span>` : ""}</span>
          <span class="moves" aria-label="${esc(a.moves)}">${moveTokens(a.moves, a.chunks)}</span>
          <button class="btn small" data-alg="${esc(a.moves)}" data-name="${esc(a.name)}"${a.fromSolved ? " data-solved" : ""} aria-label="Show ${esc(a.name)} on the cube">Show on cube</button>
        </div>`,
            )
            .join("")
        : ""
    }
    ${s.tip ? `<p class="callout">${esc(s.tip)}</p>` : ""}
    <details class="help"><summary>Stuck? Read this</summary>${s.body.map((b) => `<p class="muted">${esc(b)}</p>`).join("")}</details>`,
}));

const done: Screen = {
  title: "Done",
  label: "Done",
  html: `<h2>You solved it</h2>
    <p class="muted">Ready to go faster? Learn 2-look OLL next, and start timing your solves.</p>
    <div class="actions" style="margin-top:16px"><a class="btn primary" href="algs.html?set=twolook-oll">Learn 2-look OLL</a><a class="btn" href="timer.html">Open the timer</a></div>`,
};

const screens = [basics, intro, ...steps, done];
const stepEl = $("#step");
const dotsEl = $("#dots");
const backBtn = $<HTMLButtonElement>("#back");
const nextBtn = $<HTMLButtonElement>("#next");
const caption = $("#player-caption");

let index = 0;
let player: TwistyPlayer | null = null;
let lastAlg = "";
let lastAnchor: "start" | "end" = "end";
let lastSetup = "";

const SLOW_KEY = "cubelab-learn-slow";
const slowBtn = $<HTMLButtonElement>("#slow");
let slow = false;
try {
  slow = localStorage.getItem(SLOW_KEY) === "1";
} catch {
  /* storage can be blocked */
}
function applySlow() {
  slowBtn.setAttribute("aria-pressed", String(slow));
  slowBtn.textContent = slow ? "Slow: on" : "Slow: off";
  if (player) player.tempoScale = slow ? 0.5 : 1;
}

/** Move tokens of the row that is playing, so the current move can be highlighted. */
let tokens: HTMLElement[] = [];
function highlight(i: number) {
  tokens.forEach((t, n) => t.classList.toggle("now", n === i));
}

const ready = mountWhenVisible($("#player-host"), { alg: "R U R' U'", anchor: "end", controls: true }, (p) => {
  player = p;
  applySlow();
  p.experimentalModel.currentLeavesSimplified.addFreshListener(({ patternIndex }) => highlight(patternIndex));
});

function load(alg: string, anchor: "start" | "end", label: string, play: boolean, setup = "") {
  tokens = [];
  stepEl.querySelectorAll(".mv.now").forEach((t) => t.classList.remove("now"));
  lastAlg = alg;
  lastAnchor = anchor;
  lastSetup = setup;
  caption.textContent = label;
  void ready.then((p) => {
    p.alg = alg;
    p.experimentalSetupAlg = setup;
    p.experimentalSetupAnchor = anchor;
    p.jumpToStart();
    if (play) p.play();
  });
}

let pending = 0;
/** Draws each picture from the real cube state and shows the first one on the 3D cube. */
async function drawDiagrams(s: Screen) {
  const token = ++pending;
  const ds = s.diagrams ?? [];
  if (!ds.length) return;
  const [{ Alg }, { cube3x3x3 }] = await Promise.all([import("cubing/alg"), import("cubing/puzzles")]);
  const kp = await cube3x3x3.kpuzzle();
  if (token !== pending) return;
  stepEl.querySelectorAll<HTMLElement>(".diagram").forEach((el, i) => {
    const d = ds[i];
    drawDiagram(
      el.querySelector<HTMLElement>("[data-pic]")!,
      topView(kp.defaultPattern().applyAlg(new Alg(d.setup))),
      d,
    );
  });
}

function showDiagram(i: number) {
  const s = screens[index];
  const d = s.diagrams?.[i];
  if (!d) return;
  stepEl.querySelectorAll<HTMLElement>(".diagram").forEach((el, n) => el.setAttribute("aria-pressed", String(n === i)));
  load(s.alg ?? "", "start", d.title, false, d.setup);
}

function render() {
  const s = screens[index];
  stepEl.innerHTML = `<p class="eyebrow" style="margin-bottom:8px">${esc(s.label)}</p>${s.html}`;
  dotsEl.innerHTML = screens
    .map(
      (sc, i) =>
        `<button data-i="${i}" class="${i < index ? "done" : ""}" ${i === index ? 'aria-current="step"' : ""} aria-label="${esc(sc.title)}"></button>`,
    )
    .join("");
  backBtn.disabled = index === 0;
  nextBtn.hidden = index === screens.length - 1;
  nextBtn.textContent = "Next";
  if (s.diagrams?.length) {
    void drawDiagrams(s);
    showDiagram(0);
  } else if (s.alg) load(s.alg, "end", `${s.title}: ${s.alg}`, false);
  history.replaceState(null, "", `#${index}`);
  try {
    localStorage.setItem(STEP_KEY, String(index));
  } catch {
    /* storage can be blocked */
  }
}

function go(i: number) {
  index = Math.min(Math.max(i, 0), screens.length - 1);
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

backBtn.addEventListener("click", () => go(index - 1));
nextBtn.addEventListener("click", () => go(index + 1));
dotsEl.addEventListener("click", (e) => {
  const i = (e.target as HTMLElement).closest<HTMLElement>("[data-i]")?.dataset.i;
  if (i !== undefined) go(Number(i));
});
window.addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === "ArrowRight") go(index + 1);
  if (e.key === "ArrowLeft") go(index - 1);
});
stepEl.addEventListener("click", async (e) => {
  const pic = (e.target as HTMLElement).closest<HTMLElement>("[data-d]");
  if (pic) return showDiagram(Number(pic.dataset.d));
  const t = (e.target as HTMLElement).closest<HTMLElement>("[data-alg],[data-move]");
  if (!t) return;
  if (t.dataset.alg) {
    if (t.dataset.solved !== undefined) {
      // Yellow on top, with the cube scrambled so these moves are the solution.
      const { Alg } = await import("cubing/alg");
      const setup = `z2 ${new Alg(t.dataset.alg).invert().toString()}`;
      load(t.dataset.alg, "start", `${t.dataset.name}: ${t.dataset.alg}`, true, setup);
      tokens = [...(t.closest(".alg-row")?.querySelectorAll<HTMLElement>(".mv") ?? [])];
      return;
    }
    const keep = screens[index].diagrams?.length ? lastSetup : "";
    load(t.dataset.alg, keep ? "start" : "end", `${t.dataset.name}: ${t.dataset.alg}`, true, keep);
    tokens = [...(t.closest(".alg-row")?.querySelectorAll<HTMLElement>(".mv") ?? [])];
  }
  if (t.dataset.move) {
    const n = NOTATION.find((x) => x.move === t.dataset.move)!;
    $("#notation-text").textContent = `${n.move}: ${n.text}`;
    load(n.move, "start", `Move ${n.move}`, true);
  }
});
slowBtn.addEventListener("click", () => {
  slow = !slow;
  try {
    localStorage.setItem(SLOW_KEY, slow ? "1" : "0");
  } catch {
    /* storage can be blocked */
  }
  applySlow();
});
applySlow();
$("#replay").addEventListener("click", () => {
  if (!player || !lastAlg) return;
  player.experimentalSetupAlg = lastSetup;
  player.experimentalSetupAnchor = lastAnchor;
  player.jumpToStart();
  player.play();
});

const STEP_KEY = "cubelab-learn-step";
function indexFromHash(): number {
  let raw = location.hash.slice(1);
  if (raw === "") {
    try {
      raw = localStorage.getItem(STEP_KEY) ?? "";
    } catch {
      /* storage can be blocked */
    }
  }
  const n = raw === "" ? 0 : Number(raw);
  return Number.isInteger(n) && n >= 0 && n < screens.length ? n : 0;
}
window.addEventListener("hashchange", () => {
  if (indexFromHash() !== index) {
    index = indexFromHash();
    render();
  }
});
index = indexFromHash();
render();
