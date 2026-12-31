"use client";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { Field, type FieldProps, useField } from "./field.tsx";

export interface SelectProps
  extends Omit<ComponentPropsWithRef<"select">, "multiple" | "size">, FieldProps {
  /** `option` と `optgroup` */
  children: ReactNode;
}

export function Select({
  label,
  description,
  error,
  requiredText,
  className,
  children,
  ...props
}: SelectProps) {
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
      <div className="smn-select">
        <select {...props} {...control}>
          {children}
        </select>
      </div>
    </Field>
  );
}
