"use client";
import { type ComponentPropsWithRef, type ReactNode, useId } from "react";
import { classNames, type Named } from "./names.ts";

export type NavigationBarProps = Omit<
  ComponentPropsWithRef<"nav">,
  "aria-label" | "aria-labelledby"
> &
  Named & {
    /** `NavigationItem` と `NavigationGroup` */
    children: ReactNode;
  };

/** サイトの行き先を並べる。操作を並べる `MenuBar` とは別のもの */
export function NavigationBar({ className, children, ...props }: NavigationBarProps) {
  return (
    <nav {...props} className={classNames("smn-navigation", className)}>
      <ul>{children}</ul>
    </nav>
  );
}

export interface NavigationItemProps extends ComponentPropsWithRef<"li"> {
  /** リンクを1つ。今いるページのリンクには `aria-current="page"` を付ける */
  children: ReactNode;
}

export function NavigationItem(props: NavigationItemProps) {
  return <li {...props} />;
}

export interface NavigationGroupProps {
  /** 開くボタンの文字 */
  label: ReactNode;
  /** `NavigationItem` */
  children: ReactNode;
}

export function NavigationGroup({ label, children }: NavigationGroupProps) {
  const id = useId();
  return (
    <li>
      <button className="smn-navigation-button" popoverTarget={id} type="button">
        {label}
      </button>
      {/* 押すのは中のリンク。ここでは、その知らせを受け取るだけ */}
      {/* oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-noninteractive-element-interactions */}
      <ul
        className="smn-popover smn-navigation-list"
        id={id}
        onClick={(event) => {
          // ページを読み直さずに移るアプリでは、開いたまま残る
          const link = event.target instanceof Element && event.target.closest("a");
          if (link) event.currentTarget.hidePopover();
        }}
        popover="auto"
      >
        {children}
      </ul>
    </li>
  );
}

export interface BreadcrumbProps extends Omit<ComponentPropsWithRef<"nav">, "aria-labelledby"> {
  /** `BreadcrumbItem` を、上の階層から順に */
  children: ReactNode;
}

export function Breadcrumb({
  "aria-label": label = "現在の場所",
  className,
  children,
  ...props
}: BreadcrumbProps) {
  return (
    <nav {...props} aria-label={label} className={classNames("smn-breadcrumb", className)}>
      <ol>{children}</ol>
    </nav>
  );
}

export interface BreadcrumbItemProps extends ComponentPropsWithRef<"li"> {
  /** リンクを1つ。`current` なら文字だけでよい */
  children: ReactNode;
  /** 今いるページ */
  current?: boolean;
}

export function BreadcrumbItem({ current = false, children, ...props }: BreadcrumbItemProps) {
  return <li {...props}>{current ? <span aria-current="page">{children}</span> : children}</li>;
}

export type NavigationTreeProps = Omit<
  ComponentPropsWithRef<"nav">,
  "aria-label" | "aria-labelledby"
> &
  Named & {
    /** `NavigationTreeItem` と `NavigationTreeGroup` */
    children: ReactNode;
  };

/** 階層のある行き先を並べる。選ぶための `Tree` とは別のもの */
export function NavigationTree({ className, children, ...props }: NavigationTreeProps) {
  return (
    <nav {...props} className={classNames("smn-navigation-tree", className)}>
      <ul>{children}</ul>
    </nav>
  );
}

/** リンクを1つ置く。今いるページのリンクには `aria-current="page"` を付ける */
export const NavigationTreeItem = NavigationItem;

export interface NavigationTreeGroupProps extends Omit<ComponentPropsWithRef<"details">, "open"> {
  label: ReactNode;
  /** 最初から開いておく。今いるページを含む組は、必ず開いておく */
  defaultOpen?: boolean;
  /** `NavigationTreeItem` と `NavigationTreeGroup` */
  children: ReactNode;
}

export function NavigationTreeGroup({
  label,
  defaultOpen,
  children,
  ...props
}: NavigationTreeGroupProps) {
  return (
    <li>
      <details {...props} open={defaultOpen}>
        <summary>{label}</summary>
        <ul>{children}</ul>
      </details>
    </li>
  );
}
