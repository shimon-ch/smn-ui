"use client";
import { type ComponentPropsWithRef, type RefObject, useEffect, useRef, useState } from "react";
import { COMBOBOX_TAG, type ComboboxElement } from "../elements/combobox.ts";
import { Field, type FieldProps, useField } from "./field.tsx";
import { useRedraw } from "./use-redraw.ts";
import { useStart } from "./use-start.ts";
import { useElementEvent } from "./use-element-event.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-combobox": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<ComboboxElement>,
        ComboboxElement
      > & {
        defer?: boolean;
        restrict?: boolean;
        inline?: boolean;
        nofilter?: boolean;
        "count-text"?: string;
        "selected-text"?: string;
      };
    }
  }
}

export interface ComboboxOption {
  /** 見せる文字。同じ文字を2つ入れない */
  readonly label: string;
  /** ふりがな。漢字に変換しなくても見つかるようにする */
  readonly reading?: string;
}

interface CommonProps<Option extends ComboboxOption> extends FieldProps {
  options: readonly Option[];
  /** `false` にすると絞り込まない。打った文字に合わせて `options` を入れ替えるときに使う */
  filter?: boolean | undefined;
  /** 開くボタンの名前 */
  openText?: string | undefined;
  /** 候補の数を読み上げる文。`{count}` が数になる */
  countText?: string | undefined;
  /** 選んだことを読み上げる文。`{label}` が選んだ文字になる */
  selectedText?: string | undefined;
}

type InputProps = Omit<
  ComponentPropsWithRef<"input">,
  "type" | "role" | "list" | "autoComplete" | "aria-expanded" | "aria-controls"
>;

interface PartsProps extends CommonProps<ComboboxOption & { readonly value?: string }> {
  input: InputProps;
  className: string | undefined;
  /** 候補から選ぶだけの欄。`name` は選んだ値に付ける */
  restrict?: { name: string | undefined; value: string; emptyText: string };
  elementRef: RefObject<ComboboxElement | null>;
}

function Parts({
  label,
  description,
  error,
  requiredText,
  options,
  filter = true,
  openText = "候補を開く",
  countText = "候補は{count}件",
  selectedText = "{label}を選びました",
  input,
  className,
  restrict,
  elementRef,
}: PartsProps) {
  const texts = { label, description, error, requiredText };
  const { control, ...field } = useField(input, texts);
  const listId = `${control.id}-list`;
  return (
    <Field
      className={className}
      controlId={control.id}
      field={field}
      props={texts}
      required={input.required}
    >
      <COMBOBOX_TAG
        className="smn-combobox"
        count-text={countText}
        defer
        nofilter={!filter}
        ref={elementRef}
        restrict={restrict !== undefined}
        selected-text={selectedText}
      >
        <input
          {...input}
          {...control}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={false}
          autoCapitalize="none"
          autoComplete="off"
          className="smn-input"
          role="combobox"
          spellCheck={false}
          type="text"
        />
        {restrict && (
          <input
            disabled={input.disabled}
            form={input.form}
            name={restrict.name}
            type="hidden"
            value={restrict.value}
          />
        )}
        {/* キーボードでは矢印で開ける。Tab で止まる場所を増やさない */}
        <button
          aria-controls={listId}
          aria-expanded={false}
          aria-label={openText}
          className="smn-combobox-button"
          disabled={input.disabled || input.readOnly}
          tabIndex={-1}
          type="button"
        />
        {/* はみ出した一覧は、それ自体が Tab で止まる場所になる */}
        <div className="smn-popover smn-combobox-popup" popover="manual" tabIndex={-1}>
          <div aria-labelledby={field.labelId} id={listId} role="listbox">
            {options.map((option, index) => (
              <div
                aria-selected={false}
                className="smn-option"
                data-reading={option.reading}
                data-value={option.value}
                id={`${listId}-${index}`}
                key={option.value ?? option.label}
                role="option"
              >
                {option.label}
              </div>
            ))}
          </div>
          {restrict && (
            <div className="smn-combobox-empty" data-empty="" hidden>
              {restrict.emptyText}
            </div>
          )}
        </div>
        <span className="smn-visually-hidden" role="status" />
      </COMBOBOX_TAG>
    </Field>
  );
}

export interface ComboboxProps extends InputProps, CommonProps<ComboboxOption> {}

/** 自由に書ける欄に、候補を添える。候補から必ず選ぶなら `FilterableSelect` を使う */
export function Combobox({
  label,
  description,
  error,
  requiredText,
  options,
  filter,
  openText,
  countText,
  selectedText,
  className,
  ...input
}: ComboboxProps) {
  const ref = useStart<ComboboxElement>();
  return (
    <Parts
      {...{ label, description, error, requiredText, options, filter, openText, countText }}
      selectedText={selectedText}
      className={className}
      elementRef={ref}
      input={input}
    />
  );
}

export interface FilterableSelectOption extends ComboboxOption {
  /** 送る値 */
  readonly value: string;
}

export interface FilterableSelectProps
  extends
    Omit<InputProps, "value" | "defaultValue" | "onChange">,
    CommonProps<FilterableSelectOption> {
  value?: string;
  defaultValue?: string;
  /** 選び直したときに呼ぶ。空にしたときは `""` */
  onValueChange?: (value: string) => void;
  /** 見つからないときに出す文 */
  emptyText?: string;
}

/** 文字で絞り込んで、1つを選ぶ。少なければ `Select` を使う */
export function FilterableSelect({
  label,
  description,
  error,
  requiredText,
  options,
  filter,
  openText,
  countText,
  selectedText,
  className,
  value,
  defaultValue = "",
  onValueChange,
  emptyText = "見つかりません",
  name,
  ...input
}: FilterableSelectProps) {
  const ref = useStart<ComboboxElement>();
  const labelOf = (wanted: string) => options.find((o) => o.value === wanted)?.label;
  // 初めの値は変えない。変えると、フォームを戻したときの値も変わる
  const [initial] = useState(() => {
    const first = value ?? defaultValue;
    return { value: first, label: labelOf(first) ?? "" };
  });
  const [own, setOwn] = useState(initial.value);
  const current = value ?? own;
  const text = labelOf(current);
  const redraw = useRedraw();
  const shown = useRef(current);

  useEffect(() => {
    // 選んだ後で候補が入れ替わり、選んだものがなくなることがある。文字は消さずに残す
    if (text !== undefined || shown.current !== current) ref.current?.setText(text ?? "", current);
    shown.current = current;
  });

  useElementEvent(ref, "comboboxchange", (event) => {
    setOwn(event.detail.value);
    onValueChange?.(event.detail.value);
    redraw();
  });

  return (
    <Parts
      {...{ label, description, error, requiredText, options, filter, openText, countText }}
      selectedText={selectedText}
      className={className}
      elementRef={ref}
      input={{ ...input, defaultValue: initial.label }}
      restrict={{ name, value: current, emptyText }}
    />
  );
}
