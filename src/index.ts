import { initChrome, $ } from "./main";
import { createPlayer, placeholderHTML } from "./cube/player";

initChrome("home");

// The hero cube loads after the page is idle so it never blocks first paint.
const host = $("#hero-player");
host.innerHTML = placeholderHTML("Warming up the cube…");
const idle = (cb: () => void) => ("requestIdleCallback" in window ? requestIdleCallback(cb, { timeout: 1500 }) : setTimeout(cb, 300));
idle(async () => {
  const p = await createPlayer({ alg: "R U R' U R U2 R'", anchor: "end", controls: true });
  host.innerHTML = "";
  host.append(p);
});
