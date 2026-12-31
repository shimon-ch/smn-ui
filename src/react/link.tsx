"use client";
import { type ComponentPropsWithRef, type ReactNode, useContext } from "react";
import { Icon } from "./icon.tsx";
import { classNames } from "./names.ts";
import { TriggerContext } from "./trigger-context.ts";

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
  const { previewId } = useContext(TriggerContext);
  return (
    <a
      {...(previewId && { interestfor: previewId, "aria-details": previewId })}
      {...props}
      className={classNames("smn-link", className)}
    >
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
