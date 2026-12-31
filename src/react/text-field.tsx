"use client";
import type { ComponentPropsWithRef } from "react";
import { Field, type FieldProps, useField } from "./field.tsx";

export interface TextFieldProps extends Omit<ComponentPropsWithRef<"input">, "type">, FieldProps {
  /** 数は `NumberField` を使う */
  type?: "text" | "color" | "email" | "password" | "search" | "tel" | "url";
}

export function TextField({
  label,
  description,
  error,
  requiredText,
  className,
  type = "text",
  ...props
}: TextFieldProps) {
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
      <input {...props} {...control} className="smn-input" type={type} />
    </Field>
  );
}

export interface TextAreaProps extends ComponentPropsWithRef<"textarea">, FieldProps {}

export function TextArea({
  label,
  description,
  error,
  requiredText,
  className,
  rows = 3,
  ...props
}: TextAreaProps) {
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
      <textarea {...props} {...control} className="smn-input" rows={rows} />
    </Field>
  );
}
