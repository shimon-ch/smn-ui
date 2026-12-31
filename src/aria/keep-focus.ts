/**
 * フォーカスしていた項目が消えたら、同じ場所に来た項目へ移す。最後の1つが消えたら `empty` へ移す。
 * 何もしないと、ページの先頭から読み直すことになる。
 */
export function keepFocus(
  container: HTMLElement,
  items: () => readonly HTMLElement[],
  empty: () => HTMLElement | null,
  signal: AbortSignal,
): void {
  let last: { item: HTMLElement; index: number } | null = null;

  const remember = () => {
    const all = items();
    const index = all.findIndex((item) => item.contains(document.activeElement));
    const item = all[index];
    last = item ? { item, index } : null;
  };

  container.addEventListener("focusin", remember, { signal });
  container.addEventListener(
    "focusout",
    ({ target, relatedTarget }) => {
      // 消えたときの focusout では、移る先がない。人が離れたときだけ忘れる
      if (relatedTarget || (target instanceof Element && target.isConnected)) {
        queueMicrotask(() => {
          if (last?.item.isConnected) remember();
        });
      }
    },
    { signal },
  );

  const observer = new MutationObserver(() => {
    if (!last || last.item.isConnected) return remember();
    const all = items();
    const next = all[Math.min(last.index, all.length - 1)] ?? empty();
    last = null;
    next?.focus();
  });
  observer.observe(container, { childList: true, subtree: true });
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
}
