import { observe } from "../aria/observe.ts";
import { reorderDrag } from "../aria/reorder.ts";
import { startable, type Startable } from "./startable.ts";

export const REORDER_TAG = "smn-reorder";

/** 並べ替える前に出る。番号は 0 から。並べ替えるのは受けた側で、要素は項目を動かさない */
export type ReorderEvent = CustomEvent<{
  readonly item: HTMLElement;
  readonly from: number;
  /** 動かした後の番号 */
  readonly to: number;
}>;

declare global {
  interface HTMLElementTagNameMap {
    "smn-reorder": ReorderElement;
  }
  interface HTMLElementEventMap {
    reorder: ReorderEvent;
  }
}

const HANDLE = "[data-reorder]";
const MOVE = "[data-move]";
const ITEM = "li, tr, [role=row], [role=listitem]";
/** フォーカスが動いた先の読み上げに、消されない長さ(ms) */
const ANNOUNCE_DELAY = 500;

/** 押したものが頼む行き先。分からないものは `null` */
function destination(move: string | undefined, from: number, count: number): number | null {
  if (move === "up") return from - 1;
  if (move === "down") return from + 1;
  if (move === "first") return 0;
  if (move === "last") return count - 1;
  return null;
}

/**
 * 中に置くもの: 縦に並んだ `<li>`、`<tr>`、`role=row` のどれか。その中に、
 *
 * - `<button data-reorder="項目の名前">`: つまみ。引くか、Alt と上下の矢印で動かす
 * - `<button data-move="up">`: 押すと動かす。`up`、`down`、`first`、`last`。つまみから開くメニューに
 *   入れるか、そのまま見せる。引けない人のために、どちらかが必ず要る
 *
 * 任意で `<span role="status" data-moved="{label}を{count}件中{position}番目に動かしました">`。
 */
