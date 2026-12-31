import { observe } from "../aria/observe.ts";
import { FOCUSABLE, isAvailable, rovingFocus } from "../aria/roving-focus.ts";
import { startable, type Startable } from "./startable.ts";

export const TOOLBAR_TAG = "smn-toolbar";

declare global {
  interface HTMLElementTagNameMap {
    "smn-toolbar": ToolbarElement;
  }
}

/** `defer` を付けると、`start()` を呼ぶまで属性を書き換えない */
export type ToolbarElement = Startable;

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(TOOLBAR_TAG)) return;

  customElements.define(
    TOOLBAR_TAG,
    class extends startable() implements ToolbarElement {
      setup(signal: AbortSignal): void {
        if (!this.hasAttribute("role")) this.setAttribute("role", "toolbar");
        const items = () =>
          [...this.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
            // 中のボタンが開く Popover と Dialog の中身は、別の場所として扱う
            (item) => isAvailable(item) && !this.#isInOverlay(item),
          );
        const sync = rovingFocus(this, { items, axis: "inline", wrap: false }, signal);
        const changes = {
          childList: true,
          subtree: true,
          attributeFilter: ["disabled", "hidden"],
        };
        observe(this, changes, sync, signal);
      }

      #isInOverlay(item: Element): boolean {
        const overlay = item.closest("[popover], dialog");
        return overlay !== null && this.contains(overlay);
      }
    },
  );
}

define();
