"use client";
import { type ComponentPropsWithRef, useRef, useState } from "react";
import { rangePair } from "../aria/drag-point.ts";
import { Description, Field, type FieldProps, useField } from "./field.tsx";
import { classNames, vars } from "./names.ts";
import { useFormReset } from "./use-form-reset.ts";
import { useSetup } from "./use-setup.ts";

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

/** 見せる値の長さが変わると、つまみの場所がずれる。長い方の幅を、先に取っておく */
const widest = (a: string, b: string): string => (a.length > b.length ? a : b);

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
        <output
          aria-live="off"
          data-widest={formatValue && widest(formatValue(min), formatValue(max))}
          htmlFor={control.id}
        >
          {formatValue ? formatValue(current) : current}
        </output>
      </div>
    </Field>
  );
}

export type SliderRange = readonly [start: number, end: number];

export interface RangeSliderProps
  extends
    Omit<ComponentPropsWithRef<"div">, "defaultValue" | "onChange" | "children" | "role">,
    Pick<FieldProps, "label" | "description"> {
  value?: SliderRange;
  defaultValue?: SliderRange;
  onValueChange?: (value: SliderRange) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  /** フォームで送る名前 */
  startName?: string;
  endName?: string;
  /** つまみの名前 */
  startText?: string;
  endText?: string;
  /** 見せる値と、読み上げる値。単位が要るときに書く */
  formatValue?: (value: number) => string;
  /** 見せる範囲。`{start}` と `{end}` が値になる */
  rangeText?: string;
}

/** つまみを2つ動かして、範囲を選ぶ */
export function RangeSlider({
  label,
  description,
  className,
  min = 0,
  max = 100,
  step,
  value,
  defaultValue = [min, max],
  onValueChange,
  disabled,
  startName,
  endName,
  startText = "下限",
  endText = "上限",
  formatValue = String,
  rangeText = "{start}から{end}",
  ...props
}: RangeSliderProps) {
  const { control, ...field } = useField(props, { label, description });
  const [own, setOwn] = useState(defaultValue);
  const [start, end] = value ?? own;
  const area = useSetup<HTMLDivElement>(rangePair);
  useFormReset(area, () => setOwn(defaultValue));

  const change = (next: SliderRange) => {
    setOwn(next);
    onValueChange?.(next);
  };
  const ratio = (at: number) => String(max > min ? (at - min) / (max - min) : 0);
  const shared = { disabled, max, min, step };

  return (
    <div
      {...props}
      aria-describedby={control["aria-describedby"]}
      aria-labelledby={field.labelId}
      className={classNames("smn-field", className)}
      id={control.id}
      role="group"
    >
      <div className="smn-label" id={field.labelId}>
        {label}
      </div>
      <Description id={field.descriptionId}>{description}</Description>
      <div className="smn-slider" data-range="">
        <output aria-live="off">
          {rangeText.replace("{start}", formatValue(start)).replace("{end}", formatValue(end))}
        </output>
        <div
          className="smn-slider-range"
          ref={area}
          style={vars({ "--_start": ratio(start), "--_end": ratio(end) })}
        >
          <input
            {...shared}
            aria-label={startText}
            aria-valuetext={formatValue(start)}
            name={startName}
            onChange={(event) => change([event.target.valueAsNumber, end])}
            type="range"
            value={start}
          />
          <input
            {...shared}
            aria-label={endText}
            aria-valuetext={formatValue(end)}
            name={endName}
            onChange={(event) => change([start, event.target.valueAsNumber])}
            type="range"
            value={end}
          />
        </div>
      </div>
    </div>
  );
}
