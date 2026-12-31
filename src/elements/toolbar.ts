import { FOCUSABLE, isAvailable, rovingFocus } from "../aria/roving-focus.ts";

export const TOOLBAR_TAG = "smn-toolbar";

/** `defer` を付けると、`start()` を呼ぶまで属性を書き換えない */
export interface ToolbarElement extends HTMLElement {
  start(): void;
  stop(): void;
}

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(TOOLBAR_TAG)) return;

  customElements.define(
    TOOLBAR_TAG,
    class extends HTMLElement implements ToolbarElement {
      #stop: AbortController | null = null;
      #started = false;

      connectedCallback(): void {
        if (this.#started || !this.hasAttribute("defer")) this.start();
      }

      disconnectedCallback(): void {
        this.#stop?.abort();
        this.#stop = null;
      }

      start(): void {
        this.#started = true;
        if (this.#stop || !this.isConnected) return;
        this.#stop = new AbortController();
        const { signal } = this.#stop;
        if (!this.hasAttribute("role")) this.setAttribute("role", "toolbar");
        const items = () =>
          [...this.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
            // 中のボタンが開く Popover と Dialog の中身は、別の場所として扱う
            (item) => isAvailable(item) && !this.#isInOverlay(item),
          );
        const sync = rovingFocus(this, { items, axis: "inline", wrap: false }, signal);
        const observer = new MutationObserver(sync);
        observer.observe(this, {
          childList: true,
          subtree: true,
          attributeFilter: ["disabled", "hidden"],
        });
        signal.addEventListener("abort", () => observer.disconnect(), { once: true });
      }

      stop(): void {
        this.#started = false;
        this.disconnectedCallback();
      }

      #isInOverlay(item: Element): boolean {
        const overlay = item.closest("[popover], dialog");
        return overlay !== null && this.contains(overlay);
      }
    },
  );
}

define();
