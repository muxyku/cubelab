import { initChrome, $, esc } from "../main";
import { confirmDialog, noticeDialog, promptDialog } from "../ui/dialog";
import { bestAo, bestSingle, currentAo, effective, formatMs, sessionMean, type Penalty, type Solve } from "./stats";
import { exportCSV, exportJSON, importJSON, loadDB, saveDB, type DB } from "./store";
import { makeScramble, type Mode, type Scramble } from "./scramble";
import type { TwistyPlayer } from "cubing/twisty";

initChrome("timer");

type State = "idle" | "inspecting" | "holding" | "ready" | "running" | "stopped";
const HOLD_MS = 300;
const HINT_IDLE = "Hold space until it turns green";

const face = $("#face");
const timeEl = $("#time");
const hintEl = $("#hint");
const scrambleEl = $("#scramble");
const practiceHint = $("#practice-hint");
const penaltiesEl = $("#penalties");
const modeEl = $("#mode");
const optInspect = $<HTMLInputElement>("#opt-inspect");
const optVoice = $<HTMLInputElement>("#opt-voice");
const optHide = $<HTMLInputElement>("#opt-hide");

let db: DB;
let mode: Mode = (localStorage.getItem("cubelab:opt:mode") as Mode) || "333";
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
let previewPromise: Promise<TwistyPlayer> | null = null;
let previewOn = false;
let ignoreRelease = false; // swallow the release that belongs to the press that stopped the timer

const solves = () => db.solves[db.active];
const save = () => void saveDB(db);

/* ---------- undo for deleted solves ---------- */
const undoEl = document.querySelector<HTMLElement>("#undo")!;
let undoTimer = 0;
function offerUndo(session: string, index: number, removed: Solve, label: number) {
  clearTimeout(undoTimer);
  undoEl.replaceChildren();
  const msg = document.createElement("span");
  msg.textContent = `Solve ${label} deleted.`;
  const btn = document.createElement("button");
  btn.className = "btn small";
  btn.textContent = "Undo";
  btn.addEventListener("click", () => {
    const list = db.solves[session];
    if (!list) return;
    list.splice(Math.min(index, list.length), 0, removed);
    save();
    renderAll();
    hideUndo();
  });
  undoEl.append(msg, btn);
  undoEl.hidden = false;
  undoTimer = window.setTimeout(hideUndo, 8000);
}
function hideUndo() {
  clearTimeout(undoTimer);
  undoEl.hidden = true;
  undoEl.replaceChildren();
}

/* ---------- options ---------- */
for (const [el, k] of [
  [optInspect, "inspect"],
  [optVoice, "voice"],
  [optHide, "hide"],
] as const) {
  el.checked = localStorage.getItem(`cubelab:opt:${k}`) === "1";
  el.addEventListener("change", () => localStorage.setItem(`cubelab:opt:${k}`, el.checked ? "1" : "0"));
}
function renderMode() {
  for (const b of modeEl.querySelectorAll<HTMLElement>("[data-mode]")) {
    b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
  }
}

/* ---------- scrambles ---------- */
const prefetch = () => {
  nextScramble = makeScramble(mode);
};
async function showNextScramble(fresh = false) {
  scrambleEl.textContent = "Generating scramble";
  practiceHint.textContent = "";
  if (fresh || !nextScramble) prefetch();
  scramble = await nextScramble!;
  scrambleEl.textContent = scramble.text;
  practiceHint.textContent = scramble.hint ? "Start from a solved cube, apply this setup, then solve the case." : "";
  $("#reveal").hidden = !scramble.hint;
  void updatePreview();
  prefetch(); // the next one is generated in the background while this one is solved
}
async function updatePreview() {
  if (!previewOn) return;
  const host = $("#preview");
  previewPromise ??= import("../cube/player").then(({ createPlayer }) =>
    createPlayer({ alg: "", anchor: "start", visualization: "2D" }),
  );
  const p = await previewPromise;
  if (!host.contains(p)) host.replaceChildren(p);
  p.experimentalSetupAlg = scramble.text;
  p.jumpToStart();
}

/* ---------- display ---------- */
function setFace(cls: string, text: string, hint: string) {
  face.className = `timer-face ${cls}`.trim();
  timeEl.textContent = text;
  hintEl.textContent = hint;
}
function tick() {
  if (state !== "running") return;
  timeEl.textContent = optHide.checked ? "Solving" : formatMs(performance.now() - t0);
  raf = requestAnimationFrame(tick);
}

