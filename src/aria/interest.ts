/**
 * `interestfor` を持つボタンとリンクで、指した先のポップオーバーを開け閉めする。
 *
 * ブラウザが interest invokers を持つときは、何もしない。持たないときに、Open UI の説明書が
 * 定める振る舞いのうち、ポップオーバーを開け閉めする部分だけを補う。
 */

/** Chromium が `interest-delay` の `normal` に使う値に合わせる */
const SHOW_DELAY = 250;
const HIDE_DELAY = 150;
const LONG_PRESS = 500;
/** 指がこれより動いたら、長押しでなくスクロールとみなす */
const LONG_PRESS_SLOP = 10;

interface Shown {
  readonly trigger: Element;
  readonly target: HTMLElement;
  /** 長押しで開いたもの。指は「乗ったまま」がないので、離しただけでは閉じない */
  readonly explicit: boolean;
}

export const supportsInterest = (): boolean => "interestForElement" in HTMLButtonElement.prototype;

/** 押して開いたメニューなどの上には、説明を重ねない。Esc が説明を閉じるのに使われてしまう */
export const hasOpened = (trigger: unknown): boolean =>
  trigger instanceof HTMLButtonElement &&
  trigger.popoverTargetElement?.matches(":popover-open") === true;

interface Watch {
  readonly users: Set<AbortSignal>;
  readonly stop: AbortController;
}

const watches = new WeakMap<Document, Watch>();

/** 何度呼んでも、見張りは文書に1つだけ置く。すべての `signal` が中断されたら外す */
export function interest(root: Document, signal: AbortSignal): void {
  if (supportsInterest() || signal.aborted) return;
  const watch = watches.get(root) ?? { users: new Set(), stop: new AbortController() };
  if (watch.users.size === 0) {
    watches.set(root, watch);
    watchInterest(root, watch.stop.signal);
  }
  watch.users.add(signal);
  const leave = () => {
    watch.users.delete(signal);
    if (watch.users.size > 0) return;
    watch.stop.abort();
    watches.delete(root);
  };
  signal.addEventListener("abort", leave, { once: true });
}

/** 中に操作できるものを置けるほう。補足だけの Tooltip は、説明として読まれるので、開いたことは伝えない */
const setExpanded = ({ trigger, target }: Shown, expanded: boolean) => {
  if (target.role !== "tooltip") trigger.ariaExpanded = String(expanded);
};

