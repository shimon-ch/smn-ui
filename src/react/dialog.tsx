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

export function Dialog({
  title,
  actions,
  closeText = "閉じる",
  alert = false,
  focusTitle = false,
  open,
  className,
  children,
  ...props
}: DialogProps) {
  const { dialogId } = useContext(TriggerContext);
  const ownId = useId();
  const id = dialogId ?? ownId;
  const inside = useMemo(() => ({ closes: id }), [id]);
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

  return (
    <dialog
      {...props}
      aria-describedby={ids(props["aria-describedby"], alert && `${id}-body`)}
      aria-labelledby={`${id}-title`}
      className={classNames("smn-dialog", className)}
      id={id}
      role={alert ? "alertdialog" : undefined}
    >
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
        <div className="smn-dialog-actions">
          {actions ?? <DialogClose>{closeText}</DialogClose>}
        </div>
      </TriggerContext>
    </dialog>
  );
}

/** 押すと、入っている Dialog を閉じる。閉じたくないときは `onClick` で `preventDefault` を呼ぶ */
export function DialogClose(props: ButtonProps) {
  const { closes } = useContext(TriggerContext);
  if (closes === undefined) throw new Error("DialogClose は Dialog の中に置く");
  return <Button {...props} command="close" commandfor={closes} />;
}
