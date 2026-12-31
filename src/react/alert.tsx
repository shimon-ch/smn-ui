import type { ComponentPropsWithRef, ReactNode } from "react";
import { Icon } from "./icon.tsx";
import { classNames } from "./names.ts";

export type Tone = "info" | "success" | "warning" | "danger";

const TONES: Record<Tone, { text: string; path: string }> = {
  info: { text: "お知らせ", path: "M12 11v5M12 7.8v.1M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0z" },
  success: { text: "完了", path: "M8 12.5l3 3l5.5-6.5M21 12a9 9 0 1 1-18 0a9 9 0 0 1 18 0z" },
  warning: { text: "注意", path: "M12 10v4M12 17v.1M12 4L2.5 20h19z" },
  danger: {
    text: "エラー",
    path: "M12 7.5v5M12 16.2v.1M8.3 3h7.4L21 8.3v7.4L15.7 21H8.3L3 15.7V8.3z",
  },
};

/** 形と文の両方で種類を伝える。色が分からない人にも、読み上げる人にも届く */
export function ToneIcon({ tone, text }: { tone: Tone; text?: string | undefined }) {
  return (
    <Icon label={text ?? TONES[tone].text}>
      <path d={TONES[tone].path} />
    </Icon>
  );
}

export interface AlertProps extends Omit<ComponentPropsWithRef<"div">, "title"> {
  tone?: Tone;
  title?: ReactNode;
  /** アイコンの代わりに読まれる文 */
  toneText?: string;
}

/** 画面の中に出したままにする知らせ。操作の後に出すときは `role="status"` か `role="alert"` を足す */
export function Alert({
  tone = "info",
  title,
  toneText,
  className,
  children,
  ...props
}: AlertProps) {
  return (
    <div {...props} className={classNames("smn-alert", className)} data-tone={tone}>
      <ToneIcon text={toneText} tone={tone} />
      <div className="smn-alert-body">
        {title && <strong>{title}</strong>}
        {children && <div>{children}</div>}
      </div>
    </div>
  );
}
