/**
 * フォーカスした項目を、見えるところまで送る。
 *
 * ブラウザは普通これを自分でする。`content-visibility: auto` で描くのを省いた項目では、
 * Safari がしない(WebKit で確かめた)。
 */
export function revealFocus(container: HTMLElement, signal: AbortSignal): void {
  container.addEventListener(
    "focusin",
    ({ target }) => {
      if (target instanceof Element) target.scrollIntoView({ block: "nearest", inline: "nearest" });
    },
    { signal },
  );
}
