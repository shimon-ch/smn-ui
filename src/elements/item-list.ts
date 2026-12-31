import { keepFocus } from "../aria/keep-focus.ts";
import { observe } from "../aria/observe.ts";
import { rovingFocus } from "../aria/roving-focus.ts";
import { selectable, type SelectableOptions } from "../aria/selection.ts";

/** 選び直す前に出る。断ると、要素は `aria-selected` を書き換えない */
export type ItemSelectEvent = CustomEvent<{
  /** 選び直した後の値 */
  readonly values: readonly string[];
  /** 今と比べて、増えた値と減った値。一覧にない値も覚えておく側は、こちらを使う */
  readonly added: readonly string[];
  readonly removed: readonly string[];
}>;

const valueOf = (item: HTMLElement): string => item.dataset["value"] ?? "";

declare global {
  interface HTMLElementEventMap {
    itemselect: ItemSelectEvent;
  }
}

/** ListBox、GridList、Tree に共通の、移る、選ぶ、消えても迷わない */
export function itemList(
  element: HTMLElement,
  options: Pick<SelectableOptions, "all" | "isInner" | "ownsEnter">,
  signal: AbortSignal,
): void {
  const { all } = options;
  const items = () => all().filter((item) => item.checkVisibility());
  // はみ出した一覧は、それ自体が Tab で止まる場所になる(Firefox)。すべて消えたときの移り先にも要る
  if (!element.hasAttribute("tabindex")) element.tabIndex = -1;
  const mode = () =>
    element.hasAttribute("multiple")
      ? "multiple"
      : element.hasAttribute("selectable")
        ? "single"
        : "none";

  const onSelect = (values: readonly string[]) => {
    const before = all()
      .filter((item) => item.ariaSelected === "true")
      .map(valueOf);
    const added = values.filter((value) => !before.includes(value));
    const removed = before.filter((value) => !values.includes(value));
    const event: ItemSelectEvent = new CustomEvent("itemselect", {
      bubbles: true,
      cancelable: true,
      detail: { values, added, removed },
    });
    if (!element.dispatchEvent(event)) return;
    for (const item of all()) item.ariaSelected = String(values.includes(valueOf(item)));
  };

  const sync = rovingFocus(
    element,
    {
      items,
      axis: "block",
      wrap: false,
      entry: () => items().find((item) => item.ariaSelected === "true"),
    },
    signal,
  );
  selectable(element, { ...options, items, axis: "block", mode, onSelect }, signal);
  keepFocus(element, items, () => element, signal);

  const changes = {
    childList: true,
    subtree: true,
    attributeFilter: ["hidden", "aria-selected"],
  };
  observe(element, changes, sync, signal);
}
