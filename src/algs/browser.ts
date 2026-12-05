import { initChrome, $, esc } from "../main";
import { createPlayer, lazyThumb, placeholderHTML, setPlayerAlg } from "../cube/player";
import { SET_LIST, loadSet } from "../data/index";
import { shortLabel } from "../data/labels";
import type { AlgCase, AlgSet } from "../data/types";
import { SOLVERS, wcaProfile } from "../data/solvers";
import { formatTime, getRecords } from "../wca/api";
import type { TwistyPlayer } from "cubing/twisty";

initChrome("algs");

type Progress = "learning" | "learned";
const PKEY = "cubelab:progress";
const progress: Record<string, Progress> = (() => {
  try {
    return JSON.parse(localStorage.getItem(PKEY) ?? "{}");
  } catch {
    return {};
  }
})();
const saveProgress = () => {
  try {
    localStorage.setItem(PKEY, JSON.stringify(progress));
  } catch {
    /* storage unavailable */
  }
};

const STAGE_KEY: Record<string, string> = {
  oll: "OLL",
  pll: "PLL",
  f2l: "F2L",
  "twolook-oll": "OLL",
  "twolook-pll": "PLL",
};

const HINTS: Record<string, string> = {
  "twolook-oll": "Start here if you are over 30 seconds. Seven algorithms cover every last-layer orientation.",
  "twolook-pll": "Learn this after 2-look OLL. Six algorithms cover every permutation.",
  f2l: "Pair a corner with its edge and insert both. Learn these after the cross.",
  oll: "Orients the whole last layer in one algorithm. Learn 2-look OLL first.",
  pll: "Permutes the last layer in one algorithm. Learn 2-look PLL first.",
  coll: "Solves corners while keeping edges oriented. Needs full OLL and PLL first.",
  zbll: "Solves the whole last layer in one algorithm. Needs COLL first.",
};

let current: AlgSet | null = null;
let selected: AlgCase | null = null;
let player: TwistyPlayer | null = null;
let view3D = true;
let tempo = 1;
let group = "All";
let status = "all";
let query = "";

const setsEl = $("#sets");
const casesEl = $("#cases");
const detailEl = $("#detail");
const hintEl = $("#hint");
const groupSel = $<HTMLSelectElement>("#group");
const statusSel = $<HTMLSelectElement>("#status");
const searchEl = $<HTMLInputElement>("#q");

/* ---------- toolbar ---------- */
function renderSets() {
  setsEl.innerHTML = SET_LIST.map(
    (s) => `<button data-set="${s.id}" aria-pressed="${current?.id === s.id}">${esc(s.label)}</button>`,
  ).join("");
}
function renderGroups() {
  const groups = current ? ["All", ...new Set(current.cases.map((c) => c.group))] : ["All"];
  groupSel.innerHTML = groups
    .map(
      (g) =>
        `<option value="${esc(g)}" ${g === group ? "selected" : ""}>${g === "All" ? "All groups" : esc(g)}</option>`,
    )
    .join("");
  groupSel.hidden = groups.length < 3;
}

/* ---------- grid ---------- */
function visible(): AlgCase[] {
  if (!current) return [];
  const q = query.trim().toLowerCase();
  return current.cases.filter((c) => {
    if (group !== "All" && c.group !== group) return false;
    const p = progress[c.id];
    if (status === "new" && p) return false;
    if (status !== "all" && status !== "new" && p !== status) return false;
    return !q || c.name.toLowerCase().includes(q) || c.algs.some((a) => a.moves.toLowerCase().includes(q));
  });
}

function renderGrid() {
  if (!current) return;
  const cases = visible();
  hintEl.textContent = HINTS[current.id] ?? "";
  if (!cases.length) {
    casesEl.innerHTML = `<div class="empty">No cases match your filters.</div>`;
    return;
  }
  const byGroup = new Map<string, AlgCase[]>();
  for (const c of cases) byGroup.set(c.group, [...(byGroup.get(c.group) ?? []), c]);
  const showHeadings = byGroup.size > 1;
  casesEl.innerHTML = [...byGroup]
    .map(
      ([g, list]) => `<section class="group">
      ${showHeadings ? `<h3>${esc(g)}</h3>` : ""}
      <ul class="case-grid${current!.view === "iso" ? " large" : ""}">${list
        .map((c) => {
          const p = progress[c.id];
          const label = shortLabel(current!.id, c, current!.cases.indexOf(c));
          return `<li><button class="case" data-id="${c.id}" aria-pressed="${selected?.id === c.id}" aria-label="${esc(c.name)}${p ? `, ${p}` : ""}">
            ${p ? `<span class="state ${p}" aria-hidden="true"></span>` : ""}
            <span class="thumb" data-thumb="${c.id}"></span><span class="label">${esc(label)}</span></button></li>`;
        })
        .join("")}</ul></section>`,
    )
    .join("");
  for (const el of casesEl.querySelectorAll<HTMLElement>("[data-thumb]")) {
    const c = current.cases.find((x) => x.id === el.dataset.thumb)!;
    lazyThumb(el, c.algs[0].moves, current.view);
  }
}

