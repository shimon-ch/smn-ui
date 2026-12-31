"use client";
import { createContext } from "react";

/** ボタンと、それが開くものを結び付ける。`id` は `useId` で作り、サーバーとブラウザで揃える */
export interface TriggerContextValue {
  readonly popoverId?: string;
  readonly tooltipId?: string;
}

export const TriggerContext = createContext<TriggerContextValue>({});
