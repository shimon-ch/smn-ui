/** 中身と属性の変化を、中断されるまで見張る */
export function observe(
  target: Node,
  options: MutationObserverInit,
  onChange: () => void,
  signal: AbortSignal,
): void {
  const observer = new MutationObserver(onChange);
  observer.observe(target, options);
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
}