/* ---------- detail ---------- */
const PREVIEW_MS = 2200;
let playTimer: ReturnType<typeof setTimeout> | undefined;
let playerPromise: Promise<TwistyPlayer> | null = null;
/** The player is mounted exactly once and never moved: re-attaching a twisty-player duplicates its controls. */
function ensurePlayer() {
  playerPromise ??= createPlayer({
    alg: "",
    anchor: "end",
    controls: true,
    visualization: view3D ? "3D" : "2D",
    tempo,
  }).then((p) => {
    player = p;
    const host = $("#big-player");
    host.replaceChildren(p);
    // Keep a loading cover over the cube until its first frame is ready, so the panel is never blank.
    const cover = document.createElement("div");
    cover.innerHTML = placeholderHTML("Loading cube");
    const overlay = cover.firstElementChild!;
    overlay.classList.add("overlay");
    host.append(overlay);
    const drawn = p.experimentalCurrentThreeJSPuzzleObject?.() ?? Promise.resolve();
    void Promise.race([drawn, new Promise((r) => setTimeout(r, 8000))])
      .catch(() => undefined)
      .then(() => overlay.remove());
    return p;
  });
  return playerPromise;
}

function buildShell() {
  detailEl.innerHTML = `
    <button class="btn small sheet-close" id="close">Done</button>
    <div class="card focus" id="detail-head"></div>
    <div class="player-box stage">
      <div class="stage-bar">
        <div class="seg" id="vt" role="group" aria-label="View">
          <button data-view="3D" aria-pressed="${view3D}">3D</button>
          <button data-view="2D" aria-pressed="${!view3D}">2D</button>
        </div>
        <div class="stage-actions">
          <button class="btn small" id="replay" title="Replay the algorithm">
            <svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7M3 4v5h5" /></svg>Replay
          </button>
          <button class="btn small" id="speed" title="Change speed">${tempo}x speed</button>
        </div>
      </div>
      <div class="player-host" id="big-player">${placeholderHTML("Loading cube")}</div>
    </div>
    <div id="detail-body"></div>`;
}

function renderDetail() {
  if (!detailEl.querySelector("#detail-body")) buildShell();
  const body = $("#detail-body");
  const shown = Boolean(selected && current);
  for (const el of detailEl.querySelectorAll<HTMLElement>(".sheet-close, .player-box, #detail-head"))
    el.hidden = !shown;
  if (!selected || !current) {
    detailEl.classList.remove("open");
    body.innerHTML = `<div class="empty">Select a case to see it on the cube.</div>`;
    return;
  }
  const c = selected;
  const st = progress[c.id];
  const users = SOLVERS.filter((s) => s.uses.includes(STAGE_KEY[current!.id]));
  detailEl.classList.add("open");
  $("#detail-head").innerHTML = `
    <div class="focus-top">
      <div class="focus-title"><h2>${esc(c.name)}</h2><span class="small muted">${esc(c.group)}</span></div>
      <div class="stepper" role="group" aria-label="Change case">
        <button class="btn small" id="prev" aria-label="Previous case" title="Previous (left arrow)">&larr;</button>
        <button class="btn small" id="next" aria-label="Next case" title="Next (right arrow)">&rarr;</button>
      </div>
    </div>
    <button class="alg-box" id="alg" title="Replay"><span class="moves">${esc(c.algs[0].moves)}</span></button>`;
  body.innerHTML = `
    <div class="card">
      <div class="alg-actions" style="margin-top: 0">
        <button class="btn small" id="copy">Copy</button>
      </div>
      <div class="seg" style="margin-top: 16px" role="group" aria-label="Progress">
        ${(["new", "learning", "learned"] as const)
          .map(
            (p) =>
              `<button data-mark="${p}" aria-pressed="${(st ?? "new") === p}">${p[0].toUpperCase() + p.slice(1)}</button>`,
          )
          .join("")}
      </div>
    </div>
    ${
      users.length
        ? `<div class="card"><span class="eyebrow">Used by</span><div class="users">
        ${users
          .map(
            (
              s,
            ) => `<div class="user-row" data-wca="${s.wcaId}"><a href="${wcaProfile(s.wcaId)}" rel="noopener">${esc(s.name)}</a>
            <span class="muted" data-rank>${esc(s.methods[0])}</span></div>`,
          )
          .join("")}</div></div>`
        : ""
    }`;
  void ensurePlayer().then((p) => {
    p.visualization = view3D ? "3D" : "2D";
    p.tempoScale = tempo;
    setPlayerAlg(p, c.algs[0].moves);
    // Hold the case still for a moment so it can be seen from this angle before the moves start.
    clearTimeout(playTimer);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) playTimer = setTimeout(() => p.play(), PREVIEW_MS);
  });
  for (const row of detailEl.querySelectorAll<HTMLElement>("[data-wca]")) {
    const s = SOLVERS.find((x) => x.wcaId === row.dataset.wca)!;
    void getRecords(s).then((r) => {
      row.querySelector("[data-rank]")!.textContent = r.averageRank
        ? `World #${r.averageRank.toLocaleString()} · ${formatTime(r.average)}`
        : s.methods[0];
    });
  }
}

