import { hasOpened, interest } from "../aria/interest.ts";

export const TOOLTIP_TAG = "smn-tooltip";

/** 監視は文書に1つでよい。最初の要素がつながったら始め、最後の要素が外れたら止める */
const connected = new Set<object>();
let stop: AbortController | null = null;

function define(): void {
  // サーバーには customElements がない
  if (typeof customElements === "undefined" || customElements.get(TOOLTIP_TAG)) return;

  customElements.define(
    TOOLTIP_TAG,
    class extends HTMLElement {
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
        connected.add(this);
        if (stop) return;
        stop = new AbortController();
        interest(this.ownerDocument, stop.signal);
      }

      disconnectedCallback(): void {
        connected.delete(this);
        if (connected.size > 0) return;
        stop?.abort();
        stop = null;
      }
    },
  );
}

define();
