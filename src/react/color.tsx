"use client";
import {
  type ComponentPropsWithRef,
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { type Color, describeColor, formatColor, parseColor } from "../aria/color.ts";
import { rangePlane, rangeWheel } from "../aria/drag-point.ts";
import { Field, type FieldProps, useField } from "./field.tsx";
import { classNames, type Named, vars } from "./names.ts";
import { useFormReset } from "./use-form-reset.ts";
import { useSetup } from "./use-setup.ts";

const BLACK: Color = { hue: 0, saturation: 0, brightness: 0, alpha: 100 };

interface PickerContext {
  color: Color;
  disabled: boolean;
  describe: (color: Color) => string;
  change: (next: Partial<Color>) => void;
}

const Context = createContext<PickerContext | null>(null);

function usePicker(name: string): PickerContext {
  const picker = useContext(Context);
  if (!picker) throw new Error(`${name} は ColorPicker の中に置く`);
  return picker;
}

const solid = (color: Color): string => formatColor({ ...color, alpha: 100 });
const percent = (value: number): string => `${Math.round(value)}%`;

export type ColorPickerProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange" | "aria-label" | "aria-labelledby"
> &
  Named & {
    /** `#1f62d0` の形。透けるときは `#1f62d080` */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** フォームで送る名前 */
    name?: string;
    disabled?: boolean;
    /** 読み上げる色の名前。日本語でないページや、自分の呼び方があるときに書く */
    describe?: (color: Color) => string;
    /** `ColorArea`、`ColorSlider`、`ColorField` など */
    children: ReactNode;
  };

/** 中に置いた部品で、1つの色を決める。色を1つ選ぶだけなら `<TextField type="color">` で足りる */
export function ColorPicker({
  value,
  defaultValue = "#000000",
  onValueChange,
  name,
  disabled = false,
  describe = describeColor,
  className,
  children,
  ...props
}: ColorPickerProps) {
  const [own, setOwn] = useState(() => parseColor(value ?? defaultValue) ?? BLACK);
  // 灰色や黒では、16進数から色相が分からない。同じ色なら、覚えている方を使う
  const given = value === undefined ? null : parseColor(value);
  const color = given && formatColor(given) !== formatColor(own) ? given : own;
  // 1回の操作で2つの値が続けて変わる。描き直す前の値に重ねると、先の変化が消える
  const latest = useRef(color);
  useEffect(() => {
    latest.current = color;
  });

  const change = (next: Partial<Color>) => {
    const before = formatColor(latest.current);
    latest.current = { ...latest.current, ...next };
    setOwn(latest.current);
    const after = formatColor(latest.current);
    if (after !== before) onValueChange?.(after);
  };

  const root = useRef<HTMLDivElement>(null);
  useFormReset(root, () => setOwn(parseColor(defaultValue) ?? BLACK));

  return (
    <div
      ref={root}
      role="group"
      {...props}
      aria-disabled={disabled || undefined}
      className={classNames("smn-color-picker", className)}
    >
      <Context value={{ color, disabled, describe, change }}>{children}</Context>
      {name && <input disabled={disabled} name={name} type="hidden" value={formatColor(color)} />}
    </div>
  );
}

export interface ColorAreaProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  saturationText?: string;
  brightnessText?: string;
}

/** 横で鮮やかさ、縦で明るさを決める */
export function ColorArea({
  saturationText = "鮮やかさ",
  brightnessText = "明るさ",
  className,
  ...props
}: ColorAreaProps) {
  const { color, disabled, describe, change } = usePicker("ColorArea");
  const ref = useSetup<HTMLDivElement>(rangePlane);
  const name = describe({ ...color, alpha: 100 });
  const range = (key: "saturation" | "brightness", label: string) => (
    <input
      aria-label={label}
      aria-orientation={key === "brightness" ? "vertical" : undefined}
      aria-valuetext={`${percent(color[key])}、${name}`}
      disabled={disabled}
      max={100}
      min={0}
      onChange={(event) => change({ [key]: event.target.valueAsNumber })}
      type="range"
      value={Math.round(color[key])}
    />
  );
  return (
    <div
      {...props}
      className={classNames("smn-color-area", className)}
      ref={ref}
      style={{
        ...props.style,
        ...vars({
          "--_hue": solid({ ...BLACK, hue: color.hue, saturation: 100, brightness: 100 }),
          "--_x": percent(color.saturation),
          "--_y": percent(100 - color.brightness),
          "--_color": solid(color),
        }),
      }}
    >
      {range("saturation", saturationText)}
      {range("brightness", brightnessText)}
      <span className="smn-color-thumb" />
    </div>
  );
}

