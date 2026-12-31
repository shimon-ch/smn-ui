import { setInputValue } from "./set-value.ts";

/** `[data-clear]` のボタンと Esc で、中の `input` を空にする */
export function clearable(root: HTMLElement, signal: AbortSignal): void {
  const clear = (): boolean => {
    const input = root.querySelector("input");
    if (!input || input.value === "" || input.disabled || input.readOnly) return false;
    setInputValue(input, "");
    input.focus();
    return true;
  };

  root.addEventListener(
    "click",
    ({ target }) => {
      if (target instanceof Element && target.closest("[data-clear]")) clear();
    },
    { signal },
  );
  root.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || event.isComposing || event.defaultPrevented) return;
      // 1回目の Esc は文だけを消す。中身が消えたうえに、外のダイアログまで閉じないようにする
      if (event.target instanceof HTMLInputElement && clear()) event.preventDefault();
    },
    { signal },
  );
}
