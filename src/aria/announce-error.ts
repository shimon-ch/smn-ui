import { announce } from "./announce.ts";
import { movedToError } from "./focus-error.ts";
import { observe } from "./observe.ts";

/** 打つたびに文が変わることがある。止まってから1回だけ伝える */
const DELAY = 400;

/**
 * 後から出た誤りの文を読み上げる。初めから出ている文は読まない。
 *
 * 中に置くもの: 誤りが出たときだけ置く `[data-error]` と、先に置いた空の `role="status"`。
 * `data-label` に欄の名前の `id` を書くと、どの欄の誤りかを先に言う。
 * 送った後に `focusErrorAfterSubmit` が誤りの欄へ移ったときは、移った先で読まれるので、黙る。
 */
export function announceError(box: HTMLElement, signal: AbortSignal): void {
  const read = () => box.querySelector("[data-error]")?.textContent.trim() ?? "";
  let last = read();
  let timer = 0;
  const status = box.querySelector("[role=status]");

  const say = () => {
    const field = box.parentElement;
    if (!status || (field && movedToError(field))) return;
    const label = box.ownerDocument.getElementById(box.dataset["label"] ?? "")?.textContent ?? "";
    announce(status, `${label} ${last}`.trim());
  };

  observe(
    box,
    { childList: true, subtree: true, characterData: true },
    () => {
      const text = read();
      if (text === last) return;
      last = text;
      clearTimeout(timer);
      if (text !== "") timer = window.setTimeout(say, DELAY);
      // 直した後に、前の誤りを読ませない
      else if (status) announce(status, "");
    },
    signal,
  );
  signal.addEventListener("abort", () => clearTimeout(timer), { once: true });
}