function watchInterest(root: Document, signal: AbortSignal): void {
  let shown: Shown | null = null;
  let over: Element | null = null;
  let focused: Element | null = null;
  /** 閉じたばかりのもの。離れるまで開き直さない */
  let dismissed: Element | null = null;
  let pending: { trigger: Element | null; timer: number } | null = null;
  let press: { x: number; y: number; timer: number } | null = null;
  let swallowClick = false;

  const options = { signal, capture: true };

  const cancelPending = () => {
    clearTimeout(pending?.timer);
    pending = null;
  };
  const cancelPress = () => {
    clearTimeout(press?.timer);
    press = null;
  };

  const triggerAt = (node: EventTarget | null): Element | null => {
    if (!(node instanceof Element)) return null;
    if (shown?.target.contains(node)) return shown.trigger;
    return node.closest("button[interestfor]:enabled, a[interestfor][href]");
  };

  const targetOf = (trigger: Element): HTMLElement | null => {
    const target = root.getElementById(trigger.getAttribute("interestfor") ?? "");
    return target?.popover ? target : null;
  };

  const hide = () => {
    cancelPending();
    const closing = shown;
    if (!closing) return;
    shown = null;
    setExpanded(closing, false);
    if (!closing.target.matches(":popover-open")) return;
    // 中にいるまま閉じると、フォーカスがページの先頭へ戻る
    const inside = closing.target.contains(root.activeElement);
    if (inside && closing.trigger instanceof HTMLElement) closing.trigger.focus();
    closing.target.hidePopover();
  };

  const show = (trigger: Element, explicit: boolean) => {
    cancelPending();
    const target = targetOf(trigger);
    // すでに開いているものは、別の操作で開いた。横取りしない
    if (!trigger.isConnected || !target || target.matches(":popover-open")) return;
    if (hasOpened(trigger)) return;
    hide();
    // source を渡すと、CSS の位置合わせが trigger を基準にする
    target.showPopover(trigger instanceof HTMLElement ? { source: trigger } : {});
    if (!target.matches(":popover-open")) return;
    shown = { trigger, target, explicit };
    setExpanded(shown, true);
  };

  const update = () => {
    const wanted = over ?? focused;
    if (dismissed && wanted !== dismissed) dismissed = null;
    if (wanted && wanted === dismissed) return;
    if (wanted === (shown?.trigger ?? null)) return cancelPending();
    if (pending && pending.trigger === wanted) return;
    cancelPending();
    if (wanted) {
      // 1つ開いているときは、隣へ移ったらすぐ開く
      const timer = window.setTimeout(() => show(wanted, false), shown ? 0 : SHOW_DELAY);
      pending = { trigger: wanted, timer };
    } else if (shown && !shown.explicit) {
      pending = { trigger: null, timer: window.setTimeout(hide, HIDE_DELAY) };
    }
  };

  root.addEventListener(
    "pointerover",
    (event) => {
      // 指で触れたときに作られる「乗った」は、本人の意図ではない
      if (event.pointerType === "touch") return;
      over = triggerAt(event.target);
      update();
    },
    options,
  );
  root.addEventListener(
    "pointerout",
    (event) => {
      if (event.pointerType === "touch" || event.relatedTarget) return;
      over = null;
      update();
    },
    options,
  );
  root.addEventListener(
    "focusin",
    (event) => {
      const trigger = triggerAt(event.target);
      focused = trigger?.matches(":focus-visible") || trigger === shown?.trigger ? trigger : null;
      update();
    },
    options,
  );
  root.addEventListener(
    "focusout",
    () => {
      focused = null;
      update();
    },
    options,
  );

  root.addEventListener(
    "keydown",
    (event) => {
      if (event.key !== "Escape" || event.isComposing || !shown) return;
      // ダイアログの中で開いていても、1回目の Esc は説明だけを閉じる
      event.preventDefault();
      event.stopPropagation();
      dismissed = shown.trigger;
      hide();
    },
    options,
  );

  root.addEventListener(
    "toggle",
    (event) => {
      if (!shown || event.target !== shown.target || shown.target.matches(":popover-open")) return;
      dismissed = shown.trigger;
      setExpanded(shown, false);
      shown = null;
      cancelPending();
    },
    options,
  );

  root.addEventListener(
    "pointerdown",
    (event) => {
      swallowClick = false;
      cancelPress();
      const trigger = triggerAt(event.target);
      if (shown?.explicit && trigger !== shown.trigger) hide();
      // リンクの長押しには、OS のメニューがある。取り上げない
      if (event.pointerType !== "touch" || !(trigger instanceof HTMLButtonElement)) return;
      if (trigger === shown?.trigger) return;
      const timer = window.setTimeout(() => {
        press = null;
        show(trigger, true);
        swallowClick = shown?.trigger === trigger;
      }, LONG_PRESS);
      press = { x: event.clientX, y: event.clientY, timer };
    },
    options,
  );
  root.addEventListener(
    "pointermove",
    (event) => {
      if (!press) return;
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > LONG_PRESS_SLOP) {
        cancelPress();
      }
    },
    options,
  );
  root.addEventListener("pointerup", cancelPress, options);
  root.addEventListener("pointercancel", cancelPress, options);
  root.addEventListener(
    "click",
    (event) => {
      if (!swallowClick) return;
      // 長押しで説明を読んだだけの人に、ボタンを押させない
      swallowClick = false;
      event.preventDefault();
      event.stopPropagation();
    },
    options,
  );
  root.addEventListener(
    "contextmenu",
    (event) => {
      if (swallowClick || press) event.preventDefault();
    },
    options,
  );

  signal.addEventListener(
    "abort",
    () => {
      cancelPress();
      hide();
    },
    { once: true },
  );
}
