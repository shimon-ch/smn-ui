/** 端に触れているだけのときは、重なっていると数えない */
function overlaps(a: DOMRect, b: DOMRect): boolean {
  return (
    Math.min(a.right, b.right) - Math.max(a.left, b.left) >= 1 &&
    Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) >= 1
  );
}

/**
 * 端から出した面を、指で払うか、外を押して閉じる。
 *
 * 払う動きはブラウザのスクロールに任せる。`dialog` を横か縦に送れるようにし、`panel` が見えなくなる
 * ところまで送られたら閉じる。開いたときの位置は、スクロールの始まり(0)に置く。
 */
export function swipeDismiss(
  dialog: HTMLDialogElement,
  panel: HTMLElement,
  signal: AbortSignal,
): void {
  /** 閉じてよいかは、`cancel` を受けた側が決める */
  const request = () => {
    if (!dialog.dispatchEvent(new Event("cancel", { cancelable: true }))) return false;
    dialog.close();
    return true;
  };
  const rewind = () => dialog.scrollTo({ left: 0, top: 0, behavior: "instant" });

  /** 開いてから触ったか */
  let touched = false;
  dialog.addEventListener(
    "scroll",
    () => {
      if (!dialog.open || (dialog.scrollLeft === 0 && dialog.scrollTop === 0)) return;
      // 出てくる途中の面の中にフォーカスが当たると、そこを見せようとして、ブラウザが送ることがある
      if (!touched) return rewind();
      if (overlaps(panel.getBoundingClientRect(), dialog.getBoundingClientRect())) return;
      // もう見えないので、閉じる動きを重ねない
      dialog.dataset["swiped"] = "";
      // 次に開いたときのために戻す。同じ処理の中で閉じるので、戻ったところは見えない
      rewind();
      if (!request()) delete dialog.dataset["swiped"];
    },
    { signal },
  );

  // 文を選びながら外で離しても閉じないように、押し始めた場所も見る
  let pressed = false;
  dialog.addEventListener(
    "pointerdown",
    ({ target }) => {
      pressed = target === dialog;
      touched = true;
    },
    { signal },
  );
  dialog.addEventListener(
    "click",
    ({ target }) => {
      if (pressed && target === dialog) request();
      pressed = false;
    },
    { signal },
  );
  dialog.addEventListener(
    "close",
    () => {
      delete dialog.dataset["swiped"];
      touched = false;
    },
    { signal },
  );
}
