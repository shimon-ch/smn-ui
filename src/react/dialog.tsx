"use client";
import {
  type ComponentPropsWithRef,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
} from "react";
import { Button, type ButtonProps } from "./button.tsx";
import { swipeDismiss } from "../aria/swipe-dismiss.ts";
import { classNames, ids } from "./names.ts";
import { TriggerContext } from "./trigger-context.ts";

export interface DialogTriggerProps {
  /** `Button` と `Dialog` を1つずつ入れる */
  children: ReactNode;
}

export function DialogTrigger({ children }: DialogTriggerProps) {
  const outer = useContext(TriggerContext);
  const dialogId = useId();
  const value = useMemo(() => ({ ...outer, dialogId }), [outer, dialogId]);
  return <TriggerContext value={value}>{children}</TriggerContext>;
}

export interface DialogProps extends Omit<
  ComponentPropsWithRef<"dialog">,
  "id" | "open" | "role" | "title" | "aria-label" | "aria-labelledby"
> {
  /** ダイアログの名前になる */
  title: ReactNode;
  /** 下に並べるボタン。閉じるボタン(`DialogClose`)を必ず1つ入れる。書かなければ「閉じる」を出す */
  actions?: ReactNode;
  closeText?: string;
  /**
   * すぐに答えが要る確認。開いたときに、題に続けて本文も読まれる。
   * 取り消せない操作では、`actions` の先頭に安全なほうを置く。最初にフォーカスが当たる
   */
  alert?: boolean;
  /** 長い文を読ませるとき。フォーカスを題に当て、文の頭から見せる */
  focusTitle?: boolean;
  /** ボタン以外から開くとき。`onClose` で false に戻す */
  open?: boolean;
}

/** React は autofocus 属性を出さず、自分で focus を呼ぶ。開くたびに効かせるには属性が要る */
const markAutofocus = (node: HTMLElement | null) => node?.setAttribute("autofocus", "");

function useDialog({ open, focusTitle }: Pick<DialogProps, "open" | "focusTitle">) {
  const { dialogId } = useContext(TriggerContext);
  const ownId = useId();
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (focusTitle) markAutofocus(titleRef.current);
    else titleRef.current?.removeAttribute("autofocus");
  }, [focusTitle]);

  useEffect(() => {
    const dialog = titleRef.current?.closest("dialog");
    if (!dialog || open === undefined || open === dialog.open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  return { id: dialogId ?? ownId, titleRef };
}

function DialogParts({
  id,
  titleRef,
  title,
  actions,
  closeText = "閉じる",
  focusTitle = false,
  children,
}: Pick<DialogProps, "title" | "actions" | "closeText" | "focusTitle" | "children"> &
  ReturnType<typeof useDialog>) {
  const inside = useMemo(() => ({ closes: id }), [id]);
  return (
    <TriggerContext value={inside}>
      {/* h2 にすると、利用者のページが h2 に付けた余白と大きさが入り込む */}
      <div
        aria-level={2}
        className="smn-dialog-title"
        id={`${id}-title`}
        ref={titleRef}
        role="heading"
        tabIndex={focusTitle ? -1 : undefined}
      >
        {title}
      </div>
      <div className="smn-dialog-body" id={`${id}-body`}>
        {children}
      </div>
      <div className="smn-dialog-actions">{actions ?? <DialogClose>{closeText}</DialogClose>}</div>
    </TriggerContext>
  );
}

export function Dialog({
  title,
  actions,
  closeText,
  alert = false,
  focusTitle,
  open,
  className,
  children,
  ...props
}: DialogProps) {
  const parts = useDialog({ open, focusTitle });
  const { id } = parts;
  return (
    <dialog
      {...props}
      aria-describedby={ids(props["aria-describedby"], alert && `${id}-body`)}
      aria-labelledby={`${id}-title`}
      className={classNames("smn-dialog", className)}
      id={id}
      role={alert ? "alertdialog" : undefined}
    >
      <DialogParts {...{ ...parts, title, actions, closeText, focusTitle }}>{children}</DialogParts>
    </dialog>
  );
}

export interface SheetProps extends Omit<DialogProps, "alert"> {
  /** どの端から出すか。`start` は文の始まる側 */
  placement?: "bottom" | "start" | "end";
}

/** 画面の端から出す Dialog。指で払うか、外を押しても閉じる */
export function Sheet({
  title,
  actions,
  closeText,
  focusTitle,
  open,
  placement = "bottom",
  className,
  children,
  ...props
}: SheetProps) {
  const parts = useDialog({ open, focusTitle });
  const { id } = parts;
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = panel.current?.closest("dialog");
    if (!panel.current || !dialog) return;
    const stop = new AbortController();
    swipeDismiss(dialog, panel.current, stop.signal);
    return () => stop.abort();
  }, []);

  return (
    <dialog
      {...props}
      aria-labelledby={`${id}-title`}
      className={classNames("smn-sheet", className)}
      data-placement={placement}
      id={id}
    >
      <div className="smn-sheet-panel" ref={panel}>
        <DialogParts {...{ ...parts, title, actions, closeText, focusTitle }}>
          {children}
        </DialogParts>
      </div>
    </dialog>
  );
}

/** 押すと、入っている Dialog を閉じる。閉じたくないときは `onClick` で `preventDefault` を呼ぶ */
export function DialogClose(props: ButtonProps) {
  const { closes } = useContext(TriggerContext);
  if (closes === undefined) throw new Error("DialogClose は Dialog の中に置く");
  return <Button {...props} command="close" commandfor={closes} />;
}
