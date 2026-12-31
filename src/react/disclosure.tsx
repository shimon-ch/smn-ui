"use client";
import {
  type ComponentPropsWithRef,
  createContext,
  type ReactNode,
  useContext,
  useId,
} from "react";
import { classNames, type Named } from "./names.ts";

const GroupName = createContext<string | undefined>(undefined);

export interface DisclosureProps extends ComponentPropsWithRef<"details"> {
  /** 開け閉めするボタンの文。見出し要素を入れても、見出しとして読まれないことがある */
  summary: ReactNode;
}

export function Disclosure({ summary, className, children, ...props }: DisclosureProps) {
  const name = useContext(GroupName);
  return (
    <details name={name} {...props} className={classNames("smn-disclosure", className)}>
      <summary>{summary}</summary>
      <div className="smn-disclosure-content">
        {/* 中に置いた Disclosure まで、外の組に入れない */}
        <GroupName value={undefined}>{children}</GroupName>
      </div>
    </details>
  );
}

export type AccordionProps = Omit<
  ComponentPropsWithRef<"div">,
  "aria-label" | "aria-labelledby" | "role"
> &
  Named & {
    /** 1つ開くと、ほかを閉じる。見比べられなくなるので、要るときだけ使う */
    exclusive?: boolean;
  };

export function Accordion({ exclusive = false, className, children, ...props }: AccordionProps) {
  const name = useId();
  return (
    <div {...props} className={classNames("smn-accordion", className)} role="group">
      <GroupName value={exclusive ? name : undefined}>{children}</GroupName>
    </div>
  );
}
