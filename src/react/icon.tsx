import type { ComponentPropsWithRef } from "react";
import { classNames } from "./names.ts";

export interface IconProps extends Omit<ComponentPropsWithRef<"svg">, "role" | "aria-label"> {
  /** 隣に文がないときの名前。隣の文と同じ意味なら書かない。書くと2回読まれる */
  label?: string;
}

/** 24×24 の線のアイコン。色と大きさは、周りの文字に合わせる */
export function Icon({ label, className, ...props }: IconProps) {
  return (
    <svg
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      {...props}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
      className={classNames("smn-icon", className)}
    />
  );
}
