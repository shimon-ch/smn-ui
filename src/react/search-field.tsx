"use client";
import type { ComponentPropsWithRef } from "react";
import { clearable } from "../aria/clearable.ts";
import { Field, type FieldProps, useField } from "./field.tsx";
import { useSetup } from "./use-setup.ts";

export interface SearchFieldProps extends Omit<ComponentPropsWithRef<"input">, "type">, FieldProps {
  /** 消すボタンの名前 */
  clearText?: string;
}

/** 探す言葉を入れる。Esc かボタンで空にできる */
export function SearchField({
  label,
  description,
  error,
  requiredText,
  clearText = "入力を消す",
  className,
  ...props
}: SearchFieldProps) {
  const texts = { label, description, error, requiredText };
  const { control, ...field } = useField(props, texts);
  const box = useSetup<HTMLDivElement>(clearable);
  return (
    <Field
      className={className}
      controlId={control.id}
      field={field}
      props={texts}
      required={props.required}
    >
      <div className="smn-search" ref={box}>
        <input
          enterKeyHint="search"
          // 空かどうかを CSS で見分けるため
          placeholder=" "
          {...props}
          {...control}
          className="smn-input"
          type="search"
        />
        <button aria-label={clearText} className="smn-search-clear" data-clear="" type="button" />
      </div>
    </Field>
  );
}