/* ---------- state machine ---------- */
function startInspection() {
  state = "inspecting";
  inspectStart = performance.now();
  inspectPenalty = 0;
  penaltiesEl.hidden = true;
  let warned8 = false;
  let warned12 = false;
  const speak = (t: string) => {
    if (optVoice.checked && "speechSynthesis" in window) speechSynthesis.speak(new SpeechSynthesisUtterance(t));
  };
  const loop = () => {
    if (state !== "inspecting" && state !== "holding" && state !== "ready") return;
    const s = (performance.now() - inspectStart) / 1000;
    if (s >= 8 && !warned8) {
      warned8 = true;
      speak("8 seconds");
    }
    if (s >= 12 && !warned12) {
      warned12 = true;
      speak("12 seconds");
    }
    inspectPenalty = s > 17 ? "DNF" : s > 15 ? 2 : 0;
    if (state === "inspecting") {
      setFace(
        "inspecting",
        s > 17 ? "DNF" : s > 15 ? "+2" : String(Math.max(0, Math.ceil(15 - s))),
        "Press and hold to get ready",
      );
    }
    inspectTimer = requestAnimationFrame(loop);
  };
  loop();
}

function press() {
  if (state === "running") {
    ignoreRelease = true;
    return stop();
  }
  if (state === "holding" || state === "ready") return;
  if ((state === "idle" || state === "stopped") && optInspect.checked) return; // inspection starts on release
  beginHold();
}
function beginHold() {
  holdFrom = state;
  state = "holding";
  setFace("holding", holdFrom === "inspecting" ? timeEl.textContent! : "0.00", "Keep holding");
  holdTimeout = window.setTimeout(() => {
    if (state === "holding") {
      state = "ready";
      setFace("ready", "0.00", "Release to start");
    }
  }, HOLD_MS);
}
function release() {
  if (ignoreRelease) {
    ignoreRelease = false;
    return;
  }
  if (state === "ready") return start();
  if (state === "holding") {
    clearTimeout(holdTimeout);
    state = holdFrom === "inspecting" ? "inspecting" : holdFrom === "stopped" ? "stopped" : "idle";
    if (state === "inspecting") return; // the inspection loop keeps repainting
    setFace("", state === "stopped" ? timeEl.textContent! : "0.00", HINT_IDLE);
    return;
  }
  if ((state === "idle" || state === "stopped") && optInspect.checked) startInspection();
  else if (state === "inspecting") beginHold();
}
function start() {
  cancelAnimationFrame(inspectTimer);
  state = "running";
  penaltiesEl.hidden = true;
  setFace("", "0.00", optHide.checked ? "Solving" : "Press any key or tap to stop");
  t0 = performance.now();
  tick();
}
function stop() {
  const ms = performance.now() - t0;
  cancelAnimationFrame(raf);
  state = "stopped";
  const s: Solve = {
    id: Date.now() + Math.random(),
    ms,
    penalty: inspectPenalty,
    scramble: scramble.text,
    ts: Date.now(),
    mode,
  };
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
  setFace("", "0.00", HINT_IDLE);
}

const typing = (t: EventTarget | null) => t instanceof HTMLElement && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName);
window.addEventListener("keydown", (e) => {
  if (typing(e.target) || document.querySelector("dialog[open]")) return;
  if (e.code === "Escape") return reset();
  if (state === "running" && !e.repeat) {
    e.preventDefault();
    ignoreRelease = e.code === "Space";
    return stop();
  }
  if (e.code !== "Space") return;
  e.preventDefault();
  if (!e.repeat) press();
});
window.addEventListener("keyup", (e) => {
  if (typing(e.target) || e.code !== "Space" || document.querySelector("dialog[open]")) return;
  e.preventDefault();
  release();
});
let pointerDownOnFace = false;
face.addEventListener("pointerdown", (e) => {
  e.preventDefault();
  pointerDownOnFace = true;
  press();
});
window.addEventListener("pointerup", () => {
  if (!pointerDownOnFace) return;
  pointerDownOnFace = false;
  release();
});

/* ---------- stats and list ---------- */
function renderAll() {
  const list = solves();
  const row = (k: string, v: string) =>
    `<div><span>${k}</span><span${v === "n/a" ? ' class="muted"' : ""}>${v === "n/a" ? "-" : v}</span></div>`;
  $("#stats").innerHTML = [
    row("Best", formatMs(bestSingle(list))),
    row("Mean", formatMs(sessionMean(list))),
    row("ao5", formatMs(currentAo(list, 5))),
    row("Best ao5", formatMs(bestAo(list, 5))),
    row("ao12", formatMs(currentAo(list, 12))),
    row("ao100", formatMs(currentAo(list, 100))),
  ].join("");
  $("#face-stats").innerHTML = [
    ["ao5", currentAo(list, 5)],
    ["ao12", currentAo(list, 12)],
  ]
    .map(
      ([k, v]) =>
        `<span>${k} <b>${formatMs(v as number | null) === "n/a" ? "-" : formatMs(v as number | null)}</b></span>`,
    )
    .join("");
  $("#count").textContent = `${list.length} ${list.length === 1 ? "solve" : "solves"}`;
  $("#times").innerHTML = list.length
    ? [...list]
        .reverse()
        .slice(0, 100)
        .map(
          (s, i) =>
            `<div><span>${list.length - i}. ${formatMs(effective(s), s.penalty)}</span><button data-del="${s.id}" aria-label="Delete solve ${list.length - i}">Delete</button></div>`,
        )
        .join("")
    : `<p class="muted small" style="margin:8px 0 0">No solves yet.</p>`;
  $<HTMLSelectElement>("#session").innerHTML = db.sessions
    .map((s) => `<option value="${s.id}" ${s.id === db.active ? "selected" : ""}>${esc(s.name)}</option>`)
    .join("");
}

