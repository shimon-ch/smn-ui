"use client";
import { type RefObject, useLayoutEffect } from "react";
import { flushSync } from "react-dom";

/**
 * 要素が出すイベントを受ける。JSX に `on…` で渡すと、サーバーで描いた要素に付かない(React 19.3 で確認)。
 *
 * React は、自前のイベントを急ぎと見なさず、描き直しを後に回す。続けて操作されると、次の操作が
 * 古い画面を読み、前の変化を失う。だから、その場で描き直す。
 */
export function useElementEvent<K extends keyof HTMLElementEventMap>(
  ref: RefObject<HTMLElement | null>,
  type: K,
  onEvent: (event: HTMLElementEventMap[K]) => void,
): void {
  // 画面と同時に入れ替える。`useEffect` では、古い値を見る処理がしばらく残る
  useLayoutEffect(() => {
    const element = ref.current;
    const listener = (event: HTMLElementEventMap[K]) => flushSync(() => onEvent(event));
    element?.addEventListener(type, listener);
    return () => element?.removeEventListener(type, listener);
  });
}
