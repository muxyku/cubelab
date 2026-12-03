import { initChrome, $, esc } from "../main";
import { createPlayer, lazyThumb, placeholderHTML, setPlayerAlg } from "../cube/player";
import { SET_LIST, loadSet } from "../data/index";
import type { AlgCase, AlgSet } from "../data/types";
import { SOLVERS, wcaProfile } from "../data/solvers";
import { formatTime, getRecords } from "../wca/api";
import type { TwistyPlayer } from "cubing/twisty";

initChrome("algs");

type Progress = "learning" | "learned";
const PKEY = "cubelab:progress";
const progress: Record<string, Progress> = (() => {
  try { return JSON.parse(localStorage.getItem(PKEY) ?? "{}"); } catch { return {}; }
})();
const saveProgress = () => { try { localStorage.setItem(PKEY, JSON.stringify(progress)); } catch { /* ignore */ } };

const STAGE_KEY: Record<string, string> = { oll: "OLL", pll: "PLL", f2l: "F2L", "twolook-oll": "OLL", "twolook-pll": "PLL" };

const params = new URLSearchParams(location.search);
let current: AlgSet | null = null;
let selected: AlgCase | null = null;
let player: TwistyPlayer | null = null;
let view3D = true;
let tempo = 1;
let groupFilter = "All";
let statusFilter: "all" | "new" | "learning" | "learned" = "all";
let query = "";

const filtersEl = $("#filters");
const gridEl = $("#grid");
const detailEl = $("#detail");
const introEl = $("#set-intro");

function renderFilters() {
  const byLevel = (lvl: string) => SET_LIST.filter((s) => s.level === lvl);
  const setBtns = (lvl: string) =>
    `<div><h3>${lvl}</h3><div class="set-list">${byLevel(lvl)
      .map((s) => `<button class="set-btn" data-set="${s.id}" aria-pressed="${current?.id === s.id}">${esc(s.label)}<small>${s.count}</small></button>`)
      .join("")}</div></div>`;
  const groups = current ? ["All", ...Array.from(new Set(current.cases.map((c) => c.group)))] : ["All"];
  filtersEl.innerHTML = `
    <div><h3>Beginner</h3><div class="set-list"><a class="set-btn" href="learn.html" style="text-decoration:none">7-step guide <small>→</small></a></div></div>
    ${setBtns("Intermediate")}${setBtns("Advanced")}
    <div><h3>Search</h3><input type="search" id="q" placeholder="Name or moves…" value="${esc(query)}" aria-label="Search cases" /></div>
    <div><h3>Progress</h3><div class="row-wrap">${(["all", "new", "learning", "learned"] as const)
      .map((s) => `<button class="chip" data-status="${s}" aria-pressed="${statusFilter === s}">${s[0].toUpperCase() + s.slice(1)}</button>`).join("")}</div></div>
    <div><h3>Shape / group</h3><div class="row-wrap">${groups
      .map((g) => `<button class="chip" data-group="${esc(g)}" aria-pressed="${groupFilter === g}">${esc(g)}</button>`).join("")}</div></div>
    <div class="small muted">More algorithms: <a href="https://www.speedsolving.com/wiki/index.php/AlgDatabase">Speedsolving wiki</a> · <a href="https://speedcubedb.com/">SpeedCubeDB</a> · <a href="https://www.algdb.net/">AlgDB</a></div>`;
}

function visibleCases(): AlgCase[] {
  if (!current) return [];
  const q = query.trim().toLowerCase();
  return current.cases.filter((c) => {
    if (groupFilter !== "All" && c.group !== groupFilter) return false;
    const p = progress[c.id];
    if (statusFilter === "new" && p) return false;
    if (statusFilter === "learning" && p !== "learning") return false;
    if (statusFilter === "learned" && p !== "learned") return false;
    if (q && !(c.name.toLowerCase().includes(q) || c.group.toLowerCase().includes(q) || c.algs.some((a) => a.moves.toLowerCase().includes(q)))) return false;
    return true;
  });
}

