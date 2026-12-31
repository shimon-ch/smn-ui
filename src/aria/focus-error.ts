const INVALID = '[aria-invalid="true"]';
const FOCUSABLE = "input:enabled, select:enabled, textarea:enabled, button:enabled, [tabindex]";

/** 最初の誤りの欄へ移る。`fieldset` や `radiogroup` が誤りのときは、中の最初の欄へ移る */
export function focusError(form: HTMLElement): boolean {
  for (const invalid of form.querySelectorAll<HTMLElement>(INVALID)) {
    const target = invalid.matches(FOCUSABLE)
      ? invalid
      : invalid.querySelector<HTMLElement>(FOCUSABLE);
    if (!target) continue;
    target.focus();
    return true;
  }
  return false;
}

/**
 * 送った後に誤りが出たら、最初の誤りの欄へ移る。サーバーの返事を待つ間も見張る。
 * 送った人が次を打ち始めたら、見張るのをやめる。打っている途中で欄が変わるのを防ぐため。
 */
export function focusErrorAfterSubmit(form: HTMLFormElement, signal: AbortSignal): void {
  const observer = new MutationObserver(() => {
    if (focusError(form)) observer.disconnect();
  });
  form.addEventListener(
    "submit",
    () => {
      observer.disconnect();
      observer.observe(form, {
        attributeFilter: ["aria-invalid"],
        childList: true,
        subtree: true,
      });
      // 前から出ている誤りは、変化として届かない
      setTimeout(() => {
        if (!signal.aborted && focusError(form)) observer.disconnect();
      });
    },
    { signal },
  );
  form.addEventListener("input", () => observer.disconnect(), { signal });
  signal.addEventListener("abort", () => observer.disconnect(), { once: true });
}
