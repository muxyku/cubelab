import { initChrome, $, esc } from "./main";
import { mountWhenVisible, setPlayerAlg } from "./cube/player";
import { NOTATION, STEPS } from "./data/beginner";
import type { TwistyPlayer } from "cubing/twisty";

initChrome("learn");

const stepsEl = $("#steps");
const caption = $("#player-caption");

const notationCard = `
<section class="card step" id="notation">
  <h2>Before you start: notation</h2>
  <p>Algorithms are written as letters. Each letter is a face; click one to see it turn on the cube.</p>
  <div class="notation">${NOTATION.map((n) => `<button class="chip" data-move="${esc(n.move)}" title="${esc(n.text)}">${esc(n.move)}</button>`).join("")}</div>
  <p class="small muted" id="notation-text">Tap a move to see what it does.</p>
</section>`;

stepsEl.innerHTML =
  notationCard +
  STEPS.map(
    (s, i) => `
<section class="card step" id="${s.id}">
  <h2><span class="num">${i + 1}</span>${esc(s.title)}</h2>
  <p><b>Goal:</b> ${esc(s.goal)}</p>
  ${s.body.map((b) => `<p>${esc(b)}</p>`).join("")}
  ${s.algs
    .map(
      (a) => `<div class="alg-row">
        <span class="label">${esc(a.name)}</span>
        <span class="moves">${esc(a.moves)}</span>
        <button class="btn small" data-alg="${esc(a.moves)}" data-name="${esc(a.name)}">▶ Show on cube</button>
        ${a.note ? `<span class="small muted">${esc(a.note)}</span>` : ""}
      </div>`,
    )
    .join("")}
  ${s.tip ? `<p class="tip" style="margin-top:12px">💡 ${esc(s.tip)}</p>` : ""}
</section>`,
  ).join("") +
  `<section class="card step"><h2>You solved it! What next?</h2>
   <p>Once you can solve the cube in a couple of minutes, move on to the faster CFOP method.</p>
   <div class="actions"><a class="btn primary" href="algs.html?set=twolook-oll">Learn 2-look OLL</a><a class="btn" href="timer.html">Start timing solves</a></div></section>`;

let player: TwistyPlayer | null = null;
let lastAlg = "";
let lastAnchor: "start" | "end" = "end";
const ready = mountWhenVisible($("#player-host"), { alg: "R U R' U'", anchor: "end", controls: true }, (p) => {
  player = p;
});

function show(alg: string, anchor: "start" | "end", label: string) {
  lastAlg = alg;
  lastAnchor = anchor;
  caption.textContent = label;
  void ready.then((p) => {
    setPlayerAlg(p, alg);
    p.experimentalSetupAnchor = anchor;
    p.jumpToStart();
    p.play();
  });
}

stepsEl.addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>("[data-alg],[data-move]");
  if (!t) return;
  if (t.dataset.alg) show(t.dataset.alg, "end", `${t.dataset.name}: ${t.dataset.alg}`);
  if (t.dataset.move) {
    const n = NOTATION.find((x) => x.move === t.dataset.move)!;
    $("#notation-text").textContent = `${n.move}: ${n.text}`;
    show(n.move, "start", `Move: ${n.move}`);
  }
});

$("#replay").addEventListener("click", () => {
  if (!player || !lastAlg) return;
  player.experimentalSetupAnchor = lastAnchor;
  player.jumpToStart();
  player.play();
});
