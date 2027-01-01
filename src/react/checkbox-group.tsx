"use client";
import { type HTMLAttributes, type ReactNode, useEffect, useRef } from "react";
import { CheckboxGroupContext } from "./checkbox-group-context.ts";
import { Description, FieldError, type FieldProps, RequiredMark, useField } from "./field.tsx";
import { classNames } from "./names.ts";
import { useFormReset } from "./use-form-reset.ts";

export interface CheckboxGroupProps
  extends Omit<HTMLAttributes<HTMLFieldSetElement>, "defaultValue" | "role">, FieldProps {
  /** フォームで送る名前。選んだ数だけ送る */
  name?: string;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
  /** 1つ以上選ぶまで、送れないようにする */
  required?: boolean;
  /** 1つも選ばずに送ろうとしたときに、ブラウザが出す文 */
  missingText?: string;
  disabled?: boolean;
  /** `value` を付けた `Checkbox` を並べる */
  children: ReactNode;
}

/** いくつ選んでもよい選択肢をまとめる。1つだけ選ぶなら `RadioGroup` を使う */
export function CheckboxGroup({
  label,
  description,
  error,
  requiredText,
  name,
  value,
  defaultValue = [],
  onValueChange,
  required = false,
  missingText = "1つ以上選んでください",
  disabled = false,
  className,
  children,
  ...props
}: CheckboxGroupProps) {
  const { control, ...field } = useField(props, { label, description, error });
  const { "aria-invalid": invalid, ...attributes } = control;
  const box = useRef<HTMLDivElement>(null);

  const boxes = () => [
    ...(box.current?.querySelectorAll<HTMLInputElement>("input[data-group-value]") ?? []),
  ];
  // `required` は、すべての欄を選ぶまで送れない意味になる。組として確かめるには、自分で伝える
  const check = () => {
    const missing = required && !boxes().some((input) => input.checked);
    for (const [index, input] of boxes().entries()) {
      input.setCustomValidity(missing && index === 0 ? missingText : "");
    }
  };
  useEffect(check);
  useFormReset(box, check);

  const onToggle = (target: string, checked: boolean) => {
    check();
    // 自分で値を持たず、欄から読む。React が動く前に選んだものも、失わない
    const now =
      value ??
      boxes()
        .filter((input) => input.checked && input.value !== target)
        .map((input) => input.value);
    onValueChange?.(checked ? [...now, target] : now.filter((other) => other !== target));
  };

  return (
    <fieldset {...props} {...attributes} className={classNames("smn-field", className)}>
      <legend className="smn-label">
        <span id={field.labelId}>{label}</span>
        {required && <RequiredMark text={requiredText} />}
      </legend>
      <Description id={field.descriptionId}>{description}</Description>
      <div className="smn-choices" ref={box}>
        <CheckboxGroupContext
          value={{ name, values: value, defaultValues: defaultValue, disabled, invalid, onToggle }}
        >
          {children}
        </CheckboxGroupContext>
      </div>
      <FieldError id={field.errorId} labelId={field.labelId}>
        {error}
      </FieldError>
    </fieldset>
  );
}
