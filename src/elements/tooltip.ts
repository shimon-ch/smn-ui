import { hasOpened, interest } from "../aria/interest.ts";

export const TOOLTIP_TAG = "smn-tooltip";

declare global {
  interface HTMLElementTagNameMap {
    "smn-tooltip": HTMLElement;
  }
}

function define(): void {
  // サーバーには customElements がない
  if (typeof customElements === "undefined" || customElements.get(TOOLTIP_TAG)) return;

  customElements.define(
    TOOLTIP_TAG,
    class extends HTMLElement {
      #stop: AbortController | null = null;

      constructor() {
        super();
        // ブラウザが自分で開くときの合図。Chromium だけが出す
        this.addEventListener("interest", (event) => {
          if ("source" in event && hasOpened(event.source)) event.preventDefault();
        });
      }

      connectedCallback(): void {
        if (!this.hasAttribute("popover")) this.setAttribute("popover", "hint");
        if (!this.hasAttribute("role")) this.setAttribute("role", "tooltip");
        this.#stop = new AbortController();
        interest(this.ownerDocument, this.#stop.signal);
      }

      disconnectedCallback(): void {
        this.#stop?.abort();
      }
    },
  );
}

define();