const CHANNELS = {
  hue: { label: "色相", max: 360, unit: "度" },
  saturation: { label: "鮮やかさ", max: 100, unit: "%" },
  brightness: { label: "明るさ", max: 100, unit: "%" },
  alpha: { label: "不透明度", max: 100, unit: "%" },
} as const;

export type ColorChannel = keyof typeof CHANNELS;

export interface ColorSliderProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  channel: ColorChannel;
  label?: ReactNode;
  /** 読み上げる値。色相では、続けて色の名前も読む */
  formatValue?: (value: number) => string;
}

/** 色の要素を1つだけ動かす */
export function ColorSlider({
  channel,
  label,
  formatValue = (value) => `${value}${CHANNELS[channel].unit}`,
  className,
  ...props
}: ColorSliderProps) {
  const { color, disabled, describe, change } = usePicker("ColorSlider");
  const id = useId();
  const { max, label: name } = CHANNELS[channel];
  const value = Math.round(color[channel]);
  const ends =
    channel === "hue"
      ? "#f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00"
      : channel === "alpha"
        ? `transparent, ${solid(color)}`
        : [0, 100].map((edge) => solid({ ...color, [channel]: edge })).join(", ");
  return (
    <div {...props} className={classNames("smn-field smn-color-slider", className)}>
      <label className="smn-label" htmlFor={id}>
        {label ?? name}
      </label>
      <input
        aria-valuetext={
          channel === "hue"
            ? `${formatValue(value)}、${describe({ ...color, alpha: 100 })}`
            : formatValue(value)
        }
        disabled={disabled}
        id={id}
        max={max}
        min={0}
        onChange={(event) => change({ [channel]: event.target.valueAsNumber })}
        style={vars({ "--_ends": ends })}
        type="range"
        value={value}
      />
    </div>
  );
}

export interface ColorWheelProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  label?: string;
  formatValue?: (value: number) => string;
}

/** 輪の上で色相を決める */
export function ColorWheel({
  label = "色相",
  formatValue = (value) => `${value}度`,
  className,
  ...props
}: ColorWheelProps) {
  const { color, disabled, describe, change } = usePicker("ColorWheel");
  const ref = useSetup<HTMLDivElement>(rangeWheel);
  return (
    <div
      {...props}
      className={classNames("smn-color-wheel", className)}
      ref={ref}
      style={{
        ...props.style,
        ...vars({
          "--_turn": `${color.hue}deg`,
          "--_color": solid({ ...BLACK, hue: color.hue, saturation: 100, brightness: 100 }),
        }),
      }}
    >
      <input
        aria-label={label}
        aria-valuetext={`${formatValue(Math.round(color.hue))}、${describe({ ...color, alpha: 100 })}`}
        disabled={disabled}
        max={360}
        min={0}
        onChange={(event) => change({ hue: event.target.valueAsNumber })}
        type="range"
        value={Math.round(color.hue)}
      />
      <span className="smn-color-thumb" />
    </div>
  );
}

export interface ColorSwatchProps extends Omit<
  ComponentPropsWithRef<"span">,
  "color" | "children"
> {
  /** `#1f62d0` の形。`ColorPicker` の中では、書かなければ今の色 */
  color?: string;
  /** 色の名前。書かなければ「暗い青」のように、色から決める */
  "aria-label"?: string;
}

/** 色の見本。すぐ横に色の名前や値があるなら `aria-hidden` を付ける */
export function ColorSwatch({ color, className, ...props }: ColorSwatchProps) {
  const picker = useContext(Context);
  const shown = color ?? (picker ? formatColor(picker.color) : "#000000");
  return (
    <span
      aria-label={(picker?.describe ?? describeColor)(parseColor(shown) ?? BLACK)}
      role="img"
      {...props}
      className={classNames("smn-color-swatch", className)}
      style={{ ...props.style, ...vars({ "--_color": shown }) }}
    />
  );
}

export interface ColorFieldProps
  extends
    Omit<ComponentPropsWithRef<"input">, "type" | "value" | "defaultValue" | "color">,
    Omit<FieldProps, "label"> {
  label?: ReactNode;
  value?: string;
  defaultValue?: string;
  /** 色と読めたときに、`#1f62d0` の形にして呼ぶ */
  onValueChange?: (value: string) => void;
  /** 色と読めないときに出す誤りの文 */
  invalidText?: ReactNode;
}

