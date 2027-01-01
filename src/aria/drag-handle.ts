/** つまみを引いている間に呼ぶ。最後に `drop` か `cancel` のどちらかを1度だけ呼ぶ */
export interface HandleDrag {
  /** 押した場所からの距離と、今の場所 */
  move(delta: { readonly x: number; readonly y: number }, event: PointerEvent): void;
  drop(): void;
  /** Esc か、ブラウザが指の動きを取り上げたとき。元へ戻す */
  cancel(): void;
}

/** 押したときの手の揺れを、引いたと数えない長さ(px) */
const SLOP = 4;

/**
 * 押すこともできるつまみを、引いて動かせるようにする。引いた後は、`click` を起こさない。
 *
 * つまみには `touch-action: none` が要る。なければ、指で引くとページが送られる。
 *
 * @param find 押したものから、つまみを探す
 * @param begin 引き始めたときに呼ぶ。`null` を返すと始めない
 */
export function dragHandle(
  root: HTMLElement,
  find: (target: Element) => HTMLElement | null,
  begin: (handle: HTMLElement) => HandleDrag | null,
  signal: AbortSignal,
): void {
  const doc = root.ownerDocument;
  let held: { id: number; x: number; y: number; handle: HTMLElement } | null = null;
  let drag: HandleDrag | null = null;
  let dragged = false;

  const end = (how: "drop" | "cancel") => {
    const ending = drag;
    drag = null;
    held = null;
    ending?.[how]();
  };

  root.addEventListener(
    "pointerdown",
    (event) => {
      dragged = false;
      if (event.button !== 0 || held || !(event.target instanceof Element)) return;
      const handle = find(event.target);
      if (!handle) return;
      held = { id: event.pointerId, x: event.clientX, y: event.clientY, handle };
      handle.setPointerCapture(event.pointerId);
    },
    { signal },
  );
  doc.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerId !== held?.id) return;
      const delta = { x: event.clientX - held.x, y: event.clientY - held.y };
      if (!drag) {
        if (dragged || Math.hypot(delta.x, delta.y) < SLOP) return;
        drag = begin(held.handle);
        if (!drag) return;
        dragged = true;
      }
      drag.move(delta, event);
    },
    { signal },
  );
  doc.addEventListener(
    "pointerup",
    (event) => {
      if (event.pointerId === held?.id) end("drop");
      // click は、この直後に届く。指で引いたときは届かないので、次に押したものまで止めない
      if (dragged) setTimeout(() => (dragged = false));
    },
    { signal },
  );
  // つまみが画面から消えたときは、document に届く
  for (const type of ["pointercancel", "lostpointercapture"] as const) {
    doc.addEventListener(
      type,
      (event) => {
        if (event.pointerId === held?.id) end("cancel");
      },
      { signal },
    );
  }
  root.addEventListener(
    "click",
    (event) => {
      if (!dragged || event.detail === 0) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { signal, capture: true },
  );
  doc.addEventListener(
    "keydown",
    (event) => {
      if (!drag || event.key !== "Escape") return;
      // 外側の Dialog まで閉じないようにする
      event.preventDefault();
      end("cancel");
    },
    { signal, capture: true },
  );
  signal.addEventListener("abort", () => end("cancel"), { once: true });
}
