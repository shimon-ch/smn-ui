"use client";
import { type ComponentPropsWithRef, type ReactNode, useEffect, useRef, useState } from "react";
import { announce } from "../aria/announce.ts";
import { classNames } from "./names.ts";

export interface SkeletonProps extends ComponentPropsWithRef<"div"> {
  loading: boolean;
  /** 読み込む間に置く形。`SkeletonText` と `SkeletonBlock` で、出てくるものと同じ大きさに組む */
  placeholder: ReactNode;
  /** 読み上げる文。いくつも並べるときは、1つを残して空にする */
  loadingText?: string;
}

/** 読み込む間、中身と同じ大きさの場所を空けておく */
export function Skeleton({
  loading,
  placeholder,
  loadingText = "読み込んでいます",
  className,
  children,
  ...props
}: SkeletonProps) {
  const status = useRef<HTMLSpanElement>(null);
  // 後は effect が書く。文と一緒に現れた場所は、読まれないことがあるため
  const [firstText] = useState(loading ? loadingText : "");
  useEffect(() => {
    if (status.current) announce(status.current, loading ? loadingText : "", 150, Infinity);
  }, [loading, loadingText]);
  return (
    // aria-busy は付けない。中の変化を読まなくてよいという意味なので、「読み込んでいます」まで消える
    <div {...props} className={classNames("smn-skeleton", className)}>
      <span className="smn-visually-hidden" ref={status} role="status">
        {firstText}
      </span>
      {loading ? (
        <div aria-hidden="true" inert>
          {placeholder}
        </div>
      ) : (
        children
      )}
    </div>
  );
}

export interface SkeletonTextProps extends ComponentPropsWithRef<"div"> {
  lines?: number;
}

/** 文の行。周りの文字と同じ行の高さになる */
export function SkeletonText({ lines = 1, className, ...props }: SkeletonTextProps) {
  return (
    <div {...props} className={classNames("smn-skeleton-text", className)}>
      {Array.from({ length: lines }, (_, line) => (
        <span key={line} />
      ))}
    </div>
  );
}

export type SkeletonBlockProps = ComponentPropsWithRef<"div">;

/** 画像やボタンの場所。大きさは `style` か `className` で決める */
export function SkeletonBlock({ className, ...props }: SkeletonBlockProps) {
  return <div {...props} className={classNames("smn-skeleton-block", className)} />;
}
