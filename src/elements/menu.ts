import { isPlainKey, nextIndex } from "../aria/roving-focus.ts";
import { findByPrefix } from "../aria/typeahead.ts";

export const MENU_TAG = "smn-menu";

const ITEM = "[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]";
const TYPEAHEAD_LIFETIME = 700;

/**
 * 自分が popover になる。`popovertarget` で指したボタンが開く。
 * 中に置くもの: `<button role="menuitem" tabindex="-1">`。
 */
function define(): void {
  if (typeof customElements === "undefined" || customElements.get(MENU_TAG)) return;

  customElements.define(
    MENU_TAG,
    class extends HTMLElement {
      #stop: AbortController | null = null;
      #trigger: HTMLElement | null = null;
      #enter: "first" | "last" | null = null;
      #typed = "";
      #typedTimer = 0;

      connectedCallback(): void {
        if (!this.hasAttribute("popover")) this.setAttribute("popover", "auto");
        if (!this.hasAttribute("role")) this.setAttribute("role", "menu");
        if (!this.hasAttribute("tabindex")) this.setAttribute("tabindex", "-1");
        this.#stop = new AbortController();
        const { signal } = this.#stop;
        const doc = this.ownerDocument;
        doc.addEventListener("click", this.#onTriggerClick, { signal, capture: true });
        doc.addEventListener("keydown", this.#onTriggerKeyDown, { signal });
        this.addEventListener("beforetoggle", this.#onBeforeToggle, { signal });
        this.addEventListener("toggle", this.#onToggle, { signal });
        this.addEventListener("keydown", this.#onKeyDown, { signal });
        this.addEventListener("click", this.#onDisabledClick, { signal, capture: true });
        this.addEventListener("click", this.#onClick, { signal });
        this.addEventListener("pointermove", this.#onPointerMove, { signal });
        this.addEventListener("pointerleave", this.#onPointerLeave, { signal });
      }

      disconnectedCallback(): void {
        this.#stop?.abort();
        this.#stop = null;
        clearTimeout(this.#typedTimer);
      }

      #items(): HTMLElement[] {
        return [...this.querySelectorAll<HTMLElement>(ITEM)].filter((item) =>
          item.checkVisibility(),
        );
      }

      #itemAt(target: EventTarget | null): HTMLElement | null {
        return target instanceof Element ? target.closest<HTMLElement>(ITEM) : null;
      }

      #triggerAt(target: EventTarget | null): HTMLElement | null {
        if (!(target instanceof Element) || this.id === "") return null;
        return target.closest<HTMLElement>(`[popovertarget="${CSS.escape(this.id)}"]`);
      }

      #onTriggerClick = (event: MouseEvent): void => {
        const trigger = this.#triggerAt(event.target);
        if (!trigger) return;
        this.#trigger = trigger;
        // キーボードと支援技術で押すと detail は 0。読み進める場所が要るので、項目まで入る
        if (event.detail === 0) this.#enter ??= "first";
        else this.#enter = null;
      };

      #onTriggerKeyDown = (event: KeyboardEvent): void => {
        const trigger = this.#triggerAt(event.target);
        if (!trigger || !isPlainKey(event)) return;
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
        event.preventDefault();
        this.#enter = event.key === "ArrowDown" ? "first" : "last";
        // showPopover で開くと、ボタンを基準に置けないブラウザがある
        if (this.matches(":popover-open")) this.#focusEntry();
        else trigger.click();
      };

      #focusEntry(): void {
        const items = this.#items();
        const item = this.#enter === "last" ? items.at(-1) : items[0];
        if (this.#enter && item) item.focus();
        else this.focus({ preventScroll: true });
        this.#enter = null;
      }

      #onToggle = (event: ToggleEvent): void => {
        if (event.target === this && event.newState === "open") this.#focusEntry();
      };

      /** ボタンを押してもフォーカスしない Safari では、戻る先をブラウザが覚えていない */
      #onBeforeToggle = (event: ToggleEvent): void => {
        if (event.target !== this || event.newState === "open") return;
        this.#typed = "";
        if (this.contains(this.ownerDocument.activeElement)) this.#trigger?.focus();
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        if (event.isComposing) return;
        if (event.key === "Tab") {
          // 閉じるとボタンへ戻り、そこから次へ移る
          this.hidePopover();
          return;
        }
        if (!isPlainKey(event)) return;
        const items = this.#items();
        const index = items.findIndex((item) => item === event.target);
        // 打っている途中の空白は、名前の一部
        const typing = event.key.length === 1 && (event.key !== " " || this.#typed !== "");
        const to = typing
          ? this.#find(event.key, items, index)
          : nextIndex(event.key, index, items.length, { axis: "block", wrap: true, rtl: false });
        if (to === null) return;
        event.preventDefault();
        items[to]?.focus();
      };

      #find(key: string, items: readonly HTMLElement[], index: number): number {
        this.#typed += key;
        clearTimeout(this.#typedTimer);
        this.#typedTimer = window.setTimeout(() => {
          this.#typed = "";
        }, TYPEAHEAD_LIFETIME);
        const labels = items.map((item) => item.textContent);
        return findByPrefix(labels, this.#typed, index);
      }

      #onDisabledClick = (event: Event): void => {
        if (this.#itemAt(event.target)?.ariaDisabled !== "true") return;
        event.preventDefault();
        event.stopImmediatePropagation();
      };

      #onClick = (event: Event): void => {
        const item = this.#itemAt(event.target);
        // いくつも選べる項目は、続けて選べるように閉じない
        if (item && item.role !== "menuitemcheckbox") this.hidePopover();
      };

      #onPointerMove = (event: PointerEvent): void => {
        if (event.pointerType === "touch") return;
        const item = this.#itemAt(event.target);
        if (item && item !== this.ownerDocument.activeElement) item.focus({ preventScroll: true });
      };

      #onPointerLeave = (event: PointerEvent): void => {
        if (event.pointerType !== "touch" && this.matches(":popover-open")) {
          this.focus({ preventScroll: true });
        }
      };
    },
  );
}

define();
