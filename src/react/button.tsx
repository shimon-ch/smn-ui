"use client";
import { type ComponentPropsWithRef, type ReactNode, useContext, useId } from "react";
import { classNames, ids } from "./names.ts";
import { TOOLTIP_TAG } from "../elements/tooltip.ts";
import { TriggerContext } from "./trigger-context.ts";

declare module "react" {
  interface AnchorHTMLAttributes<T> {
    /** 乗ったとき、フォーカスしたときに開くポップオーバーの `id`。React の型にまだない */
    interestfor?: string | undefined;
  }
  interface ButtonHTMLAttributes<T> {
    interestfor?: string | undefined;
    /** 押したときに操作する要素の `id`。React の型にまだない */
    commandfor?: string | undefined;
    command?: string | undefined;
  }
  namespace JSX {
    interface IntrinsicElements {
      "smn-tooltip": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
    }
  }
}

type NativeButtonProps = ComponentPropsWithRef<"button">;

export interface ButtonProps extends NativeButtonProps {
  /** `main` は画面で1つの主な操作、`danger` は取り消せない操作、`text` は弱い操作 */
  variant?: "main" | "danger" | "text";
  children: ReactNode;
}

function useTrigger(props: NativeButtonProps): NativeButtonProps {
  const { popoverId, menuButtonId, tooltipId, dialogId, previewId } = useContext(TriggerContext);
  return {
    // フォームの中でも、頼まれるまで送信しない
    type: "button",
    ...(popoverId && { popoverTarget: popoverId }),
    ...(dialogId && { commandfor: dialogId, command: "show-modal" }),
    ...(tooltipId && { interestfor: tooltipId }),
    ...(previewId && { interestfor: previewId, "aria-details": previewId }),
    ...props,
    // 名前の参照が切れないように、渡された id より優先する
    ...(menuButtonId && { id: menuButtonId, "aria-haspopup": "menu" }),
    "aria-describedby": ids(props["aria-describedby"], tooltipId),
  };
}

export function Button({ variant, className, ...props }: ButtonProps) {
  const attributes = useTrigger(props);
  return (
    <button
      {...attributes}
      className={classNames("smn-button", className)}
      data-variant={variant}
    />
  );
}

export interface IconButtonProps extends Omit<
  NativeButtonProps,
  "aria-label" | "aria-labelledby" | "interestfor"
> {
  /** ボタンの名前。読み上げに使い、乗ったときにも見せる */
  label: string;
  /** `quiet` は枠を付けない */
  variant?: "quiet";
  /** 絵。読み上げないように、中に文字を入れない */
  children: ReactNode;
}

export function IconButton({ label, variant, className, children, ...props }: IconButtonProps) {
  const attributes = useTrigger(props);
  const hintId = useId();
  return (
    <>
      <button
        {...attributes}
        aria-label={label}
        className={classNames("smn-icon-button", className)}
        data-variant={variant}
        interestfor={hintId}
      >
        {children}
      </button>
      {/* 名前と同じ文なので、説明として結び付けない。結び付けると2回読まれる */}
      <TOOLTIP_TAG className="smn-tooltip" id={hintId} popover="hint" role="tooltip">
        {label}
      </TOOLTIP_TAG>
    </>
  );
}
