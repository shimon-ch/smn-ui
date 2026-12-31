import { isPlainKey, isRtl, nextIndex } from "../aria/roving-focus.ts";
import { findByPrefix } from "../aria/typeahead.ts";

export const MENU_TAG = "smn-menu";

export const MENU_ITEM = "[role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]";
const TYPEAHEAD_LIFETIME = 700;
/** 通りすぎただけでは開かず、斜めに動いて中へ入る間は閉じない長さ */
const HOVER_DELAY = 250;

/** 項目が開くメニュー。なければ `null` */
export function submenuOf(item: HTMLElement): HTMLElement | null {
  const id = item.getAttribute("popovertarget");
  const menu = id === null ? null : item.ownerDocument.getElementById(id);
  return menu?.localName === MENU_TAG ? menu : null;
}

/** フォーカスを動かさずに開く。`click()` は `detail` が 0 になり、キーボードで押したものと区別できない */
export function openByPointer(item: HTMLElement): void {
  item.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
}

/**
 * 自分が popover になる。`popovertarget` で指したボタンが開く。
 * 中に置くもの: `<button role="menuitem" tabindex="-1">`。
 * さらに開くものは、その項目の `popovertarget` で指し、同じ親の中に置く。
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
      #hovered: HTMLElement | null = null;
      #hoverTimer = 0;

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
        clearTimeout(this.#hoverTimer);
      }

      /** 入っている Menu か MenuBar */
      get #parent(): HTMLElement | null {
        return this.parentElement?.closest<HTMLElement>(`${MENU_TAG}, [role=menubar]`) ?? null;
      }

      #items(): HTMLElement[] {
        return [...this.querySelectorAll<HTMLElement>(MENU_ITEM)].filter(
          (item) => item.closest(MENU_TAG) === this && item.checkVisibility(),
        );
      }

      #itemAt(target: EventTarget | null): HTMLElement | null {
        return target instanceof Element ? target.closest<HTMLElement>(MENU_ITEM) : null;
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
        // 乗せて開いたものを続けて押したとき、閉じない
        const again = this.matches(":popover-open") && this.#parent?.localName === MENU_TAG;
        if (!again || (event instanceof PointerEvent && event.pointerType === "touch")) return;
        event.preventDefault();
        if (this.#enter) this.#focusEntry();
      };

      #onTriggerKeyDown = (event: KeyboardEvent): void => {
        const trigger = this.#triggerAt(event.target);
        if (!trigger || !isPlainKey(event) || this.#parent?.localName === MENU_TAG) return;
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
        // 親がある間は、開いた項目に残る。隣の項目へそのまま移れる
        else (this.#parent ? this.#trigger : this)?.focus({ preventScroll: true });
        this.#enter = null;
      }

      #onToggle = (event: ToggleEvent): void => {
        // toggle は遅れて届く。続けて押したキーで、もう中に入っていることがある
        const inside = this.contains(this.ownerDocument.activeElement);
        if (event.target === this && event.newState === "open" && !inside) this.#focusEntry();
      };

      /** ボタンを押してもフォーカスしない Safari では、戻る先をブラウザが覚えていない */
      #onBeforeToggle = (event: ToggleEvent): void => {
        if (event.target !== this || event.newState === "open") return;
        this.#typed = "";
        this.#hover(null);
        if (this.contains(this.ownerDocument.activeElement)) this.#trigger?.focus();
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        if (event.isComposing) return;
        if (event.key === "Tab") {
          // 閉じるとボタンへ戻り、そこから次へ移る
          this.hidePopover();
          return;
        }
        const { target } = event;
        if (!isPlainKey(event) || !(target instanceof HTMLElement)) return;
        if (target.closest(MENU_TAG) !== this) return;
        const [back, forward] = isRtl(this)
          ? ["ArrowRight", "ArrowLeft"]
          : ["ArrowLeft", "ArrowRight"];
        if (event.key === forward && submenuOf(target)) {
          event.preventDefault();
          target.click();
          return;
        }
        if (event.key === back && this.#parent?.localName === MENU_TAG) {
          event.preventDefault();
          this.hidePopover();
          return;
        }
        const items = this.#items();
        const index = items.findIndex((item) => item === target);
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
        if (item && item.role !== "menuitemcheckbox" && !submenuOf(item)) this.hidePopover();
      };

      #onPointerMove = (event: PointerEvent): void => {
        if (event.pointerType === "touch") return;
        const item = this.#itemAt(event.target);
        if (item?.closest(MENU_TAG) !== this) {
          // 中のメニューに入った。閉じるのをやめる
          this.#hover(null);
          return;
        }
        if (item !== this.ownerDocument.activeElement) item.focus({ preventScroll: true });
        if (item !== this.#hovered) this.#hover(item);
      };

      #hover(item: HTMLElement | null): void {
        clearTimeout(this.#hoverTimer);
        this.#hovered = item;
        if (!item) return;
        this.#hoverTimer = window.setTimeout(() => {
          const menu = submenuOf(item);
          if (menu?.matches(":popover-open")) return;
          for (const other of this.#items()) submenuOf(other)?.hidePopover();
          if (menu && item.ariaDisabled !== "true") openByPointer(item);
        }, HOVER_DELAY);
      }

      #onPointerLeave = (event: PointerEvent): void => {
        this.#hover(null);
        if (event.pointerType !== "touch" && this.matches(":popover-open")) {
          this.focus({ preventScroll: true });
        }
      };
    },
  );
}

define();