function step(dir: 1 | -1) {
  const ids = [...casesEl.querySelectorAll<HTMLElement>(".case")].map((el) => el.dataset.id!);
  if (!ids.length) return;
  const i = selected ? ids.indexOf(selected.id) : -1;
  const next = ids[(i + dir + ids.length) % ids.length];
  select(next, true);
}

function select(id: string | null, scroll = false) {
  selected = id && current ? (current.cases.find((c) => c.id === id) ?? null) : null;
  for (const el of casesEl.querySelectorAll<HTMLElement>(".case")) {
    el.setAttribute("aria-pressed", String(el.dataset.id === selected?.id));
  }
  const url = new URL(location.href);
  if (selected) url.searchParams.set("case", selected.id);
  else url.searchParams.delete("case");
  history.replaceState(null, "", url);
  renderDetail();
  if (scroll && selected) {
    const el = casesEl.querySelector<HTMLElement>(`.case[data-id="${selected.id}"]`);
    el?.scrollIntoView({
      block: "nearest",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }
}

async function chooseSet(id: string, caseId?: string | null) {
  casesEl.innerHTML = `<div class="notice">Loading</div>`;
  try {
    current = await loadSet(id);
  } catch {
    casesEl.innerHTML = `<div class="notice">Could not load this set.<br><button class="btn small" id="retry" style="margin-top:12px">Try again</button></div>`;
    $("#retry").addEventListener("click", () => void chooseSet(id, caseId));
    return;
  }
  group = "All";
  status = "all";
  query = "";
  searchEl.value = "";
  statusSel.value = "all";
  const url = new URL(location.href);
  url.searchParams.set("set", id);
  history.replaceState(null, "", url);
  renderSets();
  renderGroups();
  renderGrid();
  select(caseId && current.cases.some((c) => c.id === caseId) ? caseId : null, true);
}

/* ---------- events ---------- */
setsEl.addEventListener("click", (e) => {
  const id = (e.target as HTMLElement).closest<HTMLElement>("[data-set]")?.dataset.set;
  if (id && id !== current?.id) {
    selected = null;
    void chooseSet(id);
  }
});
searchEl.addEventListener("input", () => {
  query = searchEl.value;
  renderGrid();
});
groupSel.addEventListener("change", () => {
  group = groupSel.value;
  renderGrid();
});
statusSel.addEventListener("change", () => {
  status = statusSel.value;
  renderGrid();
});
casesEl.addEventListener("click", (e) => {
  const id = (e.target as HTMLElement).closest<HTMLElement>(".case")?.dataset.id;
  if (id) select(id);
});
detailEl.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  if (t.closest("#close")) return select(null);
  if (t.closest("#prev")) return step(-1);
  if (t.closest("#next")) return step(1);
  if (t.closest("#alg, #replay") && player && selected) {
    setPlayerAlg(player, selected.algs[0].moves);
    return void player.play();
  }
  if (t.closest("#copy")) {
    const b = t.closest<HTMLElement>("#copy")!;
    void navigator.clipboard?.writeText(selected!.algs[0].moves);
    b.textContent = "Copied";
    setTimeout(() => (b.textContent = "Copy"), 1200);
    return;
  }
  const view = t.closest<HTMLElement>("[data-view]")?.dataset.view;
  if (view) {
    view3D = view === "3D";
    if (player) player.visualization = view3D ? "3D" : "2D";
    for (const b of detailEl.querySelectorAll<HTMLElement>("[data-view]"))
      b.setAttribute("aria-pressed", String(b.dataset.view === view));
    return;
  }
  if (t.closest("#speed")) {
    tempo = tempo === 1 ? 2 : tempo === 2 ? 0.5 : 1;
    if (player) player.tempoScale = tempo;
    t.closest("#speed")!.textContent = `${tempo}x speed`;
    return;
  }
  const mark = t.closest<HTMLElement>("[data-mark]")?.dataset.mark;
  if (mark && selected) {
    if (mark === "new") delete progress[selected.id];
    else progress[selected.id] = mark as Progress;
    saveProgress();
    renderGrid();
    for (const b of detailEl.querySelectorAll<HTMLElement>("[data-mark]")) {
      b.setAttribute("aria-pressed", String((progress[selected.id] ?? "new") === b.dataset.mark));
    }
  }
});

window.addEventListener("keydown", (e) => {
  if (!selected || e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.target instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
  if (e.key === "ArrowRight") step(1);
  else if (e.key === "ArrowLeft") step(-1);
  else return;
  e.preventDefault();
});

const params = new URLSearchParams(location.search);
const initial = SET_LIST.some((s) => s.id === params.get("set")) ? params.get("set")! : "twolook-oll";
renderSets();
renderDetail();
void chooseSet(initial, params.get("case"));
