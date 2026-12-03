import { initChrome, $ } from "./main";
import { createPlayer, placeholderHTML } from "./cube/player";

initChrome("home");

// The hero cube loads once the page is idle so first paint is never blocked.
// It shows no player buttons and replays the algorithm every few seconds.
const host = $("#hero-player");
host.innerHTML = placeholderHTML("Loading cube");
const idle = (cb: () => void) =>
  "requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 300);

idle(async () => {
  const p = await createPlayer({ alg: "R U R' U R U2 R'", anchor: "end", controls: false });
  host.innerHTML = "";
  host.append(p);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const replay = () => {
    if (document.hidden) return;
    p.jumpToStart();
    setTimeout(() => p.play(), 2000); // show the case still first
  };
  setTimeout(replay, 600);
  setInterval(replay, 7000);
});
