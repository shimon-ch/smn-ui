import { keepFocus } from "../aria/keep-focus.ts";
import { rovingFocus } from "../aria/roving-focus.ts";
import { selectable, type SelectableOptions } from "../aria/selection.ts";

/** 選び直す前に出る。断ると、要素は `aria-selected` を書き換えない */
export type ItemSelectEvent = CustomEvent<{ readonly values: readonly string[] }>;

declare global {
  interface HTMLElementEventMap {
    itemselect: ItemSelectEvent;
  }
}

/** ListBox、GridList、Tree に共通の、移る、選ぶ、消えても迷わない */
export function itemList(
  element: HTMLElement,
  options: Pick<SelectableOptions, "items" | "isInner" | "ownsEnter">,
  signal: AbortSignal,
): void {
  const { items } = options;
  // はみ出した一覧は、それ自体が Tab で止まる場所になる(Firefox)。すべて消えたときの移り先にも要る
  if (!element.hasAttribute("tabindex")) element.tabIndex = -1;
  const mode = () =>
    element.hasAttribute("multiple")
      ? "multiple"
      : element.hasAttribute("selectable")
        ? "single"
        : "none";

  const onSelect = (values: readonly string[]) => {
    const event = new CustomEvent("itemselect", {
      bubbles: true,
      cancelable: true,
      detail: { values },
    });
    if (!element.dispatchEvent(event)) return;
    for (const item of items()) {
      item.ariaSelected = String(values.includes(item.dataset["value"] ?? ""));
    }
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
  selectable(element, { ...options, axis: "block", mode, onSelect }, signal);
  keepFocus(element, items, () => element, signal);

  const observer = new MutationObserver(sync);
  observer.observe(element, {
    childList: true,
    subtree: true,
    attributeFilter: ["hidden", "aria-selected"],
  });
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
}
