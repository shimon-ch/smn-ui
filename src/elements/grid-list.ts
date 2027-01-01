import { observe } from "../aria/observe.ts";
import { FOCUSABLE, isAvailable, isPlainKey, isRtl, nextIndex } from "../aria/roving-focus.ts";
import { itemList } from "./item-list.ts";
import { startable, type Startable } from "./startable.ts";

export const GRID_LIST_TAG = "smn-grid-list";

/** Enter か、選べない一覧で行を押したときに出る */
export type ItemActionEvent = CustomEvent<{ readonly value: string }>;

declare global {
  interface HTMLElementTagNameMap {
    "smn-grid-list": GridListElement;
  }
  interface HTMLElementEventMap {
    itemaction: ItemActionEvent;
  }
}

/**
 * 中に置くもの: `role=row` と `data-value` を持つ要素。その中に `role=gridcell`。
 *
 * - `selectable`、`multiple`: 1つか、いくつも選べる
 * - `actionable`: Enter で `itemaction` を出す
 * - `defer`: `start()` を呼ぶまで属性を書き換えない
 */
export type GridListElement = Startable;

/** 行の中から開いた Menu や Popover の中か。手前に出ていても、DOM では行の中にある */
function inLayer(target: EventTarget | null, row: HTMLElement): boolean {
  const layer = target instanceof Element && target.closest("[popover], dialog");
  return layer instanceof Element && row.contains(layer);
}

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(GRID_LIST_TAG)) return;

  customElements.define(
    GRID_LIST_TAG,
    class extends startable() implements GridListElement {
      setup(signal: AbortSignal): void {
        if (!this.hasAttribute("role")) this.setAttribute("role", "grid");
        if (this.hasAttribute("multiple")) this.ariaMultiSelectable = "true";

        this.addEventListener("keydown", this.#onKeyDown, { signal });
        this.addEventListener("click", this.#onClick, { signal });
        itemList(
          this,
          {
            all: this.#all,
            isInner: (target, row) => {
              if (inLayer(target, row)) return true;
              const control = target.closest(`${FOCUSABLE}, label`);
              return control !== null && control !== row && row.contains(control);
            },
            ownsEnter: () => this.hasAttribute("actionable"),
          },
          signal,
        );

        observe(this, { childList: true, subtree: true }, this.#skipInner, signal);
        this.#skipInner();
      }

      #all = (): HTMLElement[] => [...this.querySelectorAll<HTMLElement>("[role=row]")];

      #rows(): HTMLElement[] {
        return this.#all().filter((row) => row.checkVisibility());
      }

      #inner(row: HTMLElement): HTMLElement[] {
        return [...row.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
          (item) => isAvailable(item) && !inLayer(item, row),
        );
      }

      /** Tab で止まる場所を1つにする。行の中へは、横の矢印で入る */
      #skipInner = (): void => {
        for (const row of this.#all()) {
          for (const item of row.querySelectorAll<HTMLElement>(FOCUSABLE)) {
            if (item.tabIndex !== -1 && !inLayer(item, row)) item.tabIndex = -1;
          }
        }
      };

      #rowAt(target: EventTarget | null): HTMLElement | null {
        return target instanceof Element ? target.closest<HTMLElement>("[role=row]") : null;
      }

      #act(row: HTMLElement): void {
        if (row.ariaDisabled === "true") return;
        const value = row.dataset["value"] ?? "";
        this.dispatchEvent(new CustomEvent("itemaction", { bubbles: true, detail: { value } }));
      }

      #onClick = ({ target }: Event): void => {
        const row = this.#rowAt(target);
        if (!row || !(target instanceof Element) || !this.hasAttribute("actionable")) return;
        if (inLayer(target, row)) return;
        if (this.hasAttribute("selectable") || this.hasAttribute("multiple")) return;
        const control = target.closest(FOCUSABLE);
        if (control === row) this.#act(row);
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        const row = this.#rowAt(event.target);
        if (!row || !isPlainKey(event) || event.defaultPrevented) return;
        if (inLayer(event.target, row)) return;
        const onRow = event.target === row;
        if (onRow && event.key === "Enter" && this.hasAttribute("actionable")) {
          event.preventDefault();
          this.#act(row);
          return;
        }

        // 欄の中では、矢印は文字の間を移るのに使う
        if (event.target instanceof Element && event.target.matches("input, select, textarea")) {
          if (!event.target.matches("[type=checkbox], [type=radio]")) return;
        }
        const stops = [row, ...this.#inner(row)];
        const at = stops.findIndex((item) => item === event.target);
        const side =
          event.key === "ArrowLeft" || event.key === "ArrowRight"
            ? nextIndex(event.key, at, stops.length, {
                axis: "inline",
                wrap: false,
                rtl: isRtl(this),
              })
            : null;
        if (side !== null) {
          event.preventDefault();
          stops[side]?.focus();
          return;
        }
        if (onRow) return;
        const rows = this.#rows();
        const to = nextIndex(event.key, rows.indexOf(row), rows.length, {
          axis: "block",
          wrap: false,
          rtl: false,
        });
        if (to === null) return;
        event.preventDefault();
        rows[to]?.focus();
      };
    },
  );
}

define();
