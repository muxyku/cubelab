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
  const link = (href: string, label: string) => `<li><a href="${href}">${label}</a></li>`;
  footer.innerHTML = `
    <div class="inner">
      <div class="footer-brand">
        <a class="brand" href="index.html"><span class="logo" aria-hidden="true">${logo}</span><span class="word">CubeLab</span></a>
        <p>Learn to solve the 3x3 cube, find algorithms and time your solves.</p>
      </div>
      <div class="footer-col">
        <h2>Pages</h2>
        <ul>
          ${link("index.html", "Home")}
          ${NAV.map(([, href, label]) => link(href, label)).join("")}
        </ul>
      </div>
      <div class="footer-col">
        <h2>Sources</h2>
        <ul>
          ${link("https://www.worldcubeassociation.org/results/rankings/333/average", "WCA rankings")}
          ${link("https://js.cubing.net/cubing/", "cubing.js")}
          ${link("https://www.speedsolving.com/wiki/index.php/AlgDatabase", "Speedsolving wiki")}
        </ul>
      </div>
      <div class="footer-col">
        <h2>Settings</h2>
        <div class="footer-settings"></div>
      </div>
    </div>
    <div class="inner footer-bottom">
      <p>Made by Max.</p>
      <p>&copy; ${new Date().getFullYear()} CubeLab. <a href="https://github.com/muxyku/cubelab">Source on GitHub</a> under the <a href="https://github.com/muxyku/cubelab/blob/main/LICENSE">MIT License</a>.</p>
    </div>`;
  const letters = document.createElement("button");
  letters.className = "btn quiet small";
  const on = localStorage.getItem("cubelab-letters") === "1";
  letters.textContent = on ? "Hide colour letters" : "Show colour letters";
  letters.setAttribute("aria-pressed", String(on));
  letters.addEventListener("click", () => {
    localStorage.setItem("cubelab-letters", on ? "0" : "1");
    location.reload();
  });
  footer.querySelector(".footer-settings")!.append(letters);
  document.body.append(footer);
}

export const $ = <T extends HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel)!;
export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
