import { initChrome, $, esc, FACE } from "./main";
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

const intro: Screen = {
  title: "Notation",
  label: "Start",
  html: `<h2>Notation</h2>
    <p>Each letter is a face. Tap one to see it turn.</p>
    <div class="chips">${NOTATION.map((n) => `<button data-move="${esc(n.move)}" aria-label="${esc(n.move)}: ${esc(n.text)}">${esc(n.move)}</button>`).join("")}</div>
    <p class="small muted" id="notation-text" style="margin:0">Tap a move to see what it does.</p>`,
};

const COLOUR: Record<string, string> = { W: FACE[0], Y: FACE[1], R: FACE[2], O: FACE[3], G: FACE[4], B: FACE[5] };

/** Top-down picture of the cube: the top face plus the first row of each side. */
function diagram(d: Diagram, i: number): string {
  return `<button class="diagram" data-setup="${esc(d.setup)}" data-d="${i}" aria-label="Show ${esc(d.title)} on the cube"><span class="pic" data-pic></span><span class="cap">${esc(d.title)}</span></button>`;
}

/** Fills the top-down picture from the real cube state, so it always matches the 3D cube. */
function drawDiagram(host: HTMLElement, v: TopView, d: Diagram) {
  const rings = new Set(d.ring ?? []);
  const cell = (ch: string, key: string, x: number, y: number, w: number, h: number, corner: boolean) => {
    const c = d.grey && corner ? "#c7c7cc" : (COLOUR[ch] ?? "#c7c7cc");
    const ring = rings.has(key);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c}" stroke="${ring ? "var(--accent-fill)" : "rgba(0,0,0,.4)"}" stroke-width="${ring ? 3 : 1}"/>`;
  };
  const step = 22;
  let out = "";
  for (let i = 0; i < 9; i++) {
    out += cell(v.top[i], "t" + i, 14 + (i % 3) * step, 14 + Math.floor(i / 3) * step, 20, 20, i % 2 === 0 && i !== 4);
  }
  for (let i = 0; i < 3; i++) {
    const corner = i !== 1;
    out += cell(v.b[i], "b" + i, 14 + i * step, 1, 20, 9, corner);
    out += cell(v.f[i], "f" + i, 14 + i * step, 84, 20, 9, corner);
    out += cell(v.l[i], "l" + i, 1, 14 + i * step, 9, 20, corner);
    out += cell(v.r[i], "r" + i, 88, 14 + i * step, 9, 20, corner);
  }
  host.innerHTML = `<svg viewBox="0 0 98 98" aria-hidden="true">${out}</svg>`;
}

const steps: Screen[] = STEPS.map((s, i) => ({
  title: s.title,
  label: `Step ${i + 1} of ${STEPS.length}`,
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
    ${
      s.algs.length
        ? `<p class="eyebrow" style="margin: 20px 0 0">Moves</p>` +
          s.algs
            .map(
              (a) => `<div class="alg-row">
          <span class="label">${esc(a.name)}</span>
          <span class="moves">${esc(a.moves)}</span>
          <button class="btn small" data-alg="${esc(a.moves)}" data-name="${esc(a.name)}">Show on cube</button>
          ${a.note ? `<span class="small muted">${esc(a.note)}</span>` : ""}
        </div>`,
            )
            .join("")
        : ""
    }
    ${s.tip ? `<p class="callout">${esc(s.tip)}</p>` : ""}
    <details class="help"><summary>More help</summary>${s.body.map((b) => `<p class="muted">${esc(b)}</p>`).join("")}</details>`,
}));

const done: Screen = {
  title: "Done",
  label: "Done",
  html: `<h2>You solved it</h2>
    <p class="muted">Ready to go faster? Learn 2-look OLL next, and start timing your solves.</p>
    <div class="actions" style="margin-top:16px"><a class="btn primary" href="algs.html?set=twolook-oll">Learn 2-look OLL</a><a class="btn" href="timer.html">Open the timer</a></div>`,
};

const screens = [intro, ...steps, done];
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

const ready = mountWhenVisible($("#player-host"), { alg: "R U R' U'", anchor: "end", controls: true }, (p) => {
  player = p;
});

function load(alg: string, anchor: "start" | "end", label: string, play: boolean, setup = "") {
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
  nextBtn.textContent = index === 0 ? "Start" : "Next";
  if (s.diagrams?.length) {
    void drawDiagrams(s);
    showDiagram(0);
  } else if (s.alg) load(s.alg, "end", `${s.title}: ${s.alg}`, false);
  history.replaceState(null, "", `#${index}`);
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
stepEl.addEventListener("click", (e) => {
  const pic = (e.target as HTMLElement).closest<HTMLElement>("[data-d]");
  if (pic) return showDiagram(Number(pic.dataset.d));
  const t = (e.target as HTMLElement).closest<HTMLElement>("[data-alg],[data-move]");
  if (!t) return;
  if (t.dataset.alg) {
    const keep = screens[index].diagrams?.length ? lastSetup : "";
    load(t.dataset.alg, keep ? "start" : "end", `${t.dataset.name}: ${t.dataset.alg}`, true, keep);
  }
  if (t.dataset.move) {
    const n = NOTATION.find((x) => x.move === t.dataset.move)!;
    $("#notation-text").textContent = `${n.move}: ${n.text}`;
    load(n.move, "start", `Move ${n.move}`, true);
  }
});
$("#replay").addEventListener("click", () => {
  if (!player || !lastAlg) return;
  player.experimentalSetupAlg = lastSetup;
  player.experimentalSetupAnchor = lastAnchor;
  player.jumpToStart();
  player.play();
});

function indexFromHash(): number {
  const n = Number(location.hash.slice(1));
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
