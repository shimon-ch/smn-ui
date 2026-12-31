"use client";
import { type ComponentPropsWithRef, useEffect, useId, useRef } from "react";
import { formatNumber, parseNumber } from "../aria/number.ts";
import { NUMBER_FIELD_TAG } from "../elements/number-field.ts";
import { Field, type FieldProps, useField } from "./field.tsx";
import { useRedraw } from "./use-redraw.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-number-field": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<HTMLElement>,
        HTMLElement
      > & { min?: number | undefined; max?: number | undefined; step?: number | undefined };
    }
  }
}

export interface NumberFieldProps
  extends
    Omit<
      ComponentPropsWithRef<"input">,
      "type" | "value" | "defaultValue" | "min" | "max" | "step" | "inputMode"
    >,
    FieldProps {
  /** 空か、数と読めないときは `null` */
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  /** ボタンと矢印キーが止まるところ。打った値は変えないので、範囲は受け取った側で確かめる */
  min?: number;
  max?: number;
  step?: number;
  /** ボタンの名前。ラベルの後に続けて読まれる */
  incrementText?: string;
  decrementText?: string;
}

const Icon = ({ d }: { d: string }) => (
  <svg
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path d={d} />
  </svg>
);

/** iPhone の数字キーボードには「-」がない。負の数を入れられるときは、文字のキーボードを出す */
function keyboard(min: number | undefined, step: number): "text" | "decimal" | "numeric" {
  if (min === undefined || min < 0) return "text";
  return Number.isInteger(step) && Number.isInteger(min) ? "numeric" : "decimal";
}

export function NumberField({
  label,
  description,
  error,
  requiredText,
  className,
  value,
  defaultValue,
  onValueChange,
  onChange,
  min,
  max,
  step = 1,
  incrementText = "増やす",
  decrementText = "減らす",
  ...props
}: NumberFieldProps) {
  const texts = { label, description, error, requiredText };
  const { control, ...field } = useField(props, texts);
  const buttonId = useId();
  const box = useRef<HTMLElement>(null);
  const redraw = useRedraw();
  const inactive = props.disabled || props.readOnly;

  // 「1.」や全角の途中を書き換えないように、数として違うときだけ文字を直す
  useEffect(() => {
    const input = box.current?.querySelector("input");
    if (!input || value === undefined || parseNumber(input.value) === value) return;
    input.value = formatNumber(value);
  });

  const stepButton = (direction: 1 | -1, text: string) => {
    const id = `${buttonId}${direction}`;
    return (
      <button
        aria-label={text}
        aria-labelledby={`${field.labelId} ${id}`}
        className="smn-icon-button"
        data-step={direction}
        disabled={inactive}
        id={id}
        type="button"
      >
        <Icon d={direction === 1 ? "M12 5v14M5 12h14" : "M5 12h14"} />
      </button>
    );
  };

  return (
    <Field
      className={className}
      controlId={control.id}
      field={field}
      props={texts}
      required={props.required}
    >
      <NUMBER_FIELD_TAG className="smn-number-field" max={max} min={min} ref={box} step={step}>
        <input
          autoComplete="off"
          {...props}
          {...control}
          className="smn-input"
          defaultValue={formatNumber(value ?? defaultValue)}
          inputMode={keyboard(min, step)}
          onChange={(event) => {
            onChange?.(event);
            onValueChange?.(parseNumber(event.target.value));
            redraw();
          }}
          type="text"
        />
        {stepButton(-1, decrementText)}
        {stepButton(1, incrementText)}
        <span className="smn-visually-hidden" role="status" />
      </NUMBER_FIELD_TAG>
    </Field>
  );
}
