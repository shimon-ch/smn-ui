import { formatNumber, type NumberRange, parseNumber, stepNumber } from "../aria/number.ts";
import { pressRepeat } from "../aria/press-repeat.ts";
import { setInputValue } from "../aria/set-value.ts";

export const NUMBER_FIELD_TAG = "smn-number-field";

declare global {
  interface HTMLElementTagNameMap {
    "smn-number-field": HTMLElement;
  }
}

/** 読み上げた後に残すと、画面を順に読む人が、余分な数字に出会う */
const STATUS_LIFETIME = 2000;

/**
 * 中に置くもの: `<input>` を1つ。任意で `<button data-step="1">` と `<button data-step="-1">`、
 * 変わった値を読み上げる `<span role="status">`。
 */
function define(): void {
  if (typeof customElements === "undefined" || customElements.get(NUMBER_FIELD_TAG)) return;

  customElements.define(
    NUMBER_FIELD_TAG,
    class extends HTMLElement {
      #stop: AbortController | null = null;
      #statusTimer = 0;

      connectedCallback(): void {
        this.#stop = new AbortController();
        const { signal } = this.#stop;
        // 解析の途中でつながると、子がまだない。押されたときに探せるよう、親で受ける
        this.addEventListener("keydown", this.#onKeyDown, { signal });
        this.addEventListener("change", this.#onChange, { signal });
        this.addEventListener("pointerdown", this.#prepare, { signal, capture: true });
        this.addEventListener("click", this.#prepare, { signal, capture: true });
      }

      disconnectedCallback(): void {
        this.#stop?.abort();
        this.#stop = null;
        this.#ready = new WeakSet();
        clearTimeout(this.#statusTimer);
      }

      #ready = new WeakSet<Element>();

      #prepare = (event: Event): void => {
        const button = event.target instanceof Element && event.target.closest("[data-step]");
        if (!(button instanceof HTMLElement) || !this.#stop || this.#ready.has(button)) return;
        this.#ready.add(button);
        const direction = Number(button.dataset["step"]) < 0 ? -1 : 1;
        pressRepeat(button, () => this.#step(direction), this.#stop.signal);
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        // 変換中の上下は、候補を選ぶ操作
        if (event.isComposing || event.target !== this.querySelector("input")) return;
        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
        if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
        event.preventDefault();
        this.#step(event.key === "ArrowUp" ? 1 : -1);
      };

      /** 打ち終わったら半角にそろえる。数と読めない文は、消さずに残す */
      #onChange = (event: Event): void => {
        if (!(event.target instanceof HTMLInputElement)) return;
        const value = parseNumber(event.target.value);
        if (value !== null) setInputValue(event.target, formatNumber(value));
      };

      #step(direction: 1 | -1): void {
        const input = this.querySelector("input");
        if (!input || input.disabled || input.readOnly) return;
        const text = formatNumber(stepNumber(parseNumber(input.value), direction, this.#range));
        setInputValue(input, text);
        this.#announce(text);
      }

      get #range(): NumberRange {
        const read = (name: string) => parseNumber(this.getAttribute(name) ?? "") ?? undefined;
        const step = read("step");
        return { min: read("min"), max: read("max"), step: step && step > 0 ? step : 1 };
      }

      #announce(text: string): void {
        const status = this.querySelector("[role=status]");
        if (!status) return;
        status.textContent = text;
        clearTimeout(this.#statusTimer);
        this.#statusTimer = window.setTimeout(() => {
          status.textContent = "";
        }, STATUS_LIFETIME);
      }
    },
  );
}

define();