/* ---------- full screen ---------- */
const area = $("#timer-area");
const fsBtn = $("#fs");
const fsSupported = Boolean(document.fullscreenEnabled);
fsBtn.hidden = !fsSupported;
const syncFs = () => {
  const on = document.fullscreenElement === area;
  const label = on ? "Exit full screen" : "Full screen";
  fsBtn.setAttribute("aria-label", label);
  fsBtn.title = label;
  fsBtn.setAttribute("aria-pressed", String(on));
};
fsBtn.addEventListener("click", () => {
  if (document.fullscreenElement) void document.exitFullscreen();
  else void area.requestFullscreen().catch(() => undefined);
});
document.addEventListener("fullscreenchange", syncFs);

/* ---------- controls ---------- */
modeEl.addEventListener("click", (e) => {
  const m = (e.target as HTMLElement).closest<HTMLElement>("[data-mode]")?.dataset.mode as Mode | undefined;
  if (!m || m === mode) return;
  mode = m;
  localStorage.setItem("cubelab:opt:mode", mode);
  renderMode();
  void showNextScramble(true);
});
penaltiesEl.addEventListener("click", (e) => {
  const t = e.target as HTMLElement;
  const last = solves()[solves().length - 1];
  if (!last) return;
  if (t.id === "del-last") {
    const removed = solves().pop()!;
    offerUndo(db.active, solves().length, removed, solves().length + 1);
    penaltiesEl.hidden = true;
    setFace("", "0.00", HINT_IDLE);
  } else if (t.dataset.pen) {
    last.penalty = t.dataset.pen === "DNF" ? "DNF" : (Number(t.dataset.pen) as 0 | 2);
    setFace("", formatMs(last.ms, last.penalty), "Hold space for the next solve");
  }
  save();
  renderAll();
});
$("#reveal").addEventListener("click", () => {
  practiceHint.textContent = `Case: ${scramble.hint ?? ""}`;
});
$("#times").addEventListener("click", (e) => {
  const id = (e.target as HTMLElement).closest<HTMLElement>("[data-del]")?.dataset.del;
  if (!id) return;
  const idx = solves().findIndex((s) => String(s.id) === id);
  if (idx < 0) return;
  const [removed] = solves().splice(idx, 1);
  offerUndo(db.active, idx, removed, idx + 1);
  save();
  renderAll();
});
$("#new-scramble").addEventListener("click", () => void showNextScramble(true));
$("#toggle-preview").addEventListener("click", (e) => {
  previewOn = !previewOn;
  const b = e.currentTarget as HTMLElement;
  b.setAttribute("aria-pressed", String(previewOn));
  b.textContent = previewOn ? "Hide preview" : "Show preview";
  $("#preview-wrap").hidden = !previewOn;
  void updatePreview();
});
$("#session").addEventListener("change", (e) => {
  db.active = (e.target as HTMLSelectElement).value;
  save();
  renderAll();
});
$("#new-session").addEventListener("click", async () => {
  const name = await promptDialog({
    title: "New session",
    label: "Name",
    value: `Session ${db.sessions.length + 1}`,
    confirm: "Create",
  });
  if (!name) return;
  const id = `s${Date.now()}`;
  db.sessions.push({ id, name });
  db.solves[id] = [];
  db.active = id;
  save();
  renderAll();
});
$("#del-session").addEventListener("click", async () => {
  if (db.sessions.length < 2)
    return void noticeDialog(
      "Keep one session",
      "You need at least one session. Use Clear session to remove its solves.",
    );
  const cur = db.sessions.find((s) => s.id === db.active)!;
  const ok = await confirmDialog({
    title: `Delete “${cur.name}”?`,
    message: `Its ${solves().length} solves will be removed. This cannot be undone.`,
    confirm: "Delete session",
    danger: true,
  });
  if (!ok) return;
  db.sessions = db.sessions.filter((s) => s.id !== db.active);
  delete db.solves[db.active];
  db.active = db.sessions[0].id;
  save();
  renderAll();
});
$("#clear").addEventListener("click", async () => {
  if (!solves().length) return;
  const ok = await confirmDialog({
    title: "Clear this session?",
    message: `All ${solves().length} solves will be removed. This cannot be undone.`,
    confirm: "Clear session",
    danger: true,
  });
  if (!ok) return;
  db.solves[db.active] = [];
  save();
  renderAll();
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
  const input = e.target as HTMLInputElement;
  const f = input.files?.[0];
  if (!f) return;
  try {
    db = importJSON(db, await f.text());
    save();
    renderAll();
  } catch (err) {
    await noticeDialog("Import failed", err instanceof Error ? err.message : "That file could not be read.");
  }
  input.value = "";
});

/* ---------- boot ---------- */
renderMode();
void (async () => {
  db = await loadDB();
  renderAll();
  prefetch();
  await showNextScramble();
})();
