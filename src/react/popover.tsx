"use client";
import {
  type ComponentPropsWithRef,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
} from "react";
import { interest } from "../aria/interest.ts";
import { Button, type ButtonProps } from "./button.tsx";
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

export interface PreviewTriggerProps {
  /** `Link` か `Button` と、`Popover` を1つずつ入れる。`Popover` は `<p>` の外に置く */
  children: ReactNode;
}

/** 乗ったとき、フォーカスしたときに、先のことを少し見せる。指では開かないので、要る情報は移った先にも置く */
export function PreviewTrigger({ children }: PreviewTriggerProps) {
  const outer = useContext(TriggerContext);
  const previewId = useId();
  const value = useMemo(() => ({ ...outer, previewId }), [outer, previewId]);

  useEffect(() => {
    const stop = new AbortController();
    interest(document, stop.signal);
    return () => stop.abort();
  }, []);

  return <TriggerContext value={value}>{children}</TriggerContext>;
}

export type PopoverProps = Omit<
  ComponentPropsWithRef<"div">,
  "id" | "popover" | "aria-label" | "aria-labelledby"
> &
  Named;

export function Popover({ className, children, ...props }: PopoverProps) {
  const { popoverId, previewId, closes } = useContext(TriggerContext);
  const id = popoverId ?? previewId;
  // 中のボタンが、外の popover を開くボタンにならないようにする
  const inside = useMemo(
    () => ({ ...(closes && { closes }), ...(id && { closesPopover: id }) }),
    [closes, id],
  );
  if (!id) throw new Error("Popover は PopoverTrigger か PreviewTrigger の中に置く");
  return (
    <div
      role="group"
      {...props}
      className={classNames("smn-popover", className)}
      id={id}
      // hint は、開いているほかの popover を閉じない
      popover={popoverId ? "auto" : "hint"}
    >
      <TriggerContext value={inside}>{children}</TriggerContext>
    </div>
  );
}

/** 押すと、入っている Popover を閉じる */
export function PopoverClose(props: ButtonProps) {
  const { closesPopover } = useContext(TriggerContext);
  if (closesPopover === undefined) throw new Error("PopoverClose は Popover の中に置く");
  return <Button {...props} popoverTarget={closesPopover} popoverTargetAction="hide" />;
}
