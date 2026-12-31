import { FOCUSABLE, isAvailable, isPlainKey, isRtl, nextIndex } from "../aria/roving-focus.ts";
import { itemList } from "./item-list.ts";

export const GRID_LIST_TAG = "smn-grid-list";

/** Enter か、選べない一覧で行を押したときに出る */
export type ItemActionEvent = CustomEvent<{ readonly value: string }>;

declare global {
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
export interface GridListElement extends HTMLElement {
  start(): void;
  stop(): void;
}

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(GRID_LIST_TAG)) return;

  customElements.define(
    GRID_LIST_TAG,
    class extends HTMLElement implements GridListElement {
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
        if (!this.hasAttribute("role")) this.setAttribute("role", "grid");
        if (this.hasAttribute("multiple")) this.ariaMultiSelectable = "true";

        this.addEventListener("keydown", this.#onKeyDown, { signal });
        this.addEventListener("click", this.#onClick, { signal });
        itemList(
          this,
          {
            items: this.#rows,
            isInner: (target, row) => {
              const control = target.closest(`${FOCUSABLE}, label`);
              return control !== null && control !== row && row.contains(control);
            },
            ownsEnter: () => this.hasAttribute("actionable"),
          },
          signal,
        );

        const observer = new MutationObserver(this.#skipInner);
        observer.observe(this, { childList: true, subtree: true });
        signal.addEventListener("abort", () => observer.disconnect(), { once: true });
        this.#skipInner();
      }

      stop(): void {
        this.#started = false;
        this.disconnectedCallback();
      }

      #rows = (): HTMLElement[] =>
        [...this.querySelectorAll<HTMLElement>("[role=row]")].filter((row) =>
          row.checkVisibility(),
        );

      #inner(row: HTMLElement): HTMLElement[] {
        return [...row.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(isAvailable);
      }

      /** Tab で止まる場所を1つにする。行の中へは、横の矢印で入る */
      #skipInner = (): void => {
        for (const row of this.#rows()) {
          for (const item of row.querySelectorAll<HTMLElement>(FOCUSABLE)) {
            if (item.tabIndex !== -1) item.tabIndex = -1;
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
        if (this.hasAttribute("selectable") || this.hasAttribute("multiple")) return;
        const control = target.closest(FOCUSABLE);
        if (control === row) this.#act(row);
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        const row = this.#rowAt(event.target);
        if (!row || !isPlainKey(event) || event.defaultPrevented) return;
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
