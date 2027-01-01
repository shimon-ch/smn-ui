import { describeDate, makeDate, parseYear, splitDate } from "../aria/date.ts";
import { formatNumber, parseNumber } from "../aria/number.ts";
import { observe } from "../aria/observe.ts";
import { startable, type Startable } from "./startable.ts";

export const DATE_FIELD_TAG = "smn-date-field";

/** 日付が変わった後に出る。空か、日付と読めないときの `value` は `""` */
export type DateChangeEvent = CustomEvent<{ readonly value: string }>;

declare global {
  interface HTMLElementTagNameMap {
    "smn-date-field": DateFieldElement;
  }
  interface HTMLElementEventMap {
    datechange: DateChangeEvent;
  }
}

/**
 * 中に置くもの: `input[data-part=year]`、`input[data-part=month]`、`input[data-part=day]`。
 * あれば使うもの: 送る値を入れる `input[type=hidden]`、読めた日付か、直し方を書く `[data-reading]`。
 *
 * - `min`、`max`: 「2027-01-05」の形
 * - `invalid`: 使う側が誤りと決めた。読めない日付が入っているときは、書かなくても誤りとして伝える
 * - `incomplete-text`、`invalid-text`、`range-text`: 直し方の文
 * - `locale`: 読めた日付を書く言葉。書かなければ `ja-JP`
 * - `defer`: `start()` を呼ぶまで、読めた日付を書かない
 */
export interface DateFieldElement extends Startable {
  /** 「2027-01-05」の形。空か、日付と読めないときは `""` */
  readonly value: string;
  /** 外から値を変える。イベントは出さない */
  setValue(value: string): void;
}

const PARTS = ["year", "month", "day"] as const;
type Part = (typeof PARTS)[number];

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(DATE_FIELD_TAG)) return;

  customElements.define(
    DATE_FIELD_TAG,
    class extends startable() implements DateFieldElement {
      #value = "";

      setup(signal: AbortSignal): void {
        this.addEventListener("input", this.#onInput, { signal });
        this.addEventListener("change", this.#onChange, { signal });
        this.addEventListener("focusout", this.#onFocusOut, { signal });
        this.ownerDocument.addEventListener("reset", this.#onReset, { signal });
        this.ownerDocument.addEventListener("submit", this.#onSubmit, { signal });
        this.#value = this.querySelector<HTMLInputElement>("input[type=hidden]")?.value ?? "";
        const recheck = () => this.#update(!this.contains(this.ownerDocument.activeElement));
        observe(this, { attributeFilter: ["min", "max", "invalid"] }, recheck, signal);
        // 動き始める前に打たれた日付を受け取る
        this.#update(false);
      }

      get value(): string {
        return this.#value;
      }

      setValue(value: string): void {
        const date = splitDate(value);
        for (const name of PARTS) {
          const input = this.#part(name);
          if (input) input.value = date ? String(date[name]) : "";
        }
        this.#store(date ? value : "");
        this.#check(true);
      }

      #part(name: Part): HTMLInputElement | null {
        return this.querySelector<HTMLInputElement>(`input[data-part=${name}]`);
      }

      #store(value: string): boolean {
        const hidden = this.querySelector<HTMLInputElement>("input[type=hidden]");
        if (hidden) hidden.value = value;
        const changed = this.#value !== value;
        this.#value = value;
        return changed;
      }

      #read(): { value: string; problem: string } {
        const texts = PARTS.map((name) => this.#part(name)?.value.trim() ?? "");
        const [year = "", month = "", day = ""] = texts;
        if (texts.every((text) => text === "")) return { value: "", problem: "" };
        if (texts.includes("")) return { value: "", problem: this.#text("incomplete-text") };
        const value = makeDate(
          parseYear(year) ?? Number.NaN,
          parseNumber(month) ?? Number.NaN,
          parseNumber(day) ?? Number.NaN,
        );
        if (value === null) return { value: "", problem: this.#text("invalid-text") };
        const [min, max] = [this.getAttribute("min"), this.getAttribute("max")];
        const outside = (min && value < min) || (max && value > max);
        return outside ? { value: "", problem: this.#text("range-text") } : { value, problem: "" };
      }

      get #locale(): string {
        return this.getAttribute("locale") || "ja-JP";
      }

      #text(name: string): string {
        return this.getAttribute(name) || "日付を確かめてください";
      }

      /** 打っている途中は、直し方を見せない。フォームは送れないようにしておく */
      #check(done: boolean): void {
        const { value, problem } = this.#read();
        this.#part("year")?.setCustomValidity(problem);
        const wrong = (done && problem !== "") || this.hasAttribute("invalid");
        for (const name of PARTS) {
          const input = this.#part(name);
          if (input) input.ariaInvalid = String(wrong);
        }
        const reading = this.querySelector<HTMLElement>("[data-reading]");
        if (!reading) return;
        const text = value === "" ? (done ? problem : "") : describeDate(value, this.#locale);
        if (reading.textContent !== text) reading.textContent = text;
        reading.toggleAttribute("data-problem", value === "" && text !== "");
      }

      #update(done: boolean): void {
        this.#check(done);
        const { value } = this.#read();
        if (!this.#store(value)) return;
        this.dispatchEvent(new CustomEvent("datechange", { bubbles: true, detail: { value } }));
      }

      #onInput = (event: Event): void => {
        if (event instanceof InputEvent && event.isComposing) return;
        this.#update(false);
      };

      /** 打ち終わったら半角の西暦にそろえる。読めない文は、消さずに残す */
      #onChange = ({ target }: Event): void => {
        if (!(target instanceof HTMLInputElement)) return;
        const read = target === this.#part("year") ? parseYear : parseNumber;
        const number = read(target.value);
        if (number !== null) target.value = formatNumber(number);
        this.#update(false);
      };

      #onFocusOut = ({ relatedTarget }: FocusEvent): void => {
        if (!(relatedTarget instanceof Node && this.contains(relatedTarget))) this.#update(true);
      };

      /** 欄にいたまま Enter で送ると、打ち終わったことが分からない */
      #onSubmit = ({ target }: Event): void => {
        if (target === this.#part("year")?.form) this.#update(true);
      };

      #onReset = ({ target }: Event): void => {
        if (target !== this.#part("year")?.form) return;
        // reset は、値が戻る前に届く
        setTimeout(() => this.#update(true));
      };
    },
  );
}

define();
