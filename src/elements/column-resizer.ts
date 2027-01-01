import { columnSizer } from "../aria/column-width.ts";
import { dragHandle, type HandleDrag } from "../aria/drag-handle.ts";
import { isRtl } from "../aria/roving-focus.ts";
import { writeValue } from "../aria/set-value.ts";
import { startable, type Startable } from "./startable.ts";

export const COLUMN_RESIZER_TAG = "smn-column-resizer";

/** 列の幅を変え終わったときに出る。幅は px */
export type ColumnResizeEvent = CustomEvent<{
  readonly index: number;
  /** すべての列の幅。このまま覚えておけば、同じ表に戻せる */
  readonly widths: readonly number[];
}>;

declare global {
  interface HTMLElementTagNameMap {
    "smn-column-resizer": ColumnResizerElement;
  }
  interface HTMLElementEventMap {
    columnresize: ColumnResizeEvent;
  }
}

/** 開いた欄を、その場に留めるために書く値 */
const PINNED = ["inset", "margin", "position-area", "position-try-fallbacks"];

/**
 * `<th>` の中に置く。中に置くもの:
 *
 * - `<button data-resize popovertarget="…">`: 引くと幅が変わり、押すと下の欄が開くつまみ
 * - `<div popover>`: 中に `<input type="range" min="…" max="…">`。引けない人は、ここで変える。
 *   任意で `<output data-text="{width}ピクセル">`
 */
export type ColumnResizerElement = Startable;

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(COLUMN_RESIZER_TAG)) return;

  customElements.define(
    COLUMN_RESIZER_TAG,
    class extends startable() implements ColumnResizerElement {
      #widths: readonly number[] | null = null;

      setup(signal: AbortSignal): void {
        const find = (target: Element) =>
          target.closest<HTMLElement>("[data-resize]:not(:disabled)");
        dragHandle(this, find, this.#begin, signal);
        // popover の出す知らせは、上へ伝わらない
        const options = { signal, capture: true };
        this.addEventListener("beforetoggle", this.#onBeforeToggle, options);
        this.addEventListener("toggle", this.#onToggle, options);
        this.addEventListener("input", this.#onInput, { signal });
        this.addEventListener("change", this.#notify, { signal });
      }

      get #header(): HTMLTableCellElement | null {
        return this.closest("th");
      }

      get #range(): HTMLInputElement | null {
        return this.querySelector<HTMLInputElement>("input[type=range]");
      }

      #popoverAt(target: EventTarget | null): HTMLElement | null {
        return target instanceof HTMLElement && target.querySelector("input[type=range]")
          ? target
          : null;
      }

      #begin = (): HandleDrag | null => {
        const sizer = this.#header && columnSizer(this.#header);
        if (!sizer) return null;
        const start = sizer.widths[sizer.index] ?? 0;
        // はじめから範囲の外にある列を、触れただけで飛ばさない
        const min = Math.min(Number(this.#range?.min ?? 0), start);
        const max = Math.max(Number(this.#range?.max ?? Infinity), start);
        const side = isRtl(this) ? -1 : 1;
        this.toggleAttribute("data-resizing", true);
        return {
          move: ({ x }) => {
            const width = Math.round(Math.max(min, Math.min(max, start + x * side)));
            this.#widths = sizer.set(width);
          },
          drop: () => {
            this.toggleAttribute("data-resizing", false);
            this.#notify();
          },
          cancel: () => {
            this.toggleAttribute("data-resizing", false);
            this.#widths = null;
            sizer.restore();
          },
        };
      };

      #onBeforeToggle = (event: ToggleEvent): void => {
        const popover = this.#popoverAt(event.target);
        const range = this.#range;
        if (!popover || !range || !this.#header) return;
        if (event.newState === "open") {
          for (const name of PINNED) popover.style.removeProperty(name);
          writeValue(range, String(Math.round(this.#header.getBoundingClientRect().width)));
          this.#show(range);
        }
      };

      #onToggle = (event: ToggleEvent): void => {
        if (this.#popoverAt(event.target) && event.newState === "open") this.#range?.focus();
      };

      #onInput = ({ target }: Event): void => {
        const range = this.#range;
        if (!this.#header || !range || target !== range) return;
        this.#pin(range.closest<HTMLElement>("[popover]"));
        this.#widths = columnSizer(this.#header)?.set(range.valueAsNumber) ?? null;
        this.#show(range);
      };

      /** 幅を変えると、つまみが動く。開いた欄まで一緒に動くと、つかんでいるものが逃げる */
      #pin(popover: HTMLElement | null): void {
        if (!popover || popover.style.inset !== "") return;
        // 開く動きの途中では、大きさも場所も仮のもの。終わった後の場所を測る
        popover.style.transition = "none";
        const { left, top } = popover.getBoundingClientRect();
        popover.style.removeProperty("transition");
        popover.style.setProperty("position-area", "none");
        // 開いたときに選ばれた置き方を、ブラウザが覚えている
        popover.style.setProperty("position-try-fallbacks", "none");
        popover.style.margin = "0";
        popover.style.inset = `${top}px auto auto ${left}px`;
      }

      #show(range: HTMLInputElement): void {
        const output = this.querySelector("output");
        const text = (output?.dataset["text"] ?? "{width}").replace("{width}", range.value);
        if (output) output.textContent = text;
        range.setAttribute("aria-valuetext", text);
      }

      #notify = (): void => {
        if (!this.#widths || !this.#header) return;
        const event: ColumnResizeEvent = new CustomEvent("columnresize", {
          bubbles: true,
          detail: { index: this.#header.cellIndex, widths: this.#widths },
        });
        this.#widths = null;
        this.dispatchEvent(event);
      };
    },
  );
}

define();
