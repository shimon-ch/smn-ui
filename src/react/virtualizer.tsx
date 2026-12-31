"use client";
import type { ComponentPropsWithRef } from "react";
import { revealFocus } from "../aria/reveal-focus.ts";
import { classNames, vars } from "./names.ts";
import { useSetup } from "./use-setup.ts";

export interface VirtualizerProps extends Omit<ComponentPropsWithRef<"div">, "ref"> {
  /** 1つの項目のおおよその高さ(px)。描く前の、スクロールの長さを決める */
  itemSize: number;
}

/**
 * 長い一覧のうち、見えていない項目を描かずに済ませる。`ListBox`、`GridList`、`List` の中に置く。
 *
 * 項目は DOM に残すので、ページ内検索、読み上げ、キーボード操作はそのまま働く。
 */
export function Virtualizer({ itemSize, className, ...props }: VirtualizerProps) {
  const ref = useSetup<HTMLDivElement>(revealFocus);
  return (
    <div
      {...props}
      className={classNames("smn-virtualizer", className)}
      ref={ref}
      style={{ ...props.style, ...vars({ "--_item": `${itemSize}px` }) }}
    />
  );
}
