import { itemList } from "./item-list.ts";

export const LISTBOX_TAG = "smn-listbox";

/**
 * 中に置くもの: `role=option` と `data-value` を持つ要素。
 *
 * - `selectable`: 1つを選べる
 * - `multiple`: いくつも選べる
 * - `defer`: `start()` を呼ぶまで属性を書き換えない
 */
export interface ListBoxElement extends HTMLElement {
  start(): void;
  stop(): void;
}

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(LISTBOX_TAG)) return;

  customElements.define(
    LISTBOX_TAG,
    class extends HTMLElement implements ListBoxElement {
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
        if (!this.hasAttribute("role")) this.setAttribute("role", "listbox");
        if (this.hasAttribute("multiple")) this.ariaMultiSelectable = "true";
        const items = () =>
          [...this.querySelectorAll<HTMLElement>("[role=option]")].filter((item) =>
            item.checkVisibility(),
          );
        itemList(this, { items }, this.#stop.signal);
      }

      stop(): void {
        this.#started = false;
        this.disconnectedCallback();
      }
    },
  );
}

define();
