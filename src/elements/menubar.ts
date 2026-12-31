import { observe } from "../aria/observe.ts";
import { isAvailable, isPlainKey, isRtl, nextIndex, rovingFocus } from "../aria/roving-focus.ts";
import { MENU_ITEM, MENU_TAG, openByPointer, submenuOf } from "./menu.ts";
import { startable, type Startable } from "./startable.ts";

export const MENUBAR_TAG = "smn-menubar";

declare global {
  interface HTMLElementTagNameMap {
    "smn-menubar": MenubarElement;
  }
}

/** `defer` を付けると、`start()` を呼ぶまで属性を書き換えない */
export type MenubarElement = Startable;

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(MENUBAR_TAG)) return;

  customElements.define(
    MENUBAR_TAG,
    class extends startable() implements MenubarElement {
      setup(signal: AbortSignal): void {
        if (!this.hasAttribute("role")) this.setAttribute("role", "menubar");
        const sync = rovingFocus(
          this,
          { items: this.#items, axis: "inline", wrap: true, onMove: this.#follow },
          signal,
        );
        observe(
          this,
          { childList: true, subtree: true, attributeFilter: ["hidden"] },
          sync,
          signal,
        );
        this.addEventListener("keydown", this.#onMenuKeyDown, { signal });
        this.addEventListener("pointermove", this.#onPointerMove, { signal });
      }

      #items = (): HTMLElement[] =>
        [...this.querySelectorAll<HTMLElement>(MENU_ITEM)].filter(
          (item) => !item.closest(MENU_TAG) && isAvailable(item),
        );

      #opened = (): HTMLElement | undefined =>
        this.#items().find((item) => submenuOf(item)?.matches(":popover-open"));

      /** どれかが開いている間は、移った先を続けて開く */
      #follow = (item: HTMLElement): void => {
        const opened = this.#opened();
        if (!opened || opened === item) return;
        if (submenuOf(item) && item.ariaDisabled !== "true") openByPointer(item);
        else submenuOf(opened)?.hidePopover();
      };

      /** メニューの中で使われなかった左右の矢印は、隣のメニューへ移る */
      #onMenuKeyDown = (event: KeyboardEvent): void => {
        const inMenu = event.target instanceof Element && event.target.closest(MENU_TAG);
        if (!inMenu || event.defaultPrevented || !isPlainKey(event)) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        const items = this.#items();
        const index = items.findIndex((item) => item === this.#opened());
        const to = nextIndex(event.key, index, items.length, {
          axis: "inline",
          wrap: true,
          rtl: isRtl(this),
        });
        const item = to === null ? undefined : items[to];
        if (!item) return;
        event.preventDefault();
        item.focus();
        this.#follow(item);
      };

      #onPointerMove = (event: PointerEvent): void => {
        if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
        const at = event.target.closest(MENU_ITEM);
        const item = this.#items().find((other) => other === at);
        const opened = this.#opened();
        if (!item || !opened || opened === item) return;
        item.focus({ preventScroll: true });
        this.#follow(item);
      };
    },
  );
}

define();
