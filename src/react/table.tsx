"use client";
import { type ComponentPropsWithRef, type ReactNode, useId } from "react";
import { scrollFocus } from "../aria/scroll-focus.ts";
import { classNames } from "./names.ts";
import { useSetup } from "./use-setup.ts";

export interface TableProps extends ComponentPropsWithRef<"table"> {
  /** 表の名前。何の表かを書く */
  caption: ReactNode;
  /** 近くの見出しが同じことを書いているとき */
  captionHidden?: boolean;
  /** 縦に送っても、見出しの行を残す。`style` で高さを決めたときに使う */
  stickyHeader?: boolean;
  /** 送る場所に付けるスタイル。高さの上限など */
  scrollClassName?: string;
}

/** 表。中には標準の `<thead>`、`<tbody>`、`<tr>`、`<th>`、`<td>` を書く */
export function Table({
  caption,
  captionHidden = false,
  stickyHeader = false,
  scrollClassName,
  className,
  children,
  ...props
}: TableProps) {
  const captionId = useId();
  const scroll = useSetup<HTMLDivElement>(scrollFocus);
  return (
    <div
      aria-labelledby={captionId}
      className={classNames("smn-table-scroll", scrollClassName)}
      ref={scroll}
      role="group"
    >
      <table
        {...props}
        className={classNames("smn-table", className)}
        data-sticky={stickyHeader || undefined}
      >
        <caption className={captionHidden ? "smn-visually-hidden" : undefined} id={captionId}>
          {caption}
        </caption>
        {children}
      </table>
    </div>
  );
}

export type SortDirection = "ascending" | "descending";

export interface SortHeaderProps extends Omit<ComponentPropsWithRef<"th">, "aria-sort"> {
  /** この列で並べているときの向き */
  direction?: SortDirection | undefined;
  /** 押したときに、次の向きを渡す。並べ替えるのは使う側 */
  onSort: (direction: SortDirection) => void;
  /** ボタンの補足 */
  sortText?: string;
}

/** 押すと並べ替える列の見出し */
export function SortHeader({
  direction,
  onSort,
  sortText = "並べ替え",
  className,
  children,
  ...props
}: SortHeaderProps) {
  const hintId = useId();
  return (
    <th
      scope="col"
      {...props}
      aria-sort={direction}
      className={classNames("smn-sort-header", className)}
    >
      <button
        aria-describedby={hintId}
        onClick={() => onSort(direction === "ascending" ? "descending" : "ascending")}
        type="button"
      >
        {children}
      </button>
      <span hidden id={hintId}>
        {sortText}
      </span>
    </th>
  );
}
