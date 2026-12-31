"use client";
import type { ComponentPropsWithRef } from "react";
import { focusErrorAfterSubmit } from "../aria/focus-error.ts";
import { RequiredMark } from "./field.tsx";
import { classNames, type Named } from "./names.ts";
import { useSetup } from "./use-setup.ts";

export type FormProps = Omit<ComponentPropsWithRef<"form">, "ref">;

/** 送った後に誤りが出たら、最初の誤りの欄へフォーカスを移す */
export function Form({ className, ...props }: FormProps) {
  const ref = useSetup<HTMLFormElement>(focusErrorAfterSubmit);
  return <form {...props} className={classNames("smn-form", className)} ref={ref} />;
}

export interface LabelProps extends ComponentPropsWithRef<"label"> {
  htmlFor: string;
  required?: boolean;
  requiredText?: string;
}

/** 自前の欄に付けるラベル。smn-ui の欄は、自分でラベルを持つ */
export function Label({ required, requiredText, className, children, ...props }: LabelProps) {
  return (
    <label {...props} className={classNames("smn-label", className)}>
      <span>{children}</span>
      {required && <RequiredMark text={requiredText} />}
    </label>
  );
}

export type GroupProps = Omit<ComponentPropsWithRef<"div">, "aria-label" | "aria-labelledby"> &
  Named;

/** 関わりのある操作のまとまり。欄のまとまりは、標準の `<fieldset>` を使う */
export function Group({ className, ...props }: GroupProps) {
  return <div role="group" {...props} className={classNames("smn-group", className)} />;
}
