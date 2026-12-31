"use client";
import { createContext } from "react";

/** ボタンと、それが開くものを結び付ける。`id` は `useId` で作り、サーバーとブラウザで揃える */
export interface TriggerContextValue {
  readonly popoverId?: string;
  /** Menu を開くボタンに付ける `id`。Menu の名前になる */
  readonly menuButtonId?: string;
  readonly tooltipId?: string;
  readonly dialogId?: string;
  /** 乗ったとき、フォーカスしたときに開く Popover */
  readonly previewId?: string;
  /** 入っている Popover。`PopoverClose` が閉じる相手 */
  readonly closesPopover?: string;
  /** 入っている Dialog。`DialogClose` が閉じる相手 */
  readonly closes?: string;
}

export const TriggerContext = createContext<TriggerContextValue>({});
