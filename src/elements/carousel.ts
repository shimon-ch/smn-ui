export const CAROUSEL_TAG = "smn-carousel";

/** 送り終わったとみなすまでの、動きのない時間 */
const SETTLE = 120;

/**
 * 中に置くもの: 横に送れる `[data-track]` と、その直下のスライド。
 * あれば使うもの: `[data-go="-1"]` と `[data-go="1"]` のボタン、今の位置を書く `[data-position]`。
 * `position-text` の `{index}` と `{count}` を、番号と数に置き換える。
 */
export interface CarouselElement extends HTMLElement {
  start(): void;
  stop(): void;
}

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(CAROUSEL_TAG)) return;

  customElements.define(
    CAROUSEL_TAG,
    class extends HTMLElement implements CarouselElement {
      #stop: AbortController | null = null;
      #started = false;
      #settleTimer = 0;
      /** 送っている先。続けて押したとき、途中の位置でなく、ここから数える */
      #target: number | null = null;

      connectedCallback(): void {
        if (this.#started || !this.hasAttribute("defer")) this.start();
      }

      disconnectedCallback(): void {
        this.#stop?.abort();
        this.#stop = null;
        clearTimeout(this.#settleTimer);
      }

      start(): void {
        this.#started = true;
        const track = this.#track;
        if (this.#stop || !this.isConnected || !track) return;
        this.#stop = new AbortController();
        const { signal } = this.#stop;
        this.addEventListener("click", this.#onClick, { signal });
        track.addEventListener("scroll", this.#onScroll, { signal, passive: true });
        const observer = new MutationObserver(this.#settle);
        observer.observe(track, { childList: true });
        signal.addEventListener("abort", () => observer.disconnect(), { once: true });
        this.#settle();
        // 最初の位置は読み上げない。書いた後で、変化を伝える場所にする
        requestAnimationFrame(() => this.#position?.setAttribute("role", "status"));
      }

      stop(): void {
        this.#started = false;
        this.disconnectedCallback();
      }

      get #track(): HTMLElement | null {
        return this.querySelector<HTMLElement>("[data-track]");
      }

      get #position(): HTMLElement | null {
        return this.querySelector<HTMLElement>("[data-position]");
      }

      /** 枠からのずれ。幅が枠と同じなので、書く向きによらず左どうしで比べられる */
      #offset(slide: Element): number {
        const track = this.#track?.getBoundingClientRect();
        return slide.getBoundingClientRect().left - (track?.left ?? 0);
      }

      #current(): number {
        const offsets = [...(this.#track?.children ?? [])].map((s) => Math.abs(this.#offset(s)));
        return Math.max(0, offsets.indexOf(Math.min(...offsets)));
      }

      #onClick = (event: MouseEvent): void => {
        const button =
          event.target instanceof Element && event.target.closest<HTMLElement>("[data-go]");
        const track = this.#track;
        if (!button || !track || button.ariaDisabled === "true") return;
        const to = (this.#target ?? this.#current()) + Number(button.dataset["go"]);
        const slide = track.children[to];
        if (!slide) return;
        this.#target = to;
        // キーボードで始めた操作は動かさない
        track.scrollBy({
          left: this.#offset(slide),
          behavior: event.detail > 0 ? "auto" : "instant",
        });
        this.#reflect(to);
        this.#onScroll();
      };

      #onScroll = (): void => {
        clearTimeout(this.#settleTimer);
        this.#settleTimer = window.setTimeout(this.#settle, SETTLE);
      };

      #settle = (): void => {
        this.#target = null;
        this.#reflect(this.#current());
      };

      #reflect(index: number): void {
        const count = this.#track?.children.length ?? 0;
        for (const button of this.querySelectorAll<HTMLElement>("[data-go]")) {
          const to = index + Number(button.dataset["go"]);
          // disabled にすると、押していた人のフォーカスが消える
          button.ariaDisabled = String(to < 0 || to >= count);
        }
        const text = (this.getAttribute("position-text") ?? "")
          .replace("{index}", String(index + 1))
          .replace("{count}", String(count));
        const position = this.#position;
        if (position && position.textContent !== text) position.textContent = text;
      }
    },
  );
}

define();
