import { isRtl, nextIndex, type Axis } from "./roving-focus.ts";
import { typeahead } from "./typeahead.ts";

/** 端から端までの値。並びの順に返す */
export function valuesBetween(all: readonly string[], from: string, to: string): string[] {
  const [a, b] = [all.indexOf(from), all.indexOf(to)];
  if (a < 0 || b < 0) return [];
  return all.slice(Math.min(a, b), Math.max(a, b) + 1);
}

export const toggleValue = (values: readonly string[], value: string): string[] =>
  values.includes(value) ? values.filter((other) => other !== value) : [...values, value];

const valueOf = (item: HTMLElement): string => item.dataset["value"] ?? "";
const isEnabled = (item: HTMLElement): boolean => item.ariaDisabled !== "true";
const isSelected = (item: HTMLElement): boolean => item.ariaSelected === "true";

export interface SelectableOptions {
  /** 今見えている項目。値は `data-value`、選んでいるかは `aria-selected` から読む */
  readonly items: () => readonly HTMLElement[];
  /** 閉じた枝の中など、見えていないものも含めた項目。選んでいる値は、ここから読む */
  readonly all: () => readonly HTMLElement[];
  readonly axis: Axis;
  readonly mode: () => "single" | "multiple" | "none";
  /** 選び直した後の値 */
  readonly onSelect: (values: string[]) => void;
  /** 押した場所が、項目の中のほかの操作なら true */
  readonly isInner?: (target: Element, item: HTMLElement) => boolean;
  /** Enter を、選ぶのとは別の働きに使うとき true */
  readonly ownsEnter?: () => boolean;
}

/**
 * 項目を選ぶ操作。APG が勧める、修飾キーを押し続けなくてよい方を使う。
 *
 * - 押す、Space、Enter: 1つを選ぶ。複数なら、選ぶのとやめるのを入れ替える
 * - Shift と矢印、Shift と押す: 続けて選ぶ
 * - Ctrl か ⌘ と A: すべて選ぶ
 * - 文字: その文字で始まる項目へ移る
 */
export function selectable(
  container: HTMLElement,
  {
    items,
    all: every,
    axis,
    mode,
    onSelect,
    isInner = () => false,
    ownsEnter = () => false,
  }: SelectableOptions,
  signal: AbortSignal,
): void {
  const typed = typeahead();
  /** 続けて選ぶときの始まりと、それより前に選んでいた値 */
  let anchor: { value: string; base: readonly string[] } | null = null;

  const selected = () => every().filter(isSelected).map(valueOf);
  const itemAt = (target: EventTarget | null): HTMLElement | undefined =>
    items().findLast((item) => target instanceof Node && item.contains(target));

  const choose = (item: HTMLElement) => {
    if (!isEnabled(item) || mode() === "none") return;
    const value = valueOf(item);
    if (mode() === "single") {
      if (!isSelected(item)) onSelect([value]);
      return;
    }
    const values = toggleValue(selected(), value);
    anchor = { value, base: values };
    onSelect(values);
  };

  const extend = (to: HTMLElement, from: HTMLElement) => {
    anchor ??= { value: valueOf(from), base: selected() };
    const enabled = items().filter(isEnabled).map(valueOf);
    const all = items().map(valueOf);
    const range = valuesBetween(all, anchor.value, valueOf(to)).filter((v) => enabled.includes(v));
    onSelect([...new Set([...anchor.base, ...range])]);
  };

  container.addEventListener(
    "click",
    (event) => {
      const item = itemAt(event.target);
      if (!item || !(event.target instanceof Element) || isInner(event.target, item)) return;
      if (event.shiftKey && mode() === "multiple" && anchor && isEnabled(item)) extend(item, item);
      else choose(item);
    },
    { signal },
  );

  container.addEventListener(
    "keydown",
    (event) => {
      const all = items();
      const index = all.findIndex((item) => item === event.target);
      const item = all[index];
      if (!item || event.isComposing || event.altKey) return;

      if (event.ctrlKey || event.metaKey) {
        if (event.key.toLowerCase() !== "a" || event.shiftKey || mode() !== "multiple") return;
        event.preventDefault();
        const enabled = all.filter(isEnabled);
        const values = enabled.map(valueOf);
        // 見えていないものと、選べないものは、選んだままにする
        const others = selected().filter((value) => !values.includes(value));
        onSelect(enabled.every(isSelected) ? others : [...others, ...values]);
        return;
      }

      if (event.shiftKey && event.key !== "Shift") {
        if (mode() !== "multiple" || event.key.length === 1) return;
        const to = nextIndex(event.key, index, all.length, {
          axis,
          wrap: false,
          rtl: isRtl(container),
        });
        const next = to === null ? undefined : all[to];
        if (!next) return;
        event.preventDefault();
        extend(next, item);
        next.focus();
        return;
      }

      if (event.key === "Enter" || (event.key === " " && !typed.typing)) {
        if (event.key === "Enter" && ownsEnter()) return;
        event.preventDefault();
        choose(item);
        return;
      }
      if (event.key.length !== 1) {
        if (event.key !== "Shift") anchor = null;
        return;
      }
      event.preventDefault();
      all[
        typed.find(
          event.key,
          all.map((other) => other.textContent),
          index,
        )
      ]?.focus();
    },
    { signal },
  );
  signal.addEventListener("abort", () => typed.clear(), { once: true });
}
