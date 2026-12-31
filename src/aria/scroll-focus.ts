/**
 * はみ出しているときだけ、Tab で移れるようにする。キーボードだけの人が、矢印キーで送れるように
 * するため。はみ出していないのに移れると、何もできない場所で止まる。
 */
export function scrollFocus(element: HTMLElement, signal: AbortSignal): void {
  const update = () => {
    const { scrollWidth, clientWidth, scrollHeight, clientHeight } = element;
    if (scrollWidth > clientWidth || scrollHeight > clientHeight) element.tabIndex = 0;
    else if (element !== element.ownerDocument.activeElement) element.removeAttribute("tabindex");
  };
  const observer = new ResizeObserver(update);
  observer.observe(element);
  for (const child of element.children) observer.observe(child);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
}
