import { isAvailable, isPlainKey, isRtl, nextIndex, rovingFocus } from "../aria/roving-focus.ts";
import { MENU_ITEM, MENU_TAG, openByPointer, submenuOf } from "./menu.ts";

export const MENUBAR_TAG = "smn-menubar";

/** `defer` を付けると、`start()` を呼ぶまで属性を書き換えない */
export interface MenubarElement extends HTMLElement {
  start(): void;
  stop(): void;
}

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(MENUBAR_TAG)) return;

  customElements.define(
    MENUBAR_TAG,
    class extends HTMLElement implements MenubarElement {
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
        if (!this.hasAttribute("role")) this.setAttribute("role", "menubar");
        const sync = rovingFocus(
          this,
          { items: this.#items, axis: "inline", wrap: true, onMove: this.#follow },
          signal,
        );
        const observer = new MutationObserver(sync);
        observer.observe(this, { childList: true, subtree: true, attributeFilter: ["hidden"] });
        signal.addEventListener("abort", () => observer.disconnect(), { once: true });
        this.addEventListener("keydown", this.#onMenuKeyDown, { signal });
        this.addEventListener("pointermove", this.#onPointerMove, { signal });
      }

      stop(): void {
        this.#started = false;
        this.disconnectedCallback();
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
