export const TOAST_REGION_TAG = "smn-toast-region";

const TICK = 200;
/** 読み上げの場所を空にしてから書くまでの間。同じ文を続けて出しても読まれるようにする */
const ANNOUNCE_DELAY = 150;

declare global {
  interface HTMLElementEventMap {
    /** 閉じるように頼まれた。`target` がその知らせ。消すのは、置いた側の仕事 */
    toastclose: Event;
  }
}

/**
 * 中に置くもの: `role=status` と、`[popover=manual]` に入れた `[data-toast]`。
 * 知らせの中: 読み上げる文 `[data-message]`、閉じるボタン `[data-close]`、操作のボタン。
 * `[data-toast]` の `data-duration` に、閉じるまでのミリ秒を書ける。
 */
export interface ToastRegionElement extends HTMLElement {
  start(): void;
  stop(): void;
}

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(TOAST_REGION_TAG)) return;

  customElements.define(
    TOAST_REGION_TAG,
    class extends HTMLElement implements ToastRegionElement {
      #stop: AbortController | null = null;
      #started = false;
      #seen = new WeakSet<Element>();
      #left = new WeakMap<Element, number>();
      #timer = 0;
      #announceTimer = 0;
      #messages: string[] = [];
      /** 知らせに入る前にいた場所 */
      #before: HTMLElement | null = null;
      /** フォーカスごと消えた知らせの、並びの中の位置 */
      #lost: number | null = null;

      connectedCallback(): void {
        if (this.#started || !this.hasAttribute("defer")) this.start();
      }

      disconnectedCallback(): void {
        this.#stop?.abort();
        this.#stop = null;
        clearInterval(this.#timer);
        clearTimeout(this.#announceTimer);
        this.#timer = 0;
      }

      start(): void {
        this.#started = true;
        const popup = this.#popup;
        if (this.#stop || !this.isConnected || !popup) return;
        this.#stop = new AbortController();
        const { signal } = this.#stop;
        this.addEventListener("click", this.#onClick, { signal });
        this.addEventListener("keydown", this.#onKeyDown, { signal });
        this.addEventListener("focusin", this.#onFocusIn, { signal });
        const observer = new MutationObserver(this.#sync);
        observer.observe(popup, { childList: true, subtree: true });
        signal.addEventListener("abort", () => observer.disconnect(), { once: true });
        this.#sync();
      }

      stop(): void {
        this.#started = false;
        this.disconnectedCallback();
      }

      get #popup(): HTMLElement | null {
        return this.querySelector<HTMLElement>("[popover]");
      }

      #toasts(): HTMLElement[] {
        return [...this.querySelectorAll<HTMLElement>("[data-toast]")];
      }

      #sync = (): void => {
        const toasts = this.#toasts();
        const popup = this.#popup;
        const open = popup?.matches(":popover-open") ?? false;
        if (toasts.length > 0 && !open) popup?.showPopover();
        for (const toast of toasts) {
          if (this.#seen.has(toast)) continue;
          this.#seen.add(toast);
          const duration = Number(toast.dataset["duration"]);
          if (duration > 0) this.#left.set(toast, duration);
          this.#announce(toast);
        }
        this.#restoreFocus(toasts);
        if (toasts.length === 0 && open) popup?.hidePopover();
        this.#watchTime(toasts.some((toast) => this.#left.has(toast)));
      };

      #announce(toast: HTMLElement): void {
        const status = this.querySelector("[role=status]");
        const text = toast.querySelector("[data-message]")?.textContent.trim();
        if (!status || !text) return;
        const hasAction = toast.querySelector("button:not([data-close]), a[href]") !== null;
        const hint = this.getAttribute("action-text");
        this.#messages.push(hasAction && hint ? `${text} ${hint}` : text);
        status.textContent = "";
        clearTimeout(this.#announceTimer);
        this.#announceTimer = window.setTimeout(() => {
          status.textContent = this.#messages.join(" ");
          this.#messages = [];
        }, ANNOUNCE_DELAY);
      }

      #watchTime(needed: boolean): void {
        if (needed === this.#timer > 0) return;
        clearInterval(this.#timer);
        this.#timer = needed ? window.setInterval(this.#tick, TICK) : 0;
      }

      #tick = (): void => {
        // 読んでいる間、操作している間、ほかのタブを見ている間は進めない
        if (this.ownerDocument.hidden || this.#popup?.matches(":hover, :focus-within")) return;
        for (const toast of this.#toasts()) {
          const left = this.#left.get(toast);
          if (left === undefined) continue;
          this.#left.set(toast, left - TICK);
          if (left <= TICK) {
            this.#left.delete(toast);
            this.#requestClose(toast);
          }
        }
      };

      #requestClose(toast: HTMLElement, byPointer = false): void {
        if (toast.contains(this.ownerDocument.activeElement)) {
          // 指やマウスで閉じたときは、次の知らせに留まらせない。留まると、時間が進まなくなる
          this.#lost = byPointer ? Infinity : this.#toasts().indexOf(toast);
        }
        toast.dispatchEvent(new Event("toastclose", { bubbles: true }));
      }

      #restoreFocus(toasts: readonly HTMLElement[]): void {
        const lost = this.#lost;
        const { activeElement, body } = this.ownerDocument;
        if (lost === null || (activeElement !== null && activeElement !== body)) return;
        this.#lost = null;
        const next = lost === Infinity ? undefined : (toasts[lost] ?? toasts.at(-1));
        const target = next?.querySelector<HTMLElement>("[data-close]") ?? this.#before;
        if (target?.isConnected) target.focus({ preventScroll: true });
      }

      #toastAt(target: EventTarget | null): HTMLElement | null {
        return target instanceof Element ? target.closest<HTMLElement>("[data-toast]") : null;
      }

      #onClick = (event: MouseEvent): void => {
        const toast = this.#toastAt(event.target);
        const close = event.target instanceof Element && event.target.closest("[data-close]");
        if (toast && close) this.#requestClose(toast, event.detail > 0);
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        const toast = this.#toastAt(event.target);
        if (!toast || event.key !== "Escape" || event.isComposing) return;
        event.preventDefault();
        this.#requestClose(toast);
      };

      #onFocusIn = ({ relatedTarget }: FocusEvent): void => {
        if (relatedTarget instanceof HTMLElement && !this.contains(relatedTarget)) {
          this.#before = relatedTarget;
        }
      };
    },
  );
}

define();
