// cubing/twisty pulls in three.js, so it is only ever loaded through dynamic import().
import type { TwistyPlayer } from "cubing/twisty";

let twistyPromise: Promise<typeof import("cubing/twisty")> | null = null;
export const loadTwisty = () => (twistyPromise ??= import("cubing/twisty"));

export interface PlayerOptions {
  alg?: string;
  /** "end": the puzzle is solved after the alg, so the start shows the case. */
  anchor?: "start" | "end";
  visualization?: "3D" | "2D" | "experimental-2D-LL";
  stickering?: string;
  controls?: boolean;
  tempo?: number;
}

export async function createPlayer(opts: PlayerOptions = {}): Promise<TwistyPlayer> {
  const { TwistyPlayer } = await loadTwisty();
  const p = new TwistyPlayer({
    puzzle: "3x3x3",
    alg: opts.alg ?? "",
    experimentalSetupAnchor: opts.anchor ?? "end",
    visualization: opts.visualization ?? "3D",
    background: "none",
    hintFacelets: "none",
    controlPanel: opts.controls ? "bottom-row" : "none",
    tempoScale: opts.tempo ?? 1,
    experimentalStickering: (opts.stickering as never) ?? "full",
  });
  return p;
}

/**
 * Shows cases with yellow on top, the usual way to learn OLL, PLL and F2L. Rotating first and then
 * turning is the same as turning the alg's inverse after a z2, so the case is built on the yellow face.
 */
export const yellowTop = (alg: string) => `${alg.trim()} z2`.trim();

export function setPlayerAlg(p: TwistyPlayer, alg: string, yellow = true) {
  p.alg = yellow ? yellowTop(alg) : alg;
  p.experimentalSetupAnchor = "end";
  p.jumpToStart();
}

const FACE = ["#ffffff", "#ffd500", "#c41e3a", "#ff5800", "#009b48", "#0051ba"];
export function placeholderHTML(text = "Loading 3D cube…") {
  const cells = [0, 4, 2, 1, 5, 3, 2, 0, 4].map((c) => `<i style="background:${FACE[c]}"></i>`).join("");
  return `<div class="player-placeholder"><div class="cube-ph" aria-hidden="true">${cells}</div>${text}</div>`;
}

/**
 * Mounts one player when its host first becomes visible.
 * Keep to one 3D player per page: each one owns a WebGL context.
 */
export function mountWhenVisible(
  host: HTMLElement,
  opts: PlayerOptions,
  onReady?: (p: TwistyPlayer) => void,
): Promise<TwistyPlayer> {
  host.innerHTML = placeholderHTML();
  return new Promise((resolve) => {
    const start = async () => {
      const p = await createPlayer(opts);
      host.innerHTML = "";
      host.append(p);
      onReady?.(p);
      resolve(p);
    };
    if (!("IntersectionObserver" in window)) return void start();
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        void start();
      }
    });
    io.observe(host);
  });
}

/**
 * Thumbnails use the 2D SVG views: no WebGL, and only created once scrolled into view.
 */
let thumbObserver: IntersectionObserver | null = null;
const thumbJobs = new WeakMap<Element, () => void>();
export function lazyThumb(host: HTMLElement, alg: string, view: "LL" | "net" | "iso") {
  if (!thumbObserver) {
    thumbObserver = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          thumbObserver!.unobserve(e.target);
          thumbJobs.get(e.target)?.();
          thumbJobs.delete(e.target);
        }
      },
      { rootMargin: "240px" },
    );
  }
  thumbJobs.set(host, async () => {
    if (view === "iso") {
      const { isoThumb } = await import("./iso");
      host.innerHTML = await isoThumb(alg);
      return;
    }
    const p = await createPlayer({
      alg: yellowTop(alg),
      anchor: "end",
      visualization: view === "LL" ? "experimental-2D-LL" : "2D",
      stickering: "full",
      controls: false,
    });
    host.innerHTML = "";
    host.append(p);
  });
  thumbObserver.observe(host);
}