function renderGrid() {
  if (!current) return;
  introEl.innerHTML = `<b style="color:var(--text)">${esc(current.title)}</b><br>${esc(current.blurb)}`;
  const cases = visibleCases();
  if (!cases.length) { gridEl.innerHTML = `<p class="muted">No cases match. Clear the filters or search.</p>`; return; }
  let html = "";
  let lastGroup = "";
  for (const c of cases) {
    if (c.group !== lastGroup && groupFilter === "All" && !query) {
      html += `<div class="group-title">${esc(c.group)}</div>`;
      lastGroup = c.group;
    }
    const p = progress[c.id];
    html += `<button class="case" role="option" data-id="${c.id}" aria-selected="${selected?.id === c.id}" aria-label="${esc(c.name)}">
      <span class="tick" aria-hidden="true">${p === "learned" ? "✅" : p === "learning" ? "🟡" : ""}</span>
      <div class="thumb" data-thumb="${c.id}"></div><div class="name">${esc(c.name)}</div></button>`;
  }
  gridEl.innerHTML = html;
  for (const el of gridEl.querySelectorAll<HTMLElement>("[data-thumb]")) {
    const c = current.cases.find((x) => x.id === el.dataset.thumb)!;
    lazyThumb(el, c.algs[0].moves, current.view, current.stickering);
  }
}

async function ensurePlayer(host: HTMLElement) {
  if (player) { host.append(player); return player; }
  host.innerHTML = placeholderHTML();
  player = await createPlayer({ alg: "", anchor: "end", controls: true, visualization: view3D ? "3D" : "2D", tempo });
  host.innerHTML = "";
  host.append(player);
  return player;
}

function usersFor(setId: string) {
  const key = STAGE_KEY[setId];
  return SOLVERS.filter((s) => s.uses.includes(key));
}

function renderDetail(c: AlgCase | null) {
  if (!c || !current) {
    detailEl.classList.remove("open");
    detailEl.innerHTML = `<div class="card muted"><b style="color:var(--text)">Select a case</b><br>Click any case to see it on the 3D cube, with algorithms and who uses them.</div>`;
    return;
  }
  const st = progress[c.id];
  const users = usersFor(current.id);
  detailEl.classList.add("open");
  detailEl.innerHTML = `
    <div class="actions" style="margin:0"><button class="btn small sheet-close" id="close">✕ Close</button></div>
    <div class="player-box"><button class="btn small view-toggle" id="vt">${view3D ? "2D" : "3D"} view</button><div class="player-host" id="big-player"></div></div>
    <div class="card">
      <h2 style="margin-bottom:4px">${esc(c.name)}</h2>
      <p class="small muted">${esc(c.group)}${c.note ? " · " + esc(c.note) : ""}</p>
      <div class="alg-list">${c.algs.map((a) => `<div><span class="moves" data-play="${esc(a.moves)}">${esc(a.moves)}</span>
        <button class="btn small" data-copy="${esc(a.moves)}">Copy</button></div>`).join("")}</div>
      <div class="row-wrap" style="margin-top:12px">
        <button class="btn small" id="speed">Speed ${tempo}×</button>
        <button class="chip" data-mark="learning" aria-pressed="${st === "learning"}">🟡 Learning</button>
        <button class="chip" data-mark="learned" aria-pressed="${st === "learned"}">✅ Learned</button>
      </div>
    </div>
    <div class="card used-by">
      <h3>Who uses this?</h3>
      ${users.length ? `<p class="small muted" style="margin:0">Solvers whose method includes this stage, with their live 3x3 average world rank.</p>
      ${users.map((s) => `<div class="solver-mini" data-wca="${s.wcaId}"><a href="${wcaProfile(s.wcaId)}"><b>${esc(s.name)}</b></a><span class="small muted">${esc(s.methods.join(", "))} · <span data-rank>…</span></span></div>`).join("")}
      ${current.stage === "OLL" || current.stage === "PLL" ? `<p class="small muted" style="margin:0">ZB solvers like Xuanyi Geng use ZBLL instead of separate OLL and PLL.</p>` : ""}
      <a class="small" href="solvers.html">See all solvers and sources →</a>` : `<p class="small muted">No solver data for this stage yet.</p>`}
      <p class="small muted" style="margin:0">Which exact algorithm each solver picks is not published in one place, so we only show the method they use.</p>
    </div>`;
  void ensurePlayer($("#big-player")).then((p) => {
    p.visualization = view3D ? "3D" : "2D";
    p.tempoScale = tempo;
    setPlayerAlg(p, c.algs[0].moves, current!.view === "LL" ? current!.stickering : "full");
    p.play();
  });
  for (const row of detailEl.querySelectorAll<HTMLElement>("[data-wca]")) {
    const s = SOLVERS.find((x) => x.wcaId === row.dataset.wca)!;
    void getRecords(s).then((r) => {
      row.querySelector("[data-rank]")!.textContent = r.averageRank ? `#${r.averageRank} · ${formatTime(r.average)}s` : "unranked";
    });
  }
}

