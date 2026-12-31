const DELAY = 400;
const INTERVAL = 60;

/** 押すと1回、押し続けると繰り返す。キーボードと支援技術の操作は `click` で届く */
export function pressRepeat(button: HTMLElement, action: () => void, signal: AbortSignal): void {
  let timer = 0;
  let repeated = false;

  const stop = () => clearTimeout(timer);
  const repeat = () => {
    // 押している間に使えなくなると、離したことが届かない
    if (button.matches(":disabled")) return;
    repeated = true;
    action();
    timer = window.setTimeout(repeat, INTERVAL);
  };

  button.addEventListener(
    "pointerdown",
    (event) => {
      stop();
      repeated = false;
      if (event.button === 0) timer = window.setTimeout(repeat, DELAY);
    },
    { signal },
  );
  for (const type of ["pointerup", "pointercancel", "pointerleave"] as const) {
    button.addEventListener(type, stop, { signal });
  }
  button.addEventListener("contextmenu", (event) => event.preventDefault(), { signal });
  button.addEventListener(
    "click",
    (event) => {
      stop();
      // 押し続けた後に外で離すと、click が届かないまま残る。キーボードの click は detail が 0
      if (!repeated || event.detail === 0) action();
      repeated = false;
    },
    { signal },
  );
  signal.addEventListener("abort", stop, { once: true });
}