/** 色を16進数で書く。`ColorPicker` の中では、その色を書き換える */
export function ColorField({
  label = "カラーコード",
  description,
  error,
  requiredText,
  value,
  defaultValue = "",
  onValueChange,
  invalidText = "「#1f62d0」のように、# と6桁の数字か a から f で入れてください",
  className,
  onChange,
  onBlur,
  onKeyDown,
  ...props
}: ColorFieldProps) {
  const picker = useContext(Context);
  const outside = value ?? (picker ? formatColor(picker.color) : undefined);
  /** 打っている途中の文字。外から色が変わったら捨てる */
  const [draft, setDraft] = useState<{ text: string; from: string | undefined } | null>(null);
  const [own, setOwn] = useState(defaultValue);
  const [touched, setTouched] = useState(false);
  const typed = draft && draft.from === outside ? draft.text : null;
  const text = typed ?? outside ?? own;
  const wrong = touched && text.trim() !== "" && parseColor(text) === null;
  const texts = { label, description, error: error ?? (wrong ? invalidText : null), requiredText };
  const { control, ...field } = useField(props, texts);
  const parsed = parseColor(text);
  const box = useRef<HTMLDivElement>(null);
  useFormReset(box, () => {
    setDraft(null);
    setOwn(defaultValue);
    setTouched(false);
  });

  const commit = () => {
    setTouched(true);
    if (!parsed) return;
    const next = formatColor(parsed);
    setDraft(null);
    setOwn(next);
    if (next === (outside ?? own)) return;
    if (picker && value === undefined) picker.change(parsed);
    onValueChange?.(next);
  };

  return (
    <Field
      className={className}
      controlId={control.id}
      field={field}
      props={texts}
      required={props.required}
    >
      <div className="smn-color-field" ref={box}>
        <span
          aria-hidden="true"
          className="smn-color-swatch"
          style={vars({ "--_color": parsed ? formatColor(parsed) : "transparent" })}
        />
        <input
          autoCapitalize="none"
          autoComplete="off"
          spellCheck={false}
          {...props}
          {...control}
          className="smn-input"
          disabled={props.disabled || picker?.disabled}
          onBlur={(event) => {
            onBlur?.(event);
            commit();
          }}
          onChange={(event) => {
            onChange?.(event);
            setTouched(false);
            setDraft({ text: event.target.value, from: outside });
          }}
          onKeyDown={(event) => {
            onKeyDown?.(event);
            if (event.key === "Enter" && !event.nativeEvent.isComposing) commit();
          }}
          type="text"
          value={text}
        />
      </div>
    </Field>
  );
}

export interface SwatchOption {
  readonly value: string;
  /** 色の名前。ブランドの色など、名前があるなら書く */
  readonly label?: string;
}

export type ColorSwatchPickerProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange" | "aria-label" | "aria-labelledby"
> &
  Named & {
    options: readonly SwatchOption[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    name?: string;
    disabled?: boolean;
  };

/** 決まった色の中から1つを選ぶ。`ColorPicker` の中では、その色を書き換える */
export function ColorSwatchPicker({
  options,
  value,
  defaultValue,
  onValueChange,
  name,
  disabled,
  className,
  ...props
}: ColorSwatchPickerProps) {
  const picker = useContext(Context);
  const ownName = useId();
  const [own, setOwn] = useState(defaultValue);
  const root = useRef<HTMLDivElement>(null);
  useFormReset(root, () => setOwn(defaultValue));
  const current = parseColor(value ?? (picker ? formatColor(picker.color) : (own ?? "")));
  return (
    <div
      {...props}
      className={classNames("smn-color-swatches", className)}
      ref={root}
      role="radiogroup"
    >
      {options.map((option) => {
        const color = parseColor(option.value) ?? BLACK;
        return (
          <input
            aria-label={option.label ?? (picker?.describe ?? describeColor)(color)}
            checked={current !== null && formatColor(current) === formatColor(color)}
            className="smn-color-swatch"
            disabled={disabled || picker?.disabled}
            key={option.value}
            name={name ?? ownName}
            onChange={() => {
              setOwn(option.value);
              if (picker && value === undefined) picker.change(color);
              onValueChange?.(option.value);
            }}
            style={vars({ "--_color": formatColor(color) })}
            title={option.label}
            type="radio"
            value={option.value}
          />
        );
      })}
    </div>
  );
}
