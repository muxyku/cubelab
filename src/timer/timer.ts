import { initChrome, $, esc } from "../main";
import { bestAo, bestSingle, currentAo, formatMs, sessionMean, effective, type Penalty, type Solve } from "./stats";
import { exportCSV, exportJSON, importJSON, loadDB, saveDB, type DB } from "./store";
import { makeScramble, type Mode, type Scramble } from "./scramble";
import type { TwistyPlayer } from "cubing/twisty";

initChrome("timer");

type State = "idle" | "inspecting" | "holding" | "ready" | "running" | "stopped";
const HOLD_MS = 300;

const face = $("#face");
const timeEl = $("#time");
const hintEl = $("#hint");
const scrambleEl = $("#scramble");
const hintPractice = $("#practice-hint");
const penaltiesEl = $("#penalties");
const modeSel = $<HTMLSelectElement>("#mode");
const optInspect = $<HTMLInputElement>("#opt-inspect");
const optVoice = $<HTMLInputElement>("#opt-voice");
const optHide = $<HTMLInputElement>("#opt-hide");

let db: DB;
let state: State = "idle";
let scramble: Scramble = { text: "" };
let nextScramble: Promise<Scramble> | null = null;
let t0 = 0;
let raf = 0;
let holdTimeout = 0;
let holdFrom: State = "idle";
let inspectStart = 0;
let inspectTimer = 0;
let inspectPenalty: Penalty = 0;
let preview: TwistyPlayer | null = null;
let previewOn = false;
let ignoreRelease = false; // swallow the key/pointer release that belongs to the press that stopped the timer

const solves = () => db.solves[db.active];
const save = () => void saveDB(db);

/* ---------- options ---------- */
for (const [el, k] of [[optInspect, "inspect"], [optVoice, "voice"], [optHide, "hide"]] as const) {
  el.checked = localStorage.getItem(`cubelab:opt:${k}`) === "1";
  el.addEventListener("change", () => localStorage.setItem(`cubelab:opt:${k}`, el.checked ? "1" : "0"));
}
modeSel.value = localStorage.getItem("cubelab:opt:mode") ?? "333";

/* ---------- scrambles ---------- */
function prefetch() {
  nextScramble = makeScramble(modeSel.value as Mode);
}
async function showNextScramble(fresh = false) {
  scrambleEl.textContent = "Generating scramble…";
  hintPractice.textContent = "";
  if (fresh || !nextScramble) prefetch();
  scramble = await nextScramble!;
  scrambleEl.textContent = scramble.text;
  hintPractice.textContent = scramble.hint ? "Start from a solved cube and apply this setup. Then solve the case." : "";
  $("#reveal").hidden = !scramble.hint;
  void updatePreview();
  prefetch(); // generate the following one in the background while this one is solved
}
async function updatePreview() {
  if (!previewOn) return;
  const host = $("#preview");
  if (!preview) {
    const { createPlayer } = await import("../cube/player");
    preview = await createPlayer({ alg: "", anchor: "start", visualization: "2D" });
    host.innerHTML = "";
    host.append(preview);
  }
  preview.experimentalSetupAlg = scramble.text;
  preview.jumpToStart();
}

/* ---------- display ---------- */
function setFace(cls: string, text: string, hint: string) {
  face.className = `timer-face ${cls}`.trim();
  timeEl.textContent = text;
  hintEl.textContent = hint;
}
function tick() {
  if (state !== "running") return;
  timeEl.textContent = optHide.checked ? "Solving…" : formatMs(performance.now() - t0);
  raf = requestAnimationFrame(tick);
}

