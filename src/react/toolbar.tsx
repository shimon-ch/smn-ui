"use client";
import type { HTMLAttributes, ReactNode } from "react";
import { TOOLBAR_TAG, type ToolbarElement } from "../elements/toolbar.ts";
import { classNames, type Named } from "./names.ts";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-toolbar": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<ToolbarElement>,
        ToolbarElement
      > & { defer?: boolean };
    }
  }
}

export type ToolbarProps = Omit<
  HTMLAttributes<HTMLElement>,
  "role" | "aria-label" | "aria-labelledby"
> &
  Named & {
    /** `Button`、`IconButton`、`ToggleButton`、`Select` など。まとまりは `role="group"` で分ける */
    children: ReactNode;
  };

export function Toolbar({ className, children, ...props }: ToolbarProps) {
  const ref = useStart<ToolbarElement>();
  return (
    <TOOLBAR_TAG
      {...props}
      className={classNames("smn-toolbar", className)}
      defer
      ref={ref}
      role="toolbar"
    >
      {children}
    </TOOLBAR_TAG>
  );
}
