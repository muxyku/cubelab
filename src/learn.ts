import { initChrome, $, esc } from "./main";
import { mountWhenVisible, setPlayerAlg } from "./cube/player";
import { NOTATION, STEPS } from "./data/beginner";
import type { TwistyPlayer } from "cubing/twisty";

initChrome("learn");

interface Screen {
  title: string;
  label: string;
  html: string;
  /** Algorithm loaded on the cube when this screen opens. */
  alg?: string;
}

const intro: Screen = {
  title: "Notation",
  label: "Start",
  html: `<h2>Notation</h2>
    <p>Each letter is a face. Tap one to see it turn.</p>
    <div class="chips">${NOTATION.map((n) => `<button data-move="${esc(n.move)}" aria-label="${esc(n.move)}: ${esc(n.text)}">${esc(n.move)}</button>`).join("")}</div>
    <p class="small muted" id="notation-text" style="margin:0">Tap a move to see what it does.</p>`,
};

const steps: Screen[] = STEPS.map((s, i) => ({
  title: s.title,
  label: `Step ${i + 1} of ${STEPS.length}`,
  alg: s.algs[0]?.moves,
  html: `<h2><span class="num">${i + 1}</span>${esc(s.title)}</h2>
    <p>${esc(s.goal)}</p>
    ${s.algs
      .map(
        (a) => `<div class="alg-row">
          <span class="label">${esc(a.name)}</span>
          <span class="moves">${esc(a.moves)}</span>
          <button class="btn small" data-alg="${esc(a.moves)}" data-name="${esc(a.name)}">Show on cube</button>
          ${a.note ? `<span class="small muted">${esc(a.note)}</span>` : ""}
        </div>`,
      )
      .join("")}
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

const ready = mountWhenVisible($("#player-host"), { alg: "R U R' U'", anchor: "end", controls: true }, (p) => {
  player = p;
});

function load(alg: string, anchor: "start" | "end", label: string, play: boolean) {
  lastAlg = alg;
  lastAnchor = anchor;
  caption.textContent = label;
  void ready.then((p) => {
    setPlayerAlg(p, alg);
    p.experimentalSetupAnchor = anchor;
    p.jumpToStart();
    if (play) p.play();
  });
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
  if (s.alg) load(s.alg, "end", `${s.title}: ${s.alg}`, false);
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
  const t = (e.target as HTMLElement).closest<HTMLElement>("[data-alg],[data-move]");
  if (!t) return;
  if (t.dataset.alg) load(t.dataset.alg, "end", `${t.dataset.name}: ${t.dataset.alg}`, true);
  if (t.dataset.move) {
    const n = NOTATION.find((x) => x.move === t.dataset.move)!;
    $("#notation-text").textContent = `${n.move}: ${n.text}`;
    load(n.move, "start", `Move ${n.move}`, true);
  }
});
$("#replay").addEventListener("click", () => {
  if (!player || !lastAlg) return;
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
