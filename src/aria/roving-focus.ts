export type Axis = "inline" | "block";

interface Move {
  readonly axis: Axis;
  readonly wrap: boolean;
  readonly rtl: boolean;
}

/** 押したキーで移る先。移動のキーでなければ `null` */
export function nextIndex(
  key: string,
  index: number,
  count: number,
  { axis, wrap, rtl }: Move,
): number | null {
  if (count === 0) return null;
  const [back, forward] =
    axis === "block"
      ? ["ArrowUp", "ArrowDown"]
      : rtl
        ? ["ArrowRight", "ArrowLeft"]
        : ["ArrowLeft", "ArrowRight"];
  const last = count - 1;
  if (key === "Home") return 0;
  if (key === "End") return last;
  // どこにもいないときは、進めば最初、戻れば最後
  if (key === forward) return index < last ? index + 1 : wrap ? 0 : last;
  if (key === back) return index > 0 ? index - 1 : wrap || index < 0 ? last : 0;
  return null;
}

/** 修飾キー付きと、日本語入力の変換中は、部品の操作として扱わない */
export const isPlainKey = (event: KeyboardEvent): boolean =>
  !(event.isComposing || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey);

export const isRtl = (element: Element): boolean => element.matches(":dir(rtl)");

export const FOCUSABLE =
  "button, a[href], input:not([type=hidden]), select, textarea, summary, [tabindex], [contenteditable]";

export const isAvailable = (element: HTMLElement): boolean =>
  !element.matches(":disabled") && element.checkVisibility();

const NO_ARROWS = "input:is([type=button], [type=submit], [type=reset], [type=checkbox])";

/** 矢印キーを自分で使う要素。奪うと、文字の間を移れなくなる */
function ownsKey(element: Element, axis: Axis): boolean {
  if (element.matches("select")) return axis === "block";
  return element.matches(`input:not(${NO_ARROWS}), textarea, [contenteditable]`);
}

export interface RovingFocusOptions {
  readonly items: () => readonly HTMLElement[];
  readonly axis: Axis;
  readonly wrap: boolean;
  /** Tab で入る先。書かなければ、最後にいた場所 */
  readonly entry?: () => HTMLElement | undefined;
  /** 矢印キーで移った後に呼ぶ */
  readonly onMove?: (item: HTMLElement) => void;
}

/**
 * Tab で止まる場所を1つにし、中は矢印キーで移る。`focusgroup` 属性と同じ働き。
 * 中身が変わったら、戻り値の関数を呼ぶ。
 */
export function rovingFocus(
  container: HTMLElement,
  { items, axis, wrap, entry, onMove }: RovingFocusOptions,
  signal: AbortSignal,
): () => void {
  let last: HTMLElement | undefined;

  const sync = (inside: Element | null = document.activeElement) => {
    const all = items();
    // 項目の中の操作にいる間も、その項目にいるとみなす
    const find = (at: Element | null | undefined) =>
      all.findLast((item) => at && item.contains(at));
    const stop = find(inside) ?? find(entry?.()) ?? find(last) ?? all[0];
    for (const item of all) {
      const tabIndex = item === stop ? 0 : -1;
      // 同じ値でも書くと、属性の監視が終わらなくなる
      if (item.tabIndex !== tabIndex || !item.hasAttribute("tabindex")) item.tabIndex = tabIndex;
    }
  };

  container.addEventListener(
    "focusin",
    ({ target }) => {
      last = items().findLast((item) => target instanceof Node && item.contains(target)) ?? last;
      sync();
    },
    { signal },
  );
  container.addEventListener(
    "focusout",
    ({ relatedTarget }) => {
      if (!(relatedTarget instanceof Node && container.contains(relatedTarget))) sync(null);
    },
    { signal },
  );
  container.addEventListener(
    "keydown",
    (event) => {
      const all = items();
      const index = all.findIndex((item) => item === event.target);
      const current = all[index];
      if (!current || event.defaultPrevented) return;

      if (ownsKey(current, axis)) {
        // 矢印では出られないので、Tab で隣へ移す
        const next = all[index + (event.shiftKey ? -1 : 1)];
        if (event.key !== "Tab" || event.isComposing || !next) return;
        event.preventDefault();
        next.focus();
        return;
      }

      if (!isPlainKey(event)) return;
      const to = nextIndex(event.key, index, all.length, { axis, wrap, rtl: isRtl(container) });
      const next = to === null ? undefined : all[to];
      if (!next) return;
      event.preventDefault();
      next.focus();
      onMove?.(next);
    },
    { signal },
  );

  sync();
  return () => sync();
}