/* ---------- state machine ---------- */
function startInspection() {
  state = "inspecting";
  inspectStart = performance.now();
  inspectPenalty = 0;
  penaltiesEl.hidden = true;
  let warned8 = false, warned12 = false;
  const speak = (t: string) => { if (optVoice.checked && "speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(t)); };
  const loop = () => {
    if (state !== "inspecting" && state !== "holding" && state !== "ready") return;
    const s = (performance.now() - inspectStart) / 1000;
    if (s >= 8 && !warned8) { warned8 = true; speak("8 seconds"); }
    if (s >= 12 && !warned12) { warned12 = true; speak("12 seconds"); }
    inspectPenalty = s > 17 ? "DNF" : s > 15 ? 2 : 0;
    if (state === "inspecting") setFace("inspecting", s > 17 ? "DNF" : s > 15 ? "+2" : String(Math.max(0, Math.ceil(15 - s))), "Press and hold to get ready");
    inspectTimer = requestAnimationFrame(loop);
  };
  loop();
}

function press() {
  if (state === "running") { ignoreRelease = true; return stop(); }
  if (state === "holding" || state === "ready") return;
  if ((state === "idle" || state === "stopped") && optInspect.checked) return; // inspection starts on release
  beginHold();
}
function beginHold() {
  holdFrom = state;
  state = "holding";
  setFace("holding", state === "holding" && holdFrom === "inspecting" ? timeEl.textContent! : "0.00", "Keep holding…");
  holdTimeout = window.setTimeout(() => {
    if (state === "holding") { state = "ready"; setFace("ready", "0.00", "Release to start"); }
  }, HOLD_MS);
}
function release() {
  if (ignoreRelease) { ignoreRelease = false; return; }
  if (state === "ready") return start();
  if (state === "holding") {
    clearTimeout(holdTimeout);
    state = holdFrom === "inspecting" ? "inspecting" : holdFrom === "stopped" ? "stopped" : "idle";
    if (state === "inspecting") return; // loop keeps repainting
    setFace("", state === "stopped" ? timeEl.textContent! : "0.00", "Hold until it turns green");
    return;
  }
  if ((state === "idle" || state === "stopped") && optInspect.checked) startInspection();
  else if (state === "inspecting") beginHold();
}
function start() {
  cancelAnimationFrame(inspectTimer);
  state = "running";
  penaltiesEl.hidden = true;
  setFace("", "0.00", optHide.checked ? "Solving…" : "Press any key or tap to stop");
  t0 = performance.now();
  tick();
}
function stop() {
  const ms = performance.now() - t0;
  cancelAnimationFrame(raf);
  state = "stopped";
  const s: Solve = { id: Date.now() + Math.random(), ms, penalty: inspectPenalty, scramble: scramble.text, ts: Date.now(), mode: modeSel.value };
  inspectPenalty = 0;
  solves().push(s);
  save();
  renderAll();
  penaltiesEl.hidden = false;
  setFace("", formatMs(ms, s.penalty), "Hold space for the next solve");
  void showNextScramble();
}
function reset() {
  clearTimeout(holdTimeout);
  cancelAnimationFrame(raf);
  cancelAnimationFrame(inspectTimer);
  state = "idle";
  setFace("", "0.00", "Hold space (or touch and hold) until it turns green");
}

const typing = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
window.addEventListener("keydown", (e) => {
  if (typing(e.target)) return;
  if (e.code === "Escape") return reset();
  if (state === "running" && !e.repeat) { e.preventDefault(); ignoreRelease = e.code === "Space"; return stop(); }
  if (e.code !== "Space") return;
  e.preventDefault();
  if (!e.repeat) press();
});
window.addEventListener("keyup", (e) => {
  if (typing(e.target) || e.code !== "Space") return;
  e.preventDefault();
  release();
});
let pointerDownOnFace = false;
face.addEventListener("pointerdown", (e) => { e.preventDefault(); pointerDownOnFace = true; press(); });
window.addEventListener("pointerup", () => {
  if (!pointerDownOnFace) return;
  pointerDownOnFace = false;
  release();
});

/* ---------- stats + list ---------- */
function renderAll() {
  const list = solves();
  const fmt = (v: number | null) => formatMs(v);
  const stat = (k: string, v: string) => `<div class="stat"><div class="k">${k}</div><div class="v">${v}</div></div>`;
  $("#stats").innerHTML = [
    stat("Best", fmt(bestSingle(list))),
    stat("Mean", fmt(sessionMean(list))),
    stat("ao5", fmt(currentAo(list, 5))),
    stat("Best ao5", fmt(bestAo(list, 5))),
    stat("ao12", fmt(currentAo(list, 12))),
    stat("Best ao12", fmt(bestAo(list, 12))),
    stat("ao100", fmt(currentAo(list, 100))),
    stat("Solves", String(list.length)),
  ].join("");
  $("#count").textContent = `${list.length} solve${list.length === 1 ? "" : "s"}`;
  $("#times").innerHTML = list.length
    ? [...list].reverse().slice(0, 100).map((s, i) => `<div><span>${list.length - i}. ${formatMs(effective(s), s.penalty)}</span><button data-del="${s.id}" aria-label="Delete solve ${list.length - i}">✕</button></div>`).join("")
    : `<p class="muted small" style="padding:6px">No solves yet. Hold space to begin.</p>`;
  $<HTMLSelectElement>("#session").innerHTML = db.sessions.map((s) => `<option value="${s.id}" ${s.id === db.active ? "selected" : ""}>${esc(s.name)}</option>`).join("");
}

/* ---------- controls ---------- */
penaltiesEl.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  const last = solves()[solves().length - 1];
  if (!last) return;
  if (t.id === "del-last") { solves().pop(); penaltiesEl.hidden = true; setFace("", "0.00", "Solve deleted"); }
  else if (t.id === "reveal") { hintPractice.textContent = `This was: ${scramble.hint ?? ""} (for the next scramble use New scramble)`; return; }
  else if (t.dataset.pen) {
    last.penalty = t.dataset.pen === "DNF" ? "DNF" : (Number(t.dataset.pen) as 0 | 2);
    setFace("", formatMs(last.ms, last.penalty), "Hold space for the next solve");
  }
  save(); renderAll();
});
$("#times").addEventListener("click", (e) => {
  const id = (e.target as HTMLElement).closest<HTMLElement>("[data-del]")?.dataset.del;
  if (!id) return;
  db.solves[db.active] = solves().filter((s) => String(s.id) !== id);
  save(); renderAll();
});
$("#new-scramble").addEventListener("click", () => void showNextScramble(true));
modeSel.addEventListener("change", () => { localStorage.setItem("cubelab:opt:mode", modeSel.value); void showNextScramble(true); });
$("#toggle-preview").addEventListener("click", (e) => {
  previewOn = !previewOn;
  const b = e.currentTarget as HTMLElement;
  b.setAttribute("aria-pressed", String(previewOn));
  b.textContent = previewOn ? "Hide preview" : "Show preview";
  $("#preview-wrap").hidden = !previewOn;
  void updatePreview();
});
$("#session").addEventListener("change", (e) => { db.active = (e.target as HTMLSelectElement).value; save(); renderAll(); });
$("#new-session").addEventListener("click", () => {
  const name = prompt("Session name", `Session ${db.sessions.length + 1}`)?.trim();
  if (!name) return;
  const id = `s${Date.now()}`;
  db.sessions.push({ id, name }); db.solves[id] = []; db.active = id;
  save(); renderAll();
});
$("#del-session").addEventListener("click", () => {
  if (db.sessions.length < 2) return void alert("You need at least one session. Use Clear session instead.");
  const cur = db.sessions.find((s) => s.id === db.active)!;
  if (!confirm(`Delete "${cur.name}" and its ${solves().length} solves? This cannot be undone.`)) return;
  db.sessions = db.sessions.filter((s) => s.id !== db.active);
  delete db.solves[db.active];
  db.active = db.sessions[0].id;
  save(); renderAll();
});
$("#clear").addEventListener("click", () => {
  if (!solves().length || !confirm(`Delete all ${solves().length} solves in this session? This cannot be undone.`)) return;
  db.solves[db.active] = [];
  save(); renderAll();
});
function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
$("#export-json").addEventListener("click", () => download("cubelab-times.json", exportJSON(db), "application/json"));
$("#export-csv").addEventListener("click", () => download("cubelab-times.csv", exportCSV(db), "text/csv"));
$<HTMLInputElement>("#import-file").addEventListener("change", async (e) => {
  const f = (e.target as HTMLInputElement).files?.[0];
  if (!f) return;
  try { db = importJSON(db, await f.text()); save(); renderAll(); }
  catch (err) { alert(err instanceof Error ? err.message : "Could not import that file."); }
  (e.target as HTMLInputElement).value = "";
});

/* ---------- boot ---------- */
void (async () => {
  db = await loadDB();
  renderAll();
  prefetch();
  await showNextScramble();
})();
