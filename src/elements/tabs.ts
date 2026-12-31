import { FOCUSABLE, isAvailable, rovingFocus } from "../aria/roving-focus.ts";

export const TABS_TAG = "smn-tabs";

/** 切り替える前に出す。`preventDefault` を呼ぶと切り替えない */
export type TabSelectEvent = CustomEvent<{ readonly value: string }>;

declare global {
  interface HTMLElementEventMap {
    tabselect: TabSelectEvent;
  }
}

/** `defer` を付けると、`start()` を呼ぶまで属性を書き換えない */
export interface TabsElement extends HTMLElement {
  start(): void;
  stop(): void;
  /** 知らせずに切り替える */
  select(value: string): void;
}

/**
 * 中に置くもの: `role="tablist"` の中に `<button role="tab" value="…" aria-controls="…">`、
 * その外に `role="tabpanel"`。`manual` を付けると、矢印で移っただけでは切り替えない。
 */
function define(): void {
  if (typeof customElements === "undefined" || customElements.get(TABS_TAG)) return;

  customElements.define(
    TABS_TAG,
    class extends HTMLElement implements TabsElement {
      #stop: AbortController | null = null;
      #started = false;
      #value: string | null = null;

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

        const sync = rovingFocus(
          this,
          {
            items: () => this.#tabs().filter(isAvailable),
            axis: "inline",
            wrap: true,
            entry: () => this.#selected(),
            onMove: (item) => {
              if (item instanceof HTMLButtonElement && !this.hasAttribute("manual")) {
                this.#request(item);
              }
            },
          },
          signal,
        );
        const update = () => {
          this.#render();
          sync();
        };
        this.addEventListener("click", this.#onClick, { signal });
        this.addEventListener("beforematch", this.#onFound, { signal });
        const observer = new MutationObserver(update);
        observer.observe(this, {
          childList: true,
          subtree: true,
          attributeFilter: ["disabled"],
        });
        signal.addEventListener("abort", () => observer.disconnect(), { once: true });
        update();
      }

      stop(): void {
        this.#started = false;
        this.disconnectedCallback();
      }

      select(value: string): void {
        this.#value = value;
        this.#render();
        const tab = this.#selected();
        if (tab) this.#reveal(tab);
      }

      #tabs(): HTMLButtonElement[] {
        return [...this.querySelectorAll<HTMLButtonElement>("button[role=tab]")].filter(
          (tab) => tab.closest(TABS_TAG) === this,
        );
      }

      #selected(): HTMLButtonElement | undefined {
        const tabs = this.#tabs();
        return (
          tabs.find((tab) => tab.value === this.#value) ??
          tabs.find((tab) => tab.ariaSelected === "true") ??
          tabs.find(isAvailable)
        );
      }

      #onClick = (event: Event): void => {
        const tab = this.#tabs().find(
          (item) => event.target instanceof Node && item.contains(event.target),
        );
        if (!tab) return;
        // Safari は、押したボタンにフォーカスしない
        tab.focus();
        this.#request(tab);
      };

      /** ページ内の検索で、隠れた面が見つかった */
      #onFound = (event: Event): void => {
        const tab = this.#tabs().find((item) => this.#panel(item) === event.target);
        if (tab) this.#request(tab);
      };

      #request(tab: HTMLButtonElement): void {
        if (tab === this.#selected()) {
          // 仮に選ばれていたものを、選んだものとして覚える
          this.#value = tab.value;
          return;
        }
        const event: TabSelectEvent = new CustomEvent("tabselect", {
          cancelable: true,
          detail: { value: tab.value },
        });
        if (this.dispatchEvent(event)) this.select(tab.value);
      }

      #panel(tab: Element): HTMLElement | null {
        const id = tab.getAttribute("aria-controls");
        return id === null ? null : this.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
      }

      #render(): void {
        const selected = this.#selected();
        for (const tab of this.#tabs()) {
          const isSelected = tab === selected;
          tab.ariaSelected = String(isSelected);
          const panel = this.#panel(tab);
          if (!panel) continue;
          if (isSelected) {
            panel.removeAttribute("hidden");
            panel.removeAttribute("aria-hidden");
          } else {
            // ページ内の検索で見つけられるようにする。未対応のブラウザでは、ふつうに隠れる
            panel.setAttribute("hidden", "until-found");
            // until-found で隠れるのは中身だけ。面そのものは、空のまま読み上げに残る
            panel.ariaHidden = "true";
          }
          // 中に移れるものがあれば、面そのものには止まらない
          if (isSelected && !panel.querySelector(FOCUSABLE)) panel.tabIndex = 0;
          else panel.removeAttribute("tabindex");
        }
      }

      /** scrollIntoView は、ページまで動かすことがある */
      #reveal(tab: HTMLElement): void {
        const list = tab.closest<HTMLElement>("[role=tablist]");
        if (!list) return;
        const [outer, inner] = [list.getBoundingClientRect(), tab.getBoundingClientRect()];
        // 隣があることが分かるように、少し余分に送る
        const margin = Math.min(48, (outer.width - inner.width) / 2);
        if (inner.left < outer.left + margin) {
          list.scrollBy({ left: inner.left - outer.left - margin });
        } else if (inner.right > outer.right - margin) {
          list.scrollBy({ left: inner.right - outer.right + margin });
        }
      }
    },
  );
}

define();
