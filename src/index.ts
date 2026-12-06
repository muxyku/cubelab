import { initChrome, $ } from "./main";
import { createPlayer, placeholderHTML } from "./cube/player";

initChrome("home");

// The hero cube loads once the page is idle so first paint is never blocked.
// It scrambles itself, pauses, solves itself, pauses, and starts again. It shows no player buttons.
const host = $("#hero-player");
host.innerHTML = placeholderHTML("Loading cube");
const idle = (cb: () => void) =>
  "requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 300);

const FACES = ["U", "D", "F", "B", "L", "R"];
const AXIS: Record<string, number> = { U: 0, D: 0, F: 1, B: 1, L: 2, R: 2 };
const SUFFIX = ["", "'", "2"];

/** A short random move sequence. Two moves in a row never turn the same axis. */
function randomScramble(length = 16): string {
  const moves: string[] = [];
  let axis = -1;
  while (moves.length < length) {
    const face = FACES[Math.floor(Math.random() * FACES.length)];
    if (AXIS[face] === axis) continue;
    axis = AXIS[face];
    moves.push(face + SUFFIX[Math.floor(Math.random() * SUFFIX.length)]);
  }
  return moves.join(" ");
}

idle(async () => {
  const [p, { Alg }] = await Promise.all([createPlayer({ anchor: "start", controls: false }), import("cubing/alg")]);
  host.innerHTML = "";
  host.append(p);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  let phase: "scramble" | "solve" = "scramble";
  let scramble = "";
  let timer = 0;
  const run = (setup: string, alg: string, tempo: number) => {
    p.experimentalSetupAlg = setup;
    p.alg = alg;
    p.tempoScale = tempo;
    p.jumpToStart();
    p.play();
  };
  const begin = () => {
    phase = "scramble";
    scramble = randomScramble();
    run("", scramble, 3);
  };
  p.experimentalModel.detailedTimelineInfo.addFreshListener(({ atEnd, atStart }) => {
    if (!atEnd || atStart) return;
    clearTimeout(timer);
    if (phase === "scramble") {
      timer = window.setTimeout(() => {
        phase = "solve";
        run(scramble, new Alg(scramble).invert().toString(), 2.2);
      }, 1200);
    } else {
      timer = window.setTimeout(begin, 2500);
    }
  });
  setTimeout(begin, 800);
});
