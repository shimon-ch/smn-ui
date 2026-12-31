"use client";
import { type ComponentPropsWithRef, type ReactNode, useEffect } from "react";
import type { ComboboxElement, OptionSelectEvent } from "../elements/combobox.ts";
import { Field, type FieldProps, useField } from "./field.tsx";
import { useStart } from "./use-start.ts";

export interface AutocompleteOption {
  readonly value: string;
  readonly label: string;
  /** ふりがな。漢字に変換しなくても見つかるようにする */
  readonly reading?: string;
  readonly description?: ReactNode;
  readonly disabled?: boolean;
}

export interface AutocompleteProps
  extends
    Omit<
      ComponentPropsWithRef<"input">,
      "type" | "role" | "list" | "autoComplete" | "aria-expanded" | "aria-controls" | "onSelect"
    >,
    FieldProps {
  options: readonly AutocompleteOption[];
  /** 選んだときに呼ぶ。欄の文字は変えない */
  onSelect: (value: string) => void;
  /** `false` にすると絞り込まない。打った文字に合わせて `options` を入れ替えるときに使う */
  filter?: boolean;
  /** 候補の数を読み上げる文。`{count}` が数になる */
  countText?: string;
  emptyText?: string;
}

/** 開いたままの一覧を、打った文字で絞り込んで選ぶ。操作や行き先を探すときに使う */
export function Autocomplete({
  label,
  description,
  error,
  requiredText,
  options,
  onSelect,
  filter = true,
  countText = "候補は{count}件",
  emptyText = "見つかりません",
  className,
  ...input
}: AutocompleteProps) {
  const ref = useStart<ComboboxElement>();
  const texts = { label, description, error, requiredText };
  const { control, ...field } = useField(input, texts);
  const listId = `${control.id}-list`;

  useEffect(() => {
    const element = ref.current;
    const listener = (event: OptionSelectEvent) => onSelect(event.detail.value);
    element?.addEventListener("optionselect", listener);
    return () => element?.removeEventListener("optionselect", listener);
  }, [ref, onSelect]);

  return (
    <Field
      className={className}
      controlId={control.id}
      field={field}
      props={texts}
      required={input.required}
    >
      <smn-combobox
        className="smn-combobox smn-autocomplete"
        count-text={countText}
        defer
        inline
        nofilter={!filter}
        ref={ref}
      >
        <input
          {...input}
          {...control}
          aria-autocomplete="list"
          aria-controls={listId}
          aria-expanded={true}
          autoCapitalize="none"
          autoComplete="off"
          className="smn-input"
          enterKeyHint="go"
          role="combobox"
          spellCheck={false}
          type="text"
        />
        {/* はみ出した一覧は、それ自体が Tab で止まる場所になる */}
        <div className="smn-autocomplete-list" data-list="" tabIndex={-1}>
          <div aria-labelledby={field.labelId} id={listId} role="listbox">
            {options.map((option, index) => (
              <div
                aria-describedby={option.description ? `${listId}-${index}-note` : undefined}
                aria-disabled={option.disabled}
                aria-labelledby={option.description ? `${listId}-${index}-label` : undefined}
                aria-selected={false}
                className="smn-option"
                data-reading={option.reading}
                data-value={option.value}
                id={`${listId}-${index}`}
                key={option.value}
                role="option"
              >
                <span className="smn-item-text">
                  <span id={`${listId}-${index}-label`}>{option.label}</span>
                  {option.description && (
                    <span className="smn-item-description" id={`${listId}-${index}-note`}>
                      {option.description}
                    </span>
                  )}
                </span>
              </div>
            ))}
          </div>
          <div className="smn-combobox-empty" data-empty="" hidden>
            {emptyText}
          </div>
        </div>
        <span className="smn-visually-hidden" role="status" />
      </smn-combobox>
    </Field>
  );
}
