const INVALID = '[aria-invalid="true"]';
const FOCUSABLE = "input:enabled, select:enabled, textarea:enabled, button:enabled, [tabindex]";

/** 誤りの欄へ移ったばかりとみなす時間 */
const JUST_MOVED = 1000;

interface Move {
  readonly target: HTMLElement;
  readonly time: number;
  /** もうその欄にいた。`focus` を呼んでも、何も読まれない */
  readonly stayed: boolean;
}

const moves = new WeakMap<HTMLElement, Move>();

/** 送った後に誤りの欄へ移り、そこで誤りが読まれたか。`field` は、誤りの文を持つ欄 */
export function movedToError(field: HTMLElement): boolean {
  const form = field.closest("form");
  const move = form && moves.get(form);
  if (!move || performance.now() - move.time > JUST_MOVED) return false;
  return !(move.stayed && field.contains(move.target));
}

/** 最初の誤りの欄へ移る。`fieldset` や `radiogroup` が誤りのときは、中の最初の欄へ移る */
export function focusError(form: HTMLElement): boolean {
  for (const invalid of form.querySelectorAll<HTMLElement>(INVALID)) {
    const target = invalid.matches(FOCUSABLE)
      ? invalid
      : invalid.querySelector<HTMLElement>(FOCUSABLE);
    if (!target) continue;
    const stayed = target === form.ownerDocument.activeElement;
    moves.set(form, { target, time: performance.now(), stayed });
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
  let waiting = false;
  const stop = () => {
    waiting = false;
    observer.disconnect();
  };
  const check = () => {
    if (waiting && focusError(form)) stop();
  };
  const observer = new MutationObserver(check);
  form.addEventListener(
    "submit",
    () => {
      stop();
      waiting = true;
      observer.observe(form, {
        attributeFilter: ["aria-invalid"],
        childList: true,
        subtree: true,
      });
      // 前から出ている誤りは、変化として届かない
      setTimeout(check);
    },
    { signal },
  );
  form.addEventListener("input", stop, { signal });
  signal.addEventListener("abort", stop, { once: true });
}
