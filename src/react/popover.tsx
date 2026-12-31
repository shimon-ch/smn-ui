"use client";
import { type ComponentPropsWithRef, type ReactNode, useContext, useId, useMemo } from "react";
import { classNames, type Named } from "./names.ts";
import { TriggerContext } from "./trigger-context.ts";

export interface PopoverTriggerProps {
  /** `Button` と `Popover` を1つずつ入れる */
  children: ReactNode;
}

export function PopoverTrigger({ children }: PopoverTriggerProps) {
  const outer = useContext(TriggerContext);
  const popoverId = useId();
  const value = useMemo(() => ({ ...outer, popoverId }), [outer, popoverId]);
  return <TriggerContext value={value}>{children}</TriggerContext>;
}

export type PopoverProps = Omit<
  ComponentPropsWithRef<"div">,
  "id" | "popover" | "aria-label" | "aria-labelledby"
> &
  Named;

export function Popover({ className, children, ...props }: PopoverProps) {
  const { popoverId, closes } = useContext(TriggerContext);
  // 中のボタンが、外の popover を開くボタンにならないようにする
  const inside = useMemo(() => ({ closes }), [closes]);
  if (!popoverId) throw new Error("Popover は PopoverTrigger の中に置く");
  return (
    <div
      role="group"
      {...props}
      className={classNames("smn-popover", className)}
      id={popoverId}
      popover="auto"
    >
      <TriggerContext value={inside}>{children}</TriggerContext>
    </div>
  );
}
