import { initChrome, $, esc } from "./main";
import { SOLVERS, wcaProfile, type SolverEntry } from "./data/solvers";
import { formatTime, getRecords, type Records } from "./wca/api";

initChrome("solvers");

const METHODS = ["All", "CFOP", "ZB", "Roux"];
let filter = "All";
const records = new Map<string, Records>();

const matches = (s: SolverEntry) => filter === "All" || s.methods.some((m) => m.startsWith(filter));
const order = (a: SolverEntry, b: SolverEntry) =>
  (records.get(a.wcaId)?.averageRank ?? 1e9) - (records.get(b.wcaId)?.averageRank ?? 1e9);

function card(s: SolverEntry): string {
  const r = records.get(s.wcaId);
  const initials = s.name.split(" ").map((p) => p[0]).slice(0, 2).join("");
  const stat = (k: string, v: string, rank: number | null | undefined) =>
    `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div><div class="small muted">${rank ? `World #${rank.toLocaleString()}` : r ? "Unranked" : "Loading…"}</div></div>`;
  return `<article class="card solver-card">
    <div class="solver-head"><div class="avatar" aria-hidden="true">${esc(initials)}</div>
      <div><h3 style="margin:0">${esc(s.name)}</h3><span class="small muted">${esc(s.country)} · ${s.methods.map((m) => `<span class="badge">${esc(m)}</span>`).join(" ")}</span></div></div>
    <div class="stat-row">
      ${stat("Average", r ? formatTime(r.average) : "…", r?.averageRank)}
      ${stat("Single", r ? formatTime(r.single) : "…", r?.singleRank)}
    </div>
    ${r?.source === "snapshot" ? `<p class="small muted" style="margin:0">Live data unavailable. Showing a snapshot from ${esc(r.asOf)}.</p>` : ""}
    <p class="small" style="margin:0">${esc(s.blurb)}</p>
    <div class="small"><b>Stages used:</b> ${s.uses.map((u) => `<span class="badge plain">${esc(u)}</span>`).join(" ")}</div>
    <div class="source-list">Sources: ${s.sources.map((x) => `<a href="${esc(x.url)}" rel="noopener">${esc(x.label)}</a>`).join(" · ")} · <a href="${wcaProfile(s.wcaId)}" rel="noopener">WCA profile</a></div>
  </article>`;
}

function render() {
  $("#filters").innerHTML = METHODS.map((m) => `<button class="chip" data-m="${m}" aria-pressed="${filter === m}">${m === "All" ? "All methods" : m}</button>`).join("");
  $("#cards").innerHTML = SOLVERS.filter(matches).sort(order).map(card).join("");
}

$("#filters").addEventListener("click", (e) => {
  const m = (e.target as HTMLElement).closest<HTMLElement>("[data-m]")?.dataset.m;
  if (m) { filter = m; render(); }
});

render();
$("#status").textContent = "Loading live WCA rankings…";
void Promise.all(
  SOLVERS.map(async (s) => {
    records.set(s.wcaId, await getRecords(s));
    render();
  }),
).then(() => {
  const live = [...records.values()].filter((r) => r.source !== "snapshot");
  $("#status").textContent = live.length
    ? `Ranks from the official WCA, ${live.length} of ${records.size} loaded live (refreshed daily).`
    : "Could not reach the WCA right now. Showing a snapshot.";
});
