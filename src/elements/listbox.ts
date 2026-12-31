import { itemList } from "./item-list.ts";
import { startable, type Startable } from "./startable.ts";

export const LISTBOX_TAG = "smn-listbox";

declare global {
  interface HTMLElementTagNameMap {
    "smn-listbox": ListBoxElement;
  }
}

/**
 * 中に置くもの: `role=option` と `data-value` を持つ要素。
 *
 * - `selectable`: 1つを選べる
 * - `multiple`: いくつも選べる
 * - `defer`: `start()` を呼ぶまで属性を書き換えない
 */
export type ListBoxElement = Startable;

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(LISTBOX_TAG)) return;

  customElements.define(
    LISTBOX_TAG,
    class extends startable() implements ListBoxElement {
      setup(signal: AbortSignal): void {
        if (!this.hasAttribute("role")) this.setAttribute("role", "listbox");
        if (this.hasAttribute("multiple")) this.ariaMultiSelectable = "true";
        const all = () => [...this.querySelectorAll<HTMLElement>("[role=option]")];
        itemList(this, { all }, signal);
      }
    },
  );
}

define();
