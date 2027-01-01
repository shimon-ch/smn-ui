import { announce } from "../aria/announce.ts";
import { observe } from "../aria/observe.ts";
import { nextIndex } from "../aria/roving-focus.ts";
import { matchesSearch, searchKey, withoutPendingRomaji } from "../aria/search.ts";
import { setInputValue } from "../aria/set-value.ts";
import { startable, type Startable } from "./startable.ts";

export const COMBOBOX_TAG = "smn-combobox";

const ANNOUNCE_DELAY = 400;

/**
 * 選んで欄の文字が変わっても、VoiceOver は読まない。ほかは自分で読むので、足すと2回になる。
 * React Aria の `useComboBox` が、確かめたうえで同じ分け方をしている。
 */
const isApple = (): boolean => /^(Mac|iPhone|iPad|iPod)/.test(navigator.platform);

/** 選んだ値が変わった後に出る。候補から選ぶだけの欄(`restrict`)で使う */
export type ComboboxChangeEvent = CustomEvent<{ readonly value: string }>;

/** `inline` で、候補を選んだときに出る */
export type OptionSelectEvent = CustomEvent<{ readonly value: string }>;

declare global {
  interface HTMLElementTagNameMap {
    "smn-combobox": ComboboxElement;
  }
  interface HTMLElementEventMap {
    comboboxchange: ComboboxChangeEvent;
    optionselect: OptionSelectEvent;
  }
}

/**
 * 中に置くもの: `input[role=combobox]`、`[popover=manual]` に入れた `role=listbox` と
 * `role=option`。あれば使うもの: 開くボタン、`input[type=hidden]`、`[data-empty]`、`role=status`。
 *
 * - `restrict`: 候補にない文字を残さない。`data-value` を `input[type=hidden]` に入れる
 * - `inline`: 一覧を出したままにする。`popover` の代わりに `data-list` を付ける。選んでも欄の文字は変えない
 * - `nofilter`: 絞り込みを利用者に任せる
 * - `count-text`: 候補の数を読み上げる文。`{count}` を数に置き換える
 * - `selected-text`: 選んだことを読み上げる文。`{label}` を選んだ文字に置き換える
 */
export interface ComboboxElement extends Startable {
  /** 選んでいる値。`restrict` で使う */
  readonly value: string;
  /**
   * 決まった文字を外から変える。変わらなければ、打っている途中の文字を残す。イベントは出さない。
   * 候補にない文字のときは、`value` に送る値を書く。
   */
  setText(text: string, value?: string): void;
}

