import type { ComponentPropsWithRef } from "react";
import { classNames } from "./names.ts";
import type { Tone } from "./alert.tsx";

export interface BadgeProps extends ComponentPropsWithRef<"span"> {
  /** 色の種類。色だけでは伝わらないので、意味は中の文に書く */
  tone?: Tone;
}

/** 状態や件数を、短い文で添える */
export function Badge({ tone, className, ...props }: BadgeProps) {
  return <span {...props} className={classNames("smn-badge", className)} data-tone={tone} />;
}

export type TagProps = ComponentPropsWithRef<"span">;

/** 分類や属性を示す。押せない。選んだり消したりするものは `TagGroup` を使う */
export function Tag({ className, ...props }: TagProps) {
  return <span {...props} className={classNames("smn-tag", className)} />;
}
