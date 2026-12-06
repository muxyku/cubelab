import { esc } from "../main";

interface Base {
  title: string;
  message?: string;
  confirm: string;
  danger?: boolean;
}

function open(html: string): HTMLDialogElement {
  const d = document.createElement("dialog");
  d.innerHTML = html;
  document.body.append(d);
  d.addEventListener("close", () => d.remove());
  d.showModal();
  return d;
}

/** Accessible replacement for window.confirm. Resolves true only on the confirm button. */
export function confirmDialog(o: Base): Promise<boolean> {
  return new Promise((resolve) => {
    const d = open(`<form method="dialog">
      <h2>${esc(o.title)}</h2>${o.message ? `<p class="muted">${esc(o.message)}</p>` : ""}
      <div class="row"><button class="btn" value="cancel">Cancel</button>
      <button class="btn primary ${o.danger ? "danger" : ""}" value="ok" autofocus>${esc(o.confirm)}</button></div></form>`);
    d.addEventListener("close", () => resolve(d.returnValue === "ok"));
  });
}

/** Accessible replacement for window.prompt. Resolves the trimmed text or null. */
export function promptDialog(o: Base & { label: string; value: string }): Promise<string | null> {
  return new Promise((resolve) => {
    const d = open(`<form method="dialog">
      <h2>${esc(o.title)}</h2>
      <label class="small muted" for="dlg-input">${esc(o.label)}</label>
      <input type="text" id="dlg-input" value="${esc(o.value)}" maxlength="40" autocomplete="off" />
      <div class="row"><button class="btn" value="cancel" formnovalidate>Cancel</button>
      <button class="btn primary" value="ok">${esc(o.confirm)}</button></div></form>`);
    const input = d.querySelector<HTMLInputElement>("#dlg-input")!;
    input.select();
    d.addEventListener("close", () => {
      const v = input.value.trim();
      resolve(d.returnValue === "ok" && v ? v : null);
    });
  });
}

/** Accessible replacement for window.alert. */
export function noticeDialog(title: string, message: string): Promise<void> {
  return new Promise((resolve) => {
    const d = open(`<form method="dialog"><h2>${esc(title)}</h2><p class="muted">${esc(message)}</p>
      <div class="row"><button class="btn primary" value="ok" autofocus>Close</button></div></form>`);
    d.addEventListener("close", () => resolve());
  });
}
