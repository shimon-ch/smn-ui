"use client";
import { createContext, type HTMLAttributes, useContext } from "react";
import { REORDER_TAG, type ReorderElement } from "../elements/reorder.ts";
import { IconButton, type IconButtonProps } from "./button.tsx";
import { Icon } from "./icon.tsx";
import { Menu, MenuItem, MenuTrigger } from "./menu.tsx";
import { classNames } from "./names.ts";
import { useElementEvent } from "./use-element-event.ts";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-reorder": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<ReorderElement>,
        ReorderElement
      > & { defer?: boolean };
    }
  }
}

const TEXTS = {
  handleText: "{label}を動かす",
  upText: "上へ動かす",
  downText: "下へ動かす",
  firstText: "いちばん上へ動かす",
  lastText: "いちばん下へ動かす",
};

const Texts = createContext<typeof TEXTS | null>(null);

export interface ReorderProps extends HTMLAttributes<HTMLElement>, Partial<typeof TEXTS> {
  /**
   * 並べ替えた。番号は 0 からで、`to` は動かした後の番号。その場で並べ替える。
   * 配列なら `moveItem(items, from, to)` で足りる
   */
  onReorder: (from: number, to: number) => void;
  /** 動いた先の知らせ。`{label}`、`{position}`、`{count}` を置き換える */
  movedText?: string;
}

/** 中の一覧か表を、並べ替えられるようにする。行には `ReorderHandle` を1つずつ置く */
export function Reorder({
  onReorder,
  handleText = TEXTS.handleText,
  upText = TEXTS.upText,
  downText = TEXTS.downText,
  firstText = TEXTS.firstText,
  lastText = TEXTS.lastText,
  movedText = "{label}を{count}件中{position}番目に動かしました",
  className,
  children,
  ...props
}: ReorderProps) {
  const ref = useStart<ReorderElement>();
  useElementEvent(ref, "reorder", ({ target, detail }) => {
    if (target === ref.current) onReorder(detail.from, detail.to);
  });
  return (
    <REORDER_TAG {...props} className={classNames("smn-reorder", className)} defer ref={ref}>
      <Texts value={{ handleText, upText, downText, firstText, lastText }}>{children}</Texts>
      <span className="smn-visually-hidden" data-moved={movedText} role="status" />
    </REORDER_TAG>
  );
}

export interface ReorderHandleProps extends Omit<IconButtonProps, "label" | "children"> {
  /** 行の名前。つまみの名前と、動いた先の知らせに使う */
  label: string;
}

/** 引くと行が動き、押すと行き先のメニューが開くつまみ。Alt と上下の矢印でも動く */
export function ReorderHandle({ label, className, ...props }: ReorderHandleProps) {
  const texts = useContext(Texts);
  if (!texts) throw new Error("ReorderHandle は Reorder の中に置く");
  return (
    <MenuTrigger>
      <IconButton
        aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
        variant="quiet"
        {...props}
        className={classNames("smn-reorder-handle", className)}
        data-reorder={label}
        label={texts.handleText.replace("{label}", () => label)}
      >
        <Icon fill="currentColor" strokeWidth="0">
          {[5, 12, 19].map((y) => (
            <path
              d={`M7.25 ${y}a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0zm6 0a1.75 1.75 0 1 0 3.5 0a1.75 1.75 0 1 0-3.5 0z`}
              key={y}
            />
          ))}
        </Icon>
      </IconButton>
      <Menu>
        <MenuItem data-move="up">{texts.upText}</MenuItem>
        <MenuItem data-move="down">{texts.downText}</MenuItem>
        <MenuItem data-move="first">{texts.firstText}</MenuItem>
        <MenuItem data-move="last">{texts.lastText}</MenuItem>
      </Menu>
    </MenuTrigger>
  );
}
