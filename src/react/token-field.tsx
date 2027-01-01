"use client";
import { type ComponentPropsWithRef, useEffect, useRef, useState } from "react";
import { announce } from "../aria/announce.ts";
import { tokenInput } from "../aria/token-input.ts";
import { Field, type FieldProps, useField } from "./field.tsx";
import { TagGroup } from "./tag-group.tsx";
import { useFormReset } from "./use-form-reset.ts";

export interface TokenFieldProps
  extends
    Omit<
      ComponentPropsWithRef<"input">,
      "ref" | "type" | "value" | "defaultValue" | "onChange" | "required"
    >,
    FieldProps {
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
  /** 外すボタンの名前。`{label}` が言葉になる */
  removeText?: string;
  /** 言葉が決まったときに読み上げる文。`{label}` が言葉になる */
  addedText?: string;
  /** もう入っている言葉を打ったときに読み上げる文。`{label}` が言葉になる */
  duplicateText?: string;
}

/** 言葉をいくつも入れる。Enter か「、」で1つずつ決まる */
export function TokenField({
  label,
  description,
  error,
  requiredText,
  value,
  defaultValue = [],
  onValueChange,
  removeText,
  addedText = "{label}を入れました",
  duplicateText = "{label}はもう入っています",
  name,
  className,
  ...props
}: TokenFieldProps) {
  const texts = { label, description, error, requiredText };
  const { control, ...field } = useField(props, texts);
  const input = useRef<HTMLInputElement>(null);
  const tags = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLSpanElement>(null);
  /** 頼んだがまだ入っていない言葉。使う側が断ることがあるので、入ってから読み上げる */
  const asked = useRef<readonly string[]>([]);
  const [own, setOwn] = useState(defaultValue);
  const tokens = value ?? own;
  useFormReset(tags, () => setOwn(defaultValue));

  const change = (next: readonly string[]) => {
    setOwn(next);
    onValueChange?.(next);
  };

  const say = (text: string, words: readonly string[]) => {
    if (status.current && words.length > 0) {
      announce(
        status.current,
        text.replace("{label}", () => words.join("、")),
      );
    }
  };

  useEffect(() => {
    const entered = asked.current.filter((token) => tokens.includes(token));
    if (entered.length === 0) return;
    asked.current = [];
    say(addedText, entered);
  });

  useEffect(() => {
    if (!input.current) return;
    const stop = new AbortController();
    tokenInput(
      input.current,
      {
        onAdd: (added) => {
          const fresh = [...new Set(added)].filter((token) => !tokens.includes(token));
          asked.current = fresh;
          if (fresh.length > 0) change([...tokens, ...fresh]);
          else say(duplicateText, added);
        },
        // いきなり消さず、まず最後の札へ移る。もう一度押すと外れる
        onBack: () =>
          [...(tags.current?.querySelectorAll<HTMLElement>("[data-remove]") ?? [])].at(-1)?.focus(),
      },
      stop.signal,
    );
    return () => stop.abort();
  });

  return (
    <Field
      className={className}
      controlId={control.id}
      field={field}
      props={texts}
      required={undefined}
    >
      <div className="smn-token-field" ref={tags}>
        {/* なくすと、最後の1つを外したときに、欄へ移れない */}
        <TagGroup
          aria-labelledby={field.labelId}
          disabled={props.disabled || props.readOnly}
          emptyFocus={control.id}
          hidden={tokens.length === 0}
          items={tokens.map((token) => ({ value: token, label: token }))}
          onRemove={(token) => change(tokens.filter((other) => other !== token))}
          {...(removeText && { removeText })}
        />
        <input
          autoComplete="off"
          enterKeyHint="done"
          {...props}
          {...control}
          className="smn-input"
          ref={input}
          type="text"
        />
        <span className="smn-visually-hidden" ref={status} role="status" />
      </div>
      {name &&
        tokens.map((token) => (
          <input
            disabled={props.disabled}
            form={props.form}
            key={token}
            name={name}
            type="hidden"
            value={token}
          />
        ))}
    </Field>
  );
}
