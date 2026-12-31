import { keepFocus } from "../aria/keep-focus.ts";
import { observe } from "../aria/observe.ts";
import { isAvailable, isPlainKey, rovingFocus } from "../aria/roving-focus.ts";
import { startable, type Startable } from "./startable.ts";

export const TAG_GROUP_TAG = "smn-tag-group";

/** 札を外そうとしたときに出る。外すのは使う側 */
export type TagRemoveEvent = CustomEvent<{ readonly value: string }>;

declare global {
  interface HTMLElementTagNameMap {
    "smn-tag-group": TagGroupElement;
  }
  interface HTMLElementEventMap {
    tagremove: TagRemoveEvent;
  }
}

/**
 * 中に置くもの: `button[data-remove]`。値は `value` に書く。
 *
 * `defer` を付けると、`start()` を呼ぶまで属性を書き換えない
 */
export type TagGroupElement = Startable;

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(TAG_GROUP_TAG)) return;

  customElements.define(
    TAG_GROUP_TAG,
    class extends startable() implements TagGroupElement {
      setup(signal: AbortSignal): void {
        const items = () =>
          [...this.querySelectorAll<HTMLButtonElement>("button[data-remove]")].filter(isAvailable);

        this.addEventListener("click", this.#onClick, { signal });
        this.addEventListener("keydown", this.#onKeyDown, { signal });
        const sync = rovingFocus(this, { items, axis: "inline", wrap: false }, signal);
        keepFocus(this, items, () => this.#next(), signal);
        observe(this, { childList: true, subtree: true }, sync, signal);
      }

      /** 札がなくなったときに移る先。`empty-focus` に書いた `id` の要素か、自分 */
      #next(): HTMLElement {
        const next = this.ownerDocument.getElementById(this.getAttribute("empty-focus") ?? "");
        if (next) return next;
        this.tabIndex = -1;
        return this;
      }

      #remove(target: EventTarget | null): boolean {
        const button =
          target instanceof Element
            ? target.closest<HTMLButtonElement>("button[data-remove]")
            : null;
        if (!button) return false;
        const { value } = button;
        this.dispatchEvent(new CustomEvent("tagremove", { bubbles: true, detail: { value } }));
        return true;
      }

      #onClick = ({ target }: Event): void => {
        // Safari は、押してもボタンへフォーカスしない。外した後に移る先を、押したボタンから決める
        if (target instanceof Element) target.closest<HTMLElement>("button[data-remove]")?.focus();
        this.#remove(target);
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        if (!isPlainKey(event) || (event.key !== "Delete" && event.key !== "Backspace")) return;
        if (this.#remove(event.target)) event.preventDefault();
      };
    },
  );
}

define();