function define(): void {
  if (typeof customElements === "undefined" || customElements.get(COMBOBOX_TAG)) return;

  customElements.define(
    COMBOBOX_TAG,
    class extends startable() implements ComboboxElement {
      #active: HTMLElement | null = null;
      /** 最後に決まった文字。`restrict` で、候補にない文字を戻す先 */
      #settled = "";
      /** 文字ごとの値。選んだ後で候補が入れ替わっても、値を失わない */
      readonly #values = new Map<string, string>();
      #writing = false;
      #pressed = false;
      /** 絞り込みに使っている文字。打つまでは空で、すべてを出す */
      #query = "";

      setup(signal: AbortSignal): void {
        const input = this.#input;
        const popup = this.#popup;
        if (!input || !popup) return;

        for (const option of this.#options()) option.id ||= crypto.randomUUID();
        this.#settled = input.value;
        const sent = this.value;
        if (input.value !== "") this.#values.set(input.value, sent);
        this.#reflect();
        // 候補が後から届き、文字をまだ出せないことがある。送る値は消さない
        if (input.value === "" && this.#hidden) this.#hidden.value = sent;
        this.#setExpanded(this.#isOpen);
        if (this.#inline) this.#filter();

        input.addEventListener("input", this.#onInput, { signal });
        input.addEventListener("compositionend", this.#onInput, { signal });
        input.addEventListener("keydown", this.#onKeyDown, { signal });
        input.addEventListener("pointerdown", () => (this.#pressed = true), { signal });
        input.addEventListener("click", this.#onInputClick, { signal });
        input.addEventListener("focusout", this.#onFocusOut, { signal });
        this.#button?.addEventListener("click", this.#onButtonClick, { signal });
        // 押してもフォーカスを欄に残す。移ると、一覧が閉じて選べない
        for (const part of [popup, this.#button]) {
          part?.addEventListener("mousedown", (event) => event.preventDefault(), { signal });
        }
        popup.addEventListener("click", this.#onOptionClick, { signal });
        popup.addEventListener("pointermove", this.#onPointerMove, { signal });
        this.ownerDocument.addEventListener("reset", this.#onReset, { signal });

        observe(popup, { childList: true, subtree: true }, this.#onOptionsChange, signal);
      }

      get value(): string {
        return this.#hidden?.value ?? "";
      }

      setText(text: string, value?: string): void {
        if (value !== undefined && text !== "") this.#values.set(text, value);
        if (text !== this.#settled && this.#input) this.#input.value = text;
        this.#settled = text;
        this.#reflect();
        if (value !== undefined && this.#hidden) this.#hidden.value = value;
      }

      get #input(): HTMLInputElement | null {
        return this.querySelector<HTMLInputElement>("input[role=combobox]");
      }

      get #hidden(): HTMLInputElement | null {
        return this.querySelector<HTMLInputElement>("input[type=hidden]");
      }

      get #popup(): HTMLElement | null {
        return this.querySelector<HTMLElement>("[popover], [data-list]");
      }

      get #button(): HTMLButtonElement | null {
        return this.querySelector("button");
      }

      get #isOpen(): boolean {
        return this.#inline || (this.#popup?.matches(":popover-open") ?? false);
      }

      get #inline(): boolean {
        return this.hasAttribute("inline");
      }

      get #restrict(): boolean {
        return this.hasAttribute("restrict");
      }

      #options(): HTMLElement[] {
        return [...this.querySelectorAll<HTMLElement>("[role=option]")];
      }

      #shown(): HTMLElement[] {
        return this.#options().filter((option) => !option.hidden);
      }

      #label = (option: HTMLElement): string => option.textContent.trim();

      #optionAt(target: EventTarget | null): HTMLElement | null {
        return target instanceof Element ? target.closest<HTMLElement>("[role=option]") : null;
      }

      /** 欄の文字に合わせて、選んでいるものと送る値を書き換える。値が変わったら true */
      #reflect(): boolean {
        const chosen = this.#options().find((option) => this.#label(option) === this.#settled);
        for (const option of this.#options()) option.ariaSelected = String(option === chosen);
        const hidden = this.#hidden;
        const value = chosen?.dataset["value"] ?? this.#values.get(this.#settled) ?? "";
        if (!hidden || hidden.value === value) return false;
        this.#values.set(this.#settled, value);
        hidden.value = value;
        return true;
      }

      #settle(text: string): void {
        const input = this.#input;
        if (!input) return;
        this.#writing = true;
        setInputValue(input, text);
        this.#writing = false;
        // 使う側が値を持ち、変えることを断ると、書いた文字がその場で戻る
        this.#settled = input.value;
        if (this.#reflect() && this.#restrict) this.#notify();
      }

      #notify(): void {
        const { value } = this;
        this.dispatchEvent(new CustomEvent("comboboxchange", { bubbles: true, detail: { value } }));
      }

      /** 打った文字を決める。`restrict` では、候補と同じ文字だけを残す */
      #commit(): void {
        const text = this.#input?.value ?? "";
        if (!this.#restrict) {
          this.#settled = text;
          return;
        }
        if (text === this.#settled) return;
        const key = searchKey(text);
        const same = this.#options().find((option) => searchKey(this.#label(option)) === key);
        this.#settle(key === "" ? "" : same ? this.#label(same) : this.#settled);
      }

      #choose(option: HTMLElement): void {
        if (option.ariaDisabled === "true") return;
        if (this.#inline) {
          const value = option.dataset["value"] ?? "";
          this.dispatchEvent(new CustomEvent("optionselect", { bubbles: true, detail: { value } }));
          return;
        }
        const input = this.#input;
        this.#settle(this.#label(option));
        input?.setSelectionRange(input.value.length, input.value.length);
        input?.dispatchEvent(new Event("change", { bubbles: true }));
        this.#close();
        if (input && isApple()) {
          const text = this.getAttribute("selected-text") ?? "";
          this.#announce(text.replace("{label}", () => input.value));
        }
      }

      #setExpanded(open: boolean): void {
        for (const part of [this.#input, this.#button]) {
          if (part) part.ariaExpanded = String(open);
        }
      }

      /** 開く前に、すべての候補を出しておく。選び直すときに、今の値で絞られていると選べない */
      #openAll(): void {
        this.#query = "";
        this.#filter();
        this.#show();
      }

      #show(): void {
        const input = this.#input;
        if (!input || input.disabled || input.readOnly || this.#isOpen) return;
        // 欄が popover を開くボタンでないため、`popovertarget` は使えない
        this.#popup?.showPopover();
        this.#setExpanded(true);
        this.#reflect();
        const chosen = this.#shown().find((option) => option.ariaSelected === "true");
        chosen?.scrollIntoView({ block: "nearest" });
      }

      #close(): void {
        this.#setActive(null);
        if (this.#inline) return;
        if (this.#isOpen) this.#popup?.hidePopover();
        this.#setExpanded(false);
        this.#announce("");
      }

      #filter(): number {
        const all = this.#options();
        for (const option of all) {
          option.hidden = !(
            this.hasAttribute("nofilter") ||
            matchesSearch(this.#query, this.#label(option), option.dataset["reading"] ?? "")
          );
        }
        if (this.#active?.hidden || !this.#active?.isConnected) this.#setActive(null);
        const count = this.#shown().length;
        const empty = this.querySelector<HTMLElement>("[data-empty]");
        const list = this.querySelector<HTMLElement>("[role=listbox]");
        if (list) list.hidden = count === 0;
        if (empty) empty.hidden = count > 0;
        this.#announce(
          count > 0
            ? (this.getAttribute("count-text") ?? "").replace("{count}", String(count))
            : (empty?.textContent ?? ""),
        );
        return count;
      }

      /** 打つたびに読むと、打った文字の読み上げに重なる。止まってから1回だけ伝える */
      #announce(text: string): void {
        const status = this.querySelector("[role=status]");
        if (status) announce(status, text, ANNOUNCE_DELAY);
      }

      #setActive(option: HTMLElement | null): void {
        this.#active?.removeAttribute("data-active");
        this.#active = option;
        if (!option) {
          this.#input?.removeAttribute("aria-activedescendant");
          return;
        }
        option.setAttribute("data-active", "");
        this.#input?.setAttribute("aria-activedescendant", option.id);
      }

      #onInput = (event: Event): void => {
        const input = this.#input;
        if (this.#writing || !input) return;
        const composing = event instanceof InputEvent && event.isComposing;
        this.#query = composing ? withoutPendingRomaji(input.value) : input.value;
        this.#setActive(null);
        const count = this.#filter();
        if (this.#inline) {
          this.#markFirst();
          return;
        }
        // 自由に書ける欄では、候補がないことは誤りでない
        if (count === 0 && !(this.#restrict && this.querySelector("[data-empty]"))) this.#close();
        else this.#show();
      };

      /** 開いたままの一覧では、打ってすぐ Enter で選べるように、最初の候補に印を付けておく */
      #markFirst(): void {
        if (this.#active || this.#input?.value === "") return;
        this.#setActive(this.#shown().find((option) => option.ariaDisabled !== "true") ?? null);
      }

      /** 打った文字に合わせて、候補が後から入れ替わることがある */
      #onOptionsChange = (): void => {
        for (const option of this.#options()) option.id ||= crypto.randomUUID();
        if (!this.#isOpen) return;
        this.#filter();
        if (this.#inline) this.#markFirst();
      };

      #onInputClick = (): void => {
        // ラベルを押したときにも click が届く。欄そのものを押したときだけ開く
        if (this.#pressed && !this.#isOpen) this.#openAll();
        this.#pressed = false;
      };

      #onButtonClick = (): void => {
        const open = this.#isOpen;
        this.#input?.focus();
        if (open) this.#close();
        else this.#openAll();
      };

      #onKeyDown = (event: KeyboardEvent): void => {
        // Safari は、変換を決める Enter を、変換が終わった後の 229 として伝える
        // oxlint-disable-next-line typescript/no-deprecated -- ほかに見分ける標準の方法がない
        if (event.isComposing || event.keyCode === 229) return;
        if (event.ctrlKey || event.metaKey || event.shiftKey) return;
        switch (event.key) {
          case "ArrowDown":
          case "ArrowUp":
            event.preventDefault();
            this.#move(event.key, event.altKey);
            return;
          case "ArrowLeft":
          case "ArrowRight":
          case "Home":
          case "End":
            this.#setActive(null);
            return;
          case "Enter":
            this.#onEnter(event);
            return;
          case "Escape":
            if (!this.#isOpen || this.#inline) return;
            // Dialog の中で、Dialog まで閉じないようにする
            event.preventDefault();
            this.#close();
            if (this.#restrict) this.#settle(this.#settled);
            return;
          case "Tab":
            if (this.#active && !this.#inline) this.#choose(this.#active);
        }
      };

      #move(key: "ArrowDown" | "ArrowUp", alt: boolean): void {
        if (alt) {
          if (key === "ArrowUp") this.#close();
          else if (!this.#isOpen) this.#openAll();
          return;
        }
        const wasOpen = this.#isOpen;
        if (!wasOpen) this.#openAll();
        if (!this.#isOpen) return;
        const options = this.#shown();
        const chosen = options.findIndex((option) => option.ariaSelected === "true");
        const to =
          !wasOpen && chosen >= 0
            ? chosen
            : nextIndex(
                key,
                options.findIndex((option) => option === this.#active),
                options.length,
                {
                  axis: "block",
                  wrap: true,
                  rtl: false,
                },
              );
        const option = to === null ? undefined : options[to];
        if (!option) return;
        this.#setActive(option);
        option.scrollIntoView({ block: "nearest" });
      }

      #onEnter(event: KeyboardEvent): void {
        if (this.#active) {
          event.preventDefault();
          this.#choose(this.#active);
          return;
        }
        // 候補を選ぶ途中でフォームを送らない
        if (this.#restrict && this.#isOpen) event.preventDefault();
        if (this.#inline) return;
        this.#commit();
        this.#close();
      }

      #onFocusOut = (): void => {
        // ほかのウィンドウに移っただけなら、戻ったときに続けられる
        if (this.ownerDocument.activeElement === this.#input) return;
        this.#commit();
        this.#close();
      };

      #onOptionClick = (event: Event): void => {
        const option = this.#optionAt(event.target);
        if (option) this.#choose(option);
      };

      #onPointerMove = (event: PointerEvent): void => {
        const option = this.#optionAt(event.target);
        if (event.pointerType !== "touch" && option && option !== this.#active) {
          this.#setActive(option);
        }
      };

      #onReset = (event: Event): void => {
        if (event.target !== this.#input?.form) return;
        // reset は、値が戻る前に届く
        setTimeout(() => {
          this.#settled = this.#input?.value ?? "";
          if (this.#reflect() && this.#restrict) this.#notify();
        });
      };
    },
  );
}

define();
