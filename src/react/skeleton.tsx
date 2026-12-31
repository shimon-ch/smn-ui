import type { ComponentPropsWithRef, ReactNode } from "react";
import { classNames } from "./names.ts";

export interface SkeletonProps extends ComponentPropsWithRef<"div"> {
  loading: boolean;
  /** 読み込む間に置く形。`SkeletonText` と `SkeletonBlock` で、出てくるものと同じ大きさに組む */
  placeholder: ReactNode;
  /** 読み上げる文 */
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
  return (
    <div {...props} aria-busy={loading} className={classNames("smn-skeleton", className)}>
      <span className="smn-visually-hidden" role="status">
        {loading && loadingText}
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
