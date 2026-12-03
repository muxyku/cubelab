import "./styles/main.css";

const NAV: [string, string, string][] = [
  ["learn", "learn.html", "Learn"],
  ["algs", "algs.html", "Algorithms"],
  ["solvers", "solvers.html", "Solvers"],
  ["timer", "timer.html", "Timer"],
];

const FACE = ["#ffffff", "#ffd500", "#c41e3a", "#ff5800", "#009b48", "#0051ba"];

function applyTheme(t: "light" | "dark") {
  document.documentElement.dataset.theme = t;
  localStorage.setItem("cubelab-theme", t);
}

export function initChrome(active: string) {
  const saved = localStorage.getItem("cubelab-theme");
  const prefers = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  applyTheme((saved as "light" | "dark") ?? prefers);

  const header = document.createElement("header");
  header.className = "site-header";
  const logo = Array.from({ length: 9 }, (_, i) => `<i style="background:${FACE[[0, 2, 4, 1, 5, 3, 0, 1, 2][i]]}"></i>`).join("");
  header.innerHTML = `
    <div class="inner">
      <a class="brand" href="index.html"><span class="logo" aria-hidden="true">${logo}</span>CubeLab</a>
      <nav aria-label="Main">
        ${NAV.map(([id, href, label]) => `<a href="${href}" ${id === active ? 'aria-current="page"' : ""}>${label}</a>`).join("")}
        <button class="icon-btn" id="theme-btn" aria-label="Toggle dark mode" title="Toggle dark mode">◐</button>
      </nav>
    </div>`;
  document.body.prepend(header);
  header.querySelector<HTMLButtonElement>("#theme-btn")!.addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <p>Ranks come from the official <a href="https://www.worldcubeassociation.org/results/rankings/333/average">WCA results</a> and refresh daily. Which method a solver uses comes from public sources linked on each profile; the WCA does not record it.</p>
    <p>3D cube and scrambles by <a href="https://js.cubing.net/cubing/">cubing.js</a>. Algorithms are standard community notation; for alternatives see <a href="https://www.speedsolving.com/wiki/index.php/AlgDatabase">the Speedsolving wiki</a> and <a href="https://www.rubiks.com">rubiks.com</a>.</p>`;
  document.body.append(footer);
}

export const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
export { FACE };
