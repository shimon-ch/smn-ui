"use client";
import { type ComponentPropsWithRef, type ReactNode, useId, useMemo } from "react";
import { totalWidth } from "../aria/column-width.ts";
import { scrollFocus } from "../aria/scroll-focus.ts";
import { COLUMN_RESIZER_TAG, type ColumnResizerElement } from "../elements/column-resizer.ts";
import { classNames } from "./names.ts";
import { Popover } from "./popover.tsx";
import { TriggerContext } from "./trigger-context.ts";
import { useElementEvent } from "./use-element-event.ts";
import { useSetup } from "./use-setup.ts";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-column-resizer": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<ColumnResizerElement>,
        ColumnResizerElement
      > & { defer?: boolean };
    }
  }
}

export interface TableProps extends ComponentPropsWithRef<"table"> {
  /** 表の名前。何の表かを書く */
  caption: ReactNode;
  /** 近くの見出しが同じことを書いているとき */
  captionHidden?: boolean;
  /** 縦に送っても、見出しの行を残す。`style` で高さを決めたときに使う */
  stickyHeader?: boolean;
  /** 送る場所に付けるスタイル。高さの上限など */
  scrollClassName?: string;
  /** 覚えておいた列の幅(px)。列の数と同じだけ並べる。書かなければ、中身に合わせて決まる */
  columnWidths?: readonly number[];
  /** 人が列の幅を変え終わった。すべての列の幅を渡す */
  onColumnResize?: (widths: readonly number[]) => void;
}

/** 表。中には標準の `<thead>`、`<tbody>`、`<tr>`、`<th>`、`<td>` を書く */
export function Table({
  caption,
  captionHidden = false,
  stickyHeader = false,
  scrollClassName,
  columnWidths,
  onColumnResize,
  className,
  style,
  children,
  ...props
}: TableProps) {
  const captionId = useId();
  const scroll = useSetup<HTMLDivElement>(scrollFocus);
  useElementEvent(scroll, "columnresize", ({ detail }) => onColumnResize?.(detail.widths));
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
        data-fixed={columnWidths && ""}
        data-sticky={stickyHeader || undefined}
        style={
          columnWidths ? { ...style, tableLayout: "fixed", width: totalWidth(columnWidths) } : style
        }
      >
        <caption className={captionHidden ? "smn-visually-hidden" : undefined} id={captionId}>
          {caption}
        </caption>
        {columnWidths && (
          <colgroup>
            {columnWidths.map((width, index) => (
              <col key={index} style={{ width }} />
            ))}
          </colgroup>
        )}
        {children}
      </table>
    </div>
  );
}

export interface ResizableProps {
  /** 列の幅を変えられるようにする */
  resizable?: boolean;
  /** 幅の下限と上限(px) */
  minWidth?: number;
  maxWidth?: number;
  /** つまみの名前。列の名前に続けて読まれる */
  resizeText?: string;
  /** 押すと開く欄の名前と、値の読み方。`{width}` を置き換える */
  widthText?: string;
  widthValueText?: string;
}

interface ResizerProps extends Omit<ResizableProps, "resizable"> {
  /** 列の名前を書いた要素の `id` */
  headerId: string;
}

function ColumnResizer({
  headerId,
  minWidth = 64,
  maxWidth = 800,
  resizeText = "列の幅を変える",
  widthText = "列の幅",
  widthValueText = "{width}ピクセル",
}: ResizerProps) {
  const ref = useStart<ColumnResizerElement>();
  const popoverId = useId();
  const [buttonId, rangeId] = [`${popoverId}-button`, `${popoverId}-range`];
  const names = `${headerId} ${buttonId}`;
  const trigger = useMemo(() => ({ popoverId }), [popoverId]);
  return (
    <COLUMN_RESIZER_TAG defer ref={ref}>
      <button
        aria-label={resizeText}
        aria-labelledby={names}
        className="smn-column-resizer"
        data-resize=""
        id={buttonId}
        popoverTarget={popoverId}
        type="button"
      />
      <TriggerContext value={trigger}>
        <Popover aria-labelledby={names}>
          <div className="smn-field">
            <label className="smn-label" htmlFor={rangeId}>
              {widthText}
            </label>
            <div className="smn-slider">
              <input id={rangeId} max={maxWidth} min={minWidth} step={8} type="range" />
              <output aria-live="off" data-text={widthValueText} htmlFor={rangeId} />
            </div>
          </div>
        </Popover>
      </TriggerContext>
    </COLUMN_RESIZER_TAG>
  );
}

export interface ColumnHeaderProps
  extends Omit<ComponentPropsWithRef<"th">, "aria-label" | "aria-labelledby">, ResizableProps {}

/** 列の見出し。`resizable` を付けないなら、標準の `<th scope="col">` で足りる */
export function ColumnHeader({
  resizable = false,
  minWidth,
  maxWidth,
  resizeText,
  widthText,
  widthValueText,
  children,
  ...props
}: ColumnHeaderProps) {
  const textId = useId();
  return (
    // 列の名前に、つまみの名前を混ぜない
    <th scope="col" {...props} aria-labelledby={resizable ? textId : undefined}>
      <span id={textId}>{children}</span>
      {resizable && (
        <ColumnResizer
          headerId={textId}
          {...{ minWidth, maxWidth, resizeText, widthText, widthValueText }}
        />
      )}
    </th>
  );
}

export type SortDirection = "ascending" | "descending";

export interface SortHeaderProps
  extends
    Omit<ComponentPropsWithRef<"th">, "aria-sort" | "aria-label" | "aria-labelledby">,
    ResizableProps {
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
  resizable = false,
  minWidth,
  maxWidth,
  resizeText,
  widthText,
  widthValueText,
  className,
  children,
  ...props
}: SortHeaderProps) {
  const hintId = useId();
  const textId = `${hintId}-text`;
  return (
    <th
      scope="col"
      {...props}
      aria-labelledby={resizable ? textId : undefined}
      aria-sort={direction}
      className={classNames("smn-sort-header", className)}
    >
      <button
        aria-describedby={hintId}
        id={textId}
        onClick={() => onSort(direction === "ascending" ? "descending" : "ascending")}
        type="button"
      >
        {children}
      </button>
      <span hidden id={hintId}>
        {sortText}
      </span>
      {resizable && (
        <ColumnResizer
          headerId={textId}
          {...{ minWidth, maxWidth, resizeText, widthText, widthValueText }}
        />
      )}
    </th>
  );
}
