"use client";
import { type ComponentPropsWithRef, useRef, useState } from "react";
import { Field, type FieldProps, useField } from "./field.tsx";
import { useFormReset } from "./use-form-reset.ts";

export interface SliderProps
  extends
    Omit<
      ComponentPropsWithRef<"input">,
      "type" | "value" | "defaultValue" | "min" | "max" | "step" | "required" | "readOnly"
    >,
    Pick<FieldProps, "label" | "description"> {
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** 見せる値と、読み上げる値。単位が要るときに書く */
  formatValue?: (value: number) => string;
}

export function Slider({
  label,
  description,
  className,
  min = 0,
  max = 100,
  value,
  defaultValue = (min + max) / 2,
  onValueChange,
  onChange,
  formatValue,
  ...props
}: SliderProps) {
  const texts = { label, description };
  const { control, ...field } = useField(props, texts);
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const box = useRef<HTMLDivElement>(null);
  useFormReset(box, (input) => setOwn(input.valueAsNumber));
  return (
    <Field
      className={className}
      controlId={control.id}
      field={field}
      props={texts}
      required={false}
    >
      <div className="smn-slider" ref={box}>
        <input
          {...props}
          aria-describedby={control["aria-describedby"]}
          aria-valuetext={formatValue?.(current)}
          id={control.id}
          max={max}
          min={min}
          onChange={(event) => {
            onChange?.(event);
            setOwn(event.target.valueAsNumber);
            onValueChange?.(event.target.valueAsNumber);
          }}
          type="range"
          {...(value === undefined ? { defaultValue } : { value })}
        />
        {/* つまみが値を読み上げるので、こちらからは知らせない */}
        <output aria-live="off" htmlFor={control.id}>
          {formatValue ? formatValue(current) : current}
        </output>
      </div>
    </Field>
  );
}
