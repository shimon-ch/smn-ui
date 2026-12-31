import { isPlainKey, isRtl } from "../aria/roving-focus.ts";
import { itemList } from "./item-list.ts";
import { startable, type Startable } from "./startable.ts";

export const TREE_TAG = "smn-tree";

/** 開け閉めする前に出る。断ると、要素は開け閉めしない */
export type TreeToggleEvent = CustomEvent<{ readonly value: string; readonly expanded: boolean }>;

declare global {
  interface HTMLElementTagNameMap {
    "smn-tree": TreeElement;
  }
  interface HTMLElementEventMap {
    treetoggle: TreeToggleEvent;
  }
}

/**
 * 中に置くもの: `role=treeitem`、`data-value`、`aria-level` を持つ要素。
 * 子を持つ項目には `aria-expanded` を付け、すぐ後ろに、子を入れた `data-tree-group` の要素を置く。
 * 閉じている間は、それに `hidden` を付ける。
 *
 * 項目の中に子を入れると、子の名前まで項目の名前に混ざる。隣に置き、深さは `aria-level` で伝える。
 *
 * - `selectable`、`multiple`: 1つか、いくつも選べる
 * - `defer`: `start()` を呼ぶまで属性を書き換えない
 */
export type TreeElement = Startable;

const ITEM = "[role=treeitem]";
const GROUP = "[data-tree-group]";

const groupOf = (item: Element): HTMLElement | null => {
  const next = item.nextElementSibling;
  return next instanceof HTMLElement && next.matches(GROUP) ? next : null;
};

const parentOf = (item: Element): HTMLElement | null => {
  const parent = item.closest(GROUP)?.previousElementSibling;
  return parent instanceof HTMLElement ? parent : null;
};

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(TREE_TAG)) return;

  customElements.define(
    TREE_TAG,
    class extends startable() implements TreeElement {
      setup(signal: AbortSignal): void {
        if (!this.hasAttribute("role")) this.setAttribute("role", "tree");
        if (this.hasAttribute("multiple")) this.ariaMultiSelectable = "true";

        this.addEventListener("keydown", this.#onKeyDown, { signal });
        this.addEventListener("click", this.#onClick, { signal });
        itemList(
          this,
          {
            all: () => [...this.querySelectorAll<HTMLElement>(ITEM)],
            isInner: (target) => target.closest("[data-toggle]") !== null,
            ownsEnter: () => !this.#selects,
          },
          signal,
        );
      }

      get #selects(): boolean {
        return this.hasAttribute("selectable") || this.hasAttribute("multiple");
      }

      #toggle(item: HTMLElement, expanded: boolean): void {
        if (item.ariaExpanded === null || item.ariaExpanded === String(expanded)) return;
        const event = new CustomEvent("treetoggle", {
          bubbles: true,
          cancelable: true,
          detail: { value: item.dataset["value"] ?? "", expanded },
        });
        if (!this.dispatchEvent(event)) return;
        item.ariaExpanded = String(expanded);
        const group = groupOf(item);
        if (group) group.hidden = !expanded;
      }

      #onClick = ({ target }: Event): void => {
        const item = target instanceof Element ? target.closest<HTMLElement>(ITEM) : null;
        if (!item || !(target instanceof Element)) return;
        // 選べない木では、行のどこを押しても開け閉めする
        if (this.#selects && !target.closest("[data-toggle]")) return;
        this.#toggle(item, item.ariaExpanded !== "true");
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        const { target } = event;
        if (!(target instanceof HTMLElement) || !target.matches(ITEM) || !isPlainKey(event)) return;
        const rtl = isRtl(this);
        const [open, close] = rtl ? ["ArrowLeft", "ArrowRight"] : ["ArrowRight", "ArrowLeft"];
        switch (event.key) {
          case open:
            event.preventDefault();
            if (target.ariaExpanded === "true") {
              groupOf(target)?.querySelector<HTMLElement>(ITEM)?.focus();
            } else this.#toggle(target, true);
            return;
          case close:
            event.preventDefault();
            if (target.ariaExpanded === "true") this.#toggle(target, false);
            else parentOf(target)?.focus();
            return;
          case "Enter":
            if (this.#selects) return;
            event.preventDefault();
            this.#toggle(target, target.ariaExpanded !== "true");
        }
      };
    },
  );
}

define();
