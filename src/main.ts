const NAV: [string, string, string][] = [
  ["learn", "learn.html", "Learn"],
  ["algs", "algs.html", "Algorithms"],
  ["timer", "timer.html", "Timer"],
];

export const FACE = ["#ffffff", "#ffd500", "#c41e3a", "#ff5800", "#009b48", "#0051ba"];

const ICON =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>';

function setTheme(t: "light" | "dark") {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem("cubelab-theme", t);
  } catch {
    /* storage unavailable */
  }
}

/** Light is the default. A saved choice wins; the system setting is not used. */
export function initChrome(active: string) {
  const main = document.querySelector("main");
  if (main) main.id = "main";

  const skip = document.createElement("a");
  skip.className = "skip";
  skip.href = "#main";
  skip.textContent = "Skip to content";
  document.body.prepend(skip);

  const header = document.createElement("header");
  header.className = "site-header";
  const pattern = [0, 2, 4, 1, 5, 3, 0, 1, 2];
  const logo = pattern.map((c) => `<i style="background:${FACE[c]}"></i>`).join("");
  header.innerHTML = `
    <div class="inner">
      <a class="brand" href="index.html"><span class="logo" aria-hidden="true">${logo}</span><span class="word">CubeLab</span></a>
      <nav aria-label="Main">
        ${NAV.map(([id, href, label]) => `<a href="${href}" data-page="${id}" ${id === active ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
        <button class="icon-btn" id="theme-btn" aria-label="Switch between light and dark" title="Switch between light and dark">${ICON}</button>
      </nav>
    </div>`;
  skip.after(header);
  header.querySelector<HTMLButtonElement>("#theme-btn")!.addEventListener("click", () => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <p>Ranks from the <a href="https://www.worldcubeassociation.org/results/rankings/333/average">World Cube Association</a>. Cube and scrambles by <a href="https://js.cubing.net/cubing/">cubing.js</a>.</p>
    <p>More algorithms on the <a href="https://www.speedsolving.com/wiki/index.php/AlgDatabase">Speedsolving wiki</a>.</p>`;
  const letters = document.createElement("button");
  letters.className = "btn quiet small";
  const on = localStorage.getItem("cubelab-letters") === "1";
  letters.textContent = on ? "Hide colour letters" : "Show colour letters";
  letters.setAttribute("aria-pressed", String(on));
  letters.addEventListener("click", () => {
    localStorage.setItem("cubelab-letters", on ? "0" : "1");
    location.reload();
  });
  footer.append(letters);
  document.body.append(footer);
}

export const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