export type ReorderElement = Startable;

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(REORDER_TAG)) return;

  customElements.define(
    REORDER_TAG,
    class extends startable() implements ReorderElement {
      /** 並べ替えを頼んで、まだ場所が変わっていないもの */
      #asked: { item: HTMLElement; from: number; focus: HTMLElement | null } | null = null;
      #statusTimer = 0;

      setup(signal: AbortSignal): void {
        reorderDrag(
          this,
          {
            find: (target) => this.#handleAt(target),
            itemOf: this.#itemAt,
            itemsOf: this.#itemsOf,
            onTarget: this.#mark,
            onDrop: (item, to) => this.#ask(item, to),
          },
          signal,
        );
        this.addEventListener("click", this.#onClick, { signal });
        this.addEventListener("keydown", this.#onKeyDown, { signal });
        const onChange = () => {
          this.#settle();
          this.#sync();
        };
        observe(this, { childList: true, subtree: true }, onChange, signal);
        signal.addEventListener("abort", () => clearTimeout(this.#statusTimer), { once: true });
        this.#sync();
      }

      #handleAt(target: Element): HTMLElement | null {
        const handle = target.closest<HTMLElement>(`${HANDLE}:not(:disabled)`);
        return handle && this.#itemAt(handle) ? handle : null;
      }

      #itemAt = (target: Element): HTMLElement | null => {
        const item = target.closest<HTMLElement>(ITEM);
        // 入れ子にしたときは、いちばん近いものだけが受け持つ
        return item?.closest(REORDER_TAG) === this ? item : null;
      };

      #itemsOf = (item: HTMLElement): HTMLElement[] =>
        [...(item.parentElement?.children ?? [])].filter(
          (each): each is HTMLElement => each instanceof HTMLElement && each.matches(ITEM),
        );

      /** 端にいる項目で、それより先へ動かすものを使えなくする。消すと、押した人が居場所を失う */
      #sync(): void {
        const lists = new Map<Element | null, HTMLElement[]>();
        for (const button of this.querySelectorAll<HTMLElement>(MOVE)) {
          const item = this.#itemAt(button);
          if (!item) continue;
          const items = lists.get(item.parentElement) ?? this.#itemsOf(item);
          lists.set(item.parentElement, items);
          const from = items.indexOf(item);
          const to = destination(button.dataset["move"], from, items.length);
          const off = to === from || to === null || to < 0 || to >= items.length;
          const value = off ? "true" : null;
          if (button.ariaDisabled !== value) button.ariaDisabled = value;
        }
      }

      #onClick = (event: Event): void => {
        if (!(event.target instanceof Element)) return;
        const button = event.target.closest<HTMLElement>(MOVE);
        const item = button && this.#itemAt(button);
        if (!item || button.ariaDisabled === "true") return;
        const items = this.#itemsOf(item);
        const to = destination(button.dataset["move"], items.indexOf(item), items.length);
        if (to !== null) this.#ask(item, to);
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        const { target, key } = event;
        if (event.isComposing || !event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
          return;
        if ((key !== "ArrowUp" && key !== "ArrowDown") || !(target instanceof Element)) return;
        const item = this.#itemAt(target);
        // 行そのものに移れる一覧では、行からも動かせる
        if (!item || (target !== item && !this.#handleAt(target))) return;
        if (!item.querySelector(`${HANDLE}:not(:disabled)`)) return;
        event.preventDefault();
        const items = this.#itemsOf(item);
        const to = items.indexOf(item) + (key === "ArrowUp" ? -1 : 1);
        if (to >= 0 && to < items.length) this.#ask(item, to);
      };

      #ask(item: HTMLElement, to: number): void {
        const { activeElement } = this.ownerDocument;
        const focus =
          activeElement instanceof HTMLElement && item.contains(activeElement)
            ? activeElement
            : null;
        const from = this.#itemsOf(item).indexOf(item);
        this.#asked = { item, from, focus };
        const event: ReorderEvent = new CustomEvent("reorder", {
          bubbles: true,
          cancelable: true,
          detail: { item, from, to },
        });
        if (!this.dispatchEvent(event)) this.#asked = null;
        this.#settle();
      }

      /** 受けた側が並べ替えたら、フォーカスを戻し、どこへ動いたかを知らせる。後から並べ替えてもよい */
      #settle(): void {
        if (!this.#asked) return;
        const { item, from, focus } = this.#asked;
        if (!item.isConnected) {
          this.#asked = null;
          return;
        }
        const items = this.#itemsOf(item);
        const at = items.indexOf(item);
        if (at === from) return;
        this.#asked = null;
        // 項目を動かすと、ブラウザがフォーカスを外すことがある
        const { activeElement, body } = this.ownerDocument;
        if (focus && (activeElement === body || activeElement === null)) {
          focus.focus({ preventScroll: true });
        }
        item.scrollIntoView({ block: "nearest", inline: "nearest" });
        this.#sync();
        this.#announce(item, at + 1, items.length);
      }

      #announce(item: HTMLElement, position: number, count: number): void {
        const status = this.querySelector<HTMLElement>("[role=status][data-moved]");
        if (!status) return;
        const label = item.querySelector<HTMLElement>(HANDLE)?.dataset["reorder"] ?? "";
        const text = (status.dataset["moved"] ?? "")
          .replaceAll("{label}", () => label)
          .replaceAll("{position}", String(position))
          .replaceAll("{count}", String(count));
        clearTimeout(this.#statusTimer);
        status.textContent = "";
        this.#statusTimer = window.setTimeout(() => (status.textContent = text), ANNOUNCE_DELAY);
      }

      /** 入る隙間に線を出す。線は CSS が描く */
      #mark = (gap: { item: HTMLElement; y: number } | null): void => {
        const list = gap?.item.parentElement;
        this.toggleAttribute("data-dropping", Boolean(list));
        if (!gap || !list) return;
        const own = this.getBoundingClientRect();
        const box = list.getBoundingClientRect();
        this.style.setProperty("--_drop-y", `${gap.y - own.top}px`);
        this.style.setProperty("--_drop-x", `${box.left - own.left}px`);
        this.style.setProperty("--_drop-width", `${box.width}px`);
      };
    },
  );
}

define();
