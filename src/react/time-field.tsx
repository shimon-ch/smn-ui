"use client";
import type { ComponentPropsWithRef } from "react";
import { Field, type FieldProps, useField } from "./field.tsx";

export interface TimeFieldProps
  extends
    Omit<ComponentPropsWithRef<"input">, "type" | "min" | "max" | "value" | "defaultValue">,
    FieldProps {
  /** 「09:30」の形 */
  value?: string;
  defaultValue?: string;
  min?: string;
  max?: string;
}

/** 時刻を入れる。12時間か24時間かは、使う人のブラウザの設定で決まる */
export function TimeField({
  label,
  description,
  error,
  requiredText,
  className,
  ...props
}: TimeFieldProps) {
  const texts = { label, description, error, requiredText };
  const { control, ...field } = useField(props, texts);
  return (
    <Field
      className={className}
      controlId={control.id}
      field={field}
      props={texts}
      required={props.required}
    >
      <input {...props} {...control} className="smn-input smn-time" type="time" />
    </Field>
  );
}