function select(id: string | null) {
  selected = id && current ? current.cases.find((c) => c.id === id) ?? null : null;
  for (const el of gridEl.querySelectorAll<HTMLElement>(".case")) el.setAttribute("aria-selected", String(el.dataset.id === selected?.id));
  const url = new URL(location.href);
  if (selected) url.searchParams.set("case", selected.id); else url.searchParams.delete("case");
  history.replaceState(null, "", url);
  renderDetail(selected);
}

async function chooseSet(id: string, caseId?: string | null) {
  current = await loadSet(id);
  groupFilter = "All"; statusFilter = "all"; query = "";
  const url = new URL(location.href);
  url.searchParams.set("set", id);
  history.replaceState(null, "", url);
  renderFilters();
  renderGrid();
  select(caseId && current.cases.some((c) => c.id === caseId) ? caseId : null);
}

filtersEl.addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>("[data-set],[data-group],[data-status]");
  if (!t) return;
  if (t.dataset.set) return void chooseSet(t.dataset.set);
  if (t.dataset.group) groupFilter = t.dataset.group;
  if (t.dataset.status) statusFilter = t.dataset.status as typeof statusFilter;
  renderFilters(); renderGrid();
});
filtersEl.addEventListener("input", (e) => {
  const t = e.target as HTMLInputElement;
  if (t.id !== "q") return;
  query = t.value;
  renderGrid();
});
gridEl.addEventListener("click", (e) => {
  const t = (e.target as HTMLElement).closest<HTMLElement>(".case");
  if (t) select(t.dataset.id!);
});
detailEl.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  const copy = t.closest<HTMLElement>("[data-copy]");
  if (copy) { void navigator.clipboard?.writeText(copy.dataset.copy!); copy.textContent = "Copied"; setTimeout(() => (copy.textContent = "Copy"), 1200); return; }
  const play = t.closest<HTMLElement>("[data-play]");
  if (play && player) { setPlayerAlg(player, play.dataset.play!); player.play(); return; }
  if (t.closest("#close")) return void select(null);
  if (t.closest("#vt")) {
    view3D = !view3D;
    if (player) player.visualization = view3D ? "3D" : "2D";
    t.closest("#vt")!.textContent = view3D ? "2D view" : "3D view";
    return;
  }
  if (t.closest("#speed")) {
    tempo = tempo === 1 ? 2 : tempo === 2 ? 0.5 : 1;
    if (player) player.tempoScale = tempo;
    t.closest("#speed")!.textContent = `Speed ${tempo}×`;
    return;
  }
  const mark = t.closest<HTMLElement>("[data-mark]");
  if (mark && selected) {
    const v = mark.dataset.mark as Progress;
    if (progress[selected.id] === v) delete progress[selected.id]; else progress[selected.id] = v;
    saveProgress();
    const tick = gridEl.querySelector(`.case[data-id="${selected.id}"] .tick`);
    if (tick) tick.textContent = progress[selected.id] === "learned" ? "✅" : progress[selected.id] === "learning" ? "🟡" : "";
    for (const b of detailEl.querySelectorAll<HTMLElement>("[data-mark]")) b.setAttribute("aria-pressed", String(progress[selected.id] === b.dataset.mark));
  }
});

const initial = SET_LIST.some((s) => s.id === params.get("set")) ? params.get("set")! : "twolook-oll";
renderDetail(null);
void chooseSet(initial, params.get("case"));
