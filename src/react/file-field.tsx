"use client";
import { type ComponentPropsWithRef, useRef, useState } from "react";
import { Field, type FieldProps, useField } from "./field.tsx";
import { useFormReset } from "./use-form-reset.ts";

const UNITS = ["B", "KB", "MB", "GB"] as const;

export function formatSize(bytes: number): string {
  const power = Math.min(Math.floor(Math.log(Math.max(bytes, 1)) / Math.log(1024)), 3);
  const size = bytes / 1024 ** power;
  return `${size.toLocaleString("ja-JP", { maximumFractionDigits: size < 10 ? 1 : 0 })}${UNITS[power]}`;
}

export interface FileFieldProps
  extends Omit<ComponentPropsWithRef<"input">, "type" | "value" | "defaultValue">, FieldProps {
  onFilesChange?: (files: readonly File[]) => void;
}

export function FileField({
  label,
  description,
  error,
  requiredText,
  className,
  onFilesChange,
  onChange,
  ...props
}: FileFieldProps) {
  const texts = { label, description, error, requiredText };
  const { control, ...field } = useField(props, texts);
  const [files, setFiles] = useState<readonly File[]>([]);
  const box = useRef<HTMLDivElement>(null);
  useFormReset(box, () => setFiles([]));
  return (
    <Field
      className={className}
      controlId={control.id}
      field={field}
      props={texts}
      required={props.required}
    >
      <div ref={box}>
        <input
          {...props}
          {...control}
          className="smn-input smn-file"
          onChange={(event) => {
            onChange?.(event);
            const next = [...(event.target.files ?? [])];
            setFiles(next);
            onFilesChange?.(next);
          }}
          type="file"
        />
        {/* 1つなら名前が欄に出る。2つ以上だと、ブラウザは数しか出さない */}
        {files.length > 1 && (
          <div className="smn-file-list" role="list">
            {files.map((file, index) => (
              <div key={`${index}-${file.name}`} role="listitem">
                {file.name} <span>{formatSize(file.size)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Field>
  );
}
