import type { ComponentPropsWithRef, ReactNode } from "react";
import { Icon } from "./icon.tsx";
import { classNames } from "./names.ts";

export interface TextProps extends ComponentPropsWithRef<"p"> {
  size?: "small" | "medium" | "large";
  /** 補助の文 */
  muted?: boolean;
}

/** 段落 */
export function Text({ size, muted, className, ...props }: TextProps) {
  return (
    <p
      {...props}
      className={classNames("smn-text", className)}
      data-muted={muted || undefined}
      data-size={size}
    />
  );
}

export interface HeadingProps extends ComponentPropsWithRef<"h2"> {
  /** ページの中の深さ。大きさで選ばず、前の見出しの1つ下にする */
  level: 1 | 2 | 3 | 4 | 5 | 6;
  /** 見た目の大きさだけを変える */
  size?: 1 | 2 | 3 | 4;
}

export function Heading({ level, size, className, children, ...props }: HeadingProps) {
  const Tag = `h${level}` as const;
  return (
    <Tag
      {...props}
      className={classNames("smn-heading", className)}
      data-size={size ?? Math.min(level, 4)}
    >
      {children}
    </Tag>
  );
}

export interface LinkProps extends ComponentPropsWithRef<"a"> {
  href: string;
  children: ReactNode;
  /** `target="_blank"` のときに添える文 */
  newTabText?: string;
}

/** 別の場所へ移る。その場で何かをするものは `Button` を使う */
export function Link({
  className,
  children,
  newTabText = "(新しいタブで開く)",
  ...props
}: LinkProps) {
  return (
    <a {...props} className={classNames("smn-link", className)}>
      {children}
      {props.target === "_blank" && (
        // 戻るボタンで戻れなくなることを、開く前に知らせる
        <Icon label={newTabText}>
          <path d="M14 5h5v5M19 5l-8 8M10 6H5v13h13v-5" />
        </Icon>
      )}
    </a>
  );
}

export type KeyboardProps = ComponentPropsWithRef<"kbd">;

/** 押すキー */
export function Keyboard({ className, ...props }: KeyboardProps) {
  return <kbd {...props} className={classNames("smn-keyboard", className)} />;
}

export interface SeparatorProps extends ComponentPropsWithRef<"hr"> {
  orientation?: "horizontal" | "vertical";
}

/** 話題の区切り。見た目だけの線は、CSS の `border` で引く */
export function Separator({ orientation = "horizontal", className, ...props }: SeparatorProps) {
  return (
    <hr
      {...props}
      aria-orientation={orientation === "vertical" ? orientation : undefined}
      className={classNames("smn-separator", className)}
    />
  );
}

interface ListOptions {
  /** 印。`none` でも、一覧であることと件数は読み上げられる */
  marker?: "bullet" | "none";
}

export type ListProps =
  | (ComponentPropsWithRef<"ul"> & ListOptions & { ordered?: false })
  | (ComponentPropsWithRef<"ol"> & { ordered: true });

/** 項目を並べる。順番に意味があるときは `ordered` */
export function List(props: ListProps) {
  if (props.ordered) {
    const { ordered: _, className, ...rest } = props;
    return <ol {...rest} className={classNames("smn-list", className)} />;
  }
  const { ordered: _, marker = "bullet", className, ...rest } = props;
  return (
    <ul
      {...rest}
      className={classNames("smn-list", className)}
      data-marker={marker}
      // Safari は、印を消した一覧を、一覧として読み上げない
      role={marker === "none" ? "list" : undefined}
    />
  );
}
