"use client";
import {
  type ChangeEvent,
  type ComponentPropsWithRef,
  createContext,
  type ReactNode,
  type Ref,
  useContext,
  useId,
  useMemo,
} from "react";
import { CheckboxGroupContext } from "./checkbox-group-context.ts";
import { Description, FieldError, type FieldProps, RequiredMark, useField } from "./field.tsx";
import { classNames, ids } from "./names.ts";

type InputProps = Omit<ComponentPropsWithRef<"input">, "type" | "role" | "children">;

interface ChoiceProps extends InputProps {
  /** 選ぶ内容。押せる範囲に含める */
  children: ReactNode;
  description?: ReactNode;
}

function Choice({
  kind,
  children,
  description,
  error,
  className,
  after,
  invalid = false,
  ...props
}: ChoiceProps & {
  kind: "checkbox" | "radio" | "switch";
  error?: ReactNode;
  after?: ReactNode;
  invalid?: boolean;
}) {
  const id = useId();
  const descriptionId = description == null ? undefined : `${id}-description`;
  const errorId = error == null ? undefined : `${id}-error`;
  const labelId = `${id}-label`;
  return (
    <div className={classNames(`smn-choice`, className)} data-kind={kind}>
      <label>
        <input
          {...props}
          aria-describedby={ids(props["aria-describedby"], errorId, descriptionId)}
          // 組の誤りは RadioGroup が伝える。radio の役割は aria-invalid を持てない
          aria-invalid={kind === "radio" ? undefined : invalid || errorId !== undefined}
          role={kind === "switch" ? "switch" : undefined}
          type={kind === "radio" ? "radio" : "checkbox"}
        />
        <span>
          <span id={labelId}>{children}</span>
          {after}
        </span>
      </label>
      <Description id={descriptionId}>{description}</Description>
      {kind === "checkbox" && (
        <FieldError id={errorId} labelId={labelId}>
          {error}
        </FieldError>
      )}
    </div>
  );
}

function assign<T>(ref: Ref<T> | undefined, node: T | null): void | (() => void) {
  if (typeof ref === "function") return ref(node);
  if (ref) ref.current = node;
}

export interface CheckboxProps extends ChoiceProps {
  /** 一部だけ選ばれている。まとめて選ぶ欄で使う */
  indeterminate?: boolean;
  /** 誤りの文。どう直すかを書く。渡している間は、誤りとして伝える */
  error?: ReactNode;
  requiredText?: string;
}

export function Checkbox({ indeterminate = false, requiredText, ref, ...props }: CheckboxProps) {
  const inGroup = useGroup(props);
  return (
    <Choice
      {...props}
      {...inGroup}
      after={props.required && <RequiredMark text={requiredText} />}
      kind="checkbox"
      // 属性がなく、プロパティでしか渡せない。押すと外れるので、描画のたびに当て直す
      ref={(node) => {
        if (node) node.indeterminate = indeterminate;
        return assign(ref, node);
      }}
    />
  );
}

/** `CheckboxGroup` の中では、選んでいるかと送る名前を、組が決める。まとめて選ぶ欄は `value` を書かない */
function useGroup({ value, disabled, onChange }: Omit<CheckboxProps, "children">) {
  const group = useContext(CheckboxGroupContext);
  if (!group || typeof value !== "string") return {};
  return {
    ...(group.values === undefined
      ? { defaultChecked: group.defaultValues.includes(value) }
      : { checked: group.values.includes(value) }),
    "data-group-value": true,
    disabled: disabled ?? group.disabled,
    invalid: group.invalid,
    name: group.name,
    onChange: (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
      group.onToggle(value, event.target.checked);
    },
  };
}

export type SwitchProps = Omit<ChoiceProps, "required">;

export function Switch(props: SwitchProps) {
  return <Choice {...props} kind="switch" />;
}

interface RadioGroupValue {
  readonly name: string;
  readonly value: string | null | undefined;
  readonly defaultValue: string | undefined;
  readonly required: boolean;
  readonly disabled: boolean;
  readonly onValueChange: ((value: string) => void) | undefined;
}

const RadioGroupContext = createContext<RadioGroupValue | null>(null);

export interface RadioGroupProps
  extends Omit<ComponentPropsWithRef<"fieldset">, "defaultValue" | "role">, FieldProps {
  /** 書かなければ、ほかの組とぶつからない名前を付ける */
  name?: string;
  /** まだ選んでいないときは `null` */
  value?: string | null;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  required?: boolean;
  /** `Radio` を並べる */
  children: ReactNode;
}

export function RadioGroup({
  label,
  description,
  error,
  requiredText,
  name,
  value,
  defaultValue,
  onValueChange,
  required = false,
  disabled = false,
  className,
  children,
  ...props
}: RadioGroupProps) {
  const texts = { label, description, error, requiredText };
  const { control, ...field } = useField(props, texts);
  const ownName = useId();
  const group = useMemo(
    () => ({ name: name ?? ownName, value, defaultValue, required, disabled, onValueChange }),
    [name, ownName, value, defaultValue, required, disabled, onValueChange],
  );
  return (
    <fieldset
      {...props}
      {...control}
      aria-labelledby={field.labelId}
      aria-required={required || undefined}
      className={classNames("smn-field", className)}
      role="radiogroup"
    >
      <legend className="smn-label">
        <span id={field.labelId}>{label}</span>
        {required && <RequiredMark text={requiredText} />}
      </legend>
      <Description id={field.descriptionId}>{description}</Description>
      <div className="smn-choices">
        <RadioGroupContext value={group}>{children}</RadioGroupContext>
      </div>
      <FieldError id={field.errorId} labelId={field.labelId}>
        {error}
      </FieldError>
    </fieldset>
  );
}

export interface RadioProps extends Omit<
  ChoiceProps,
  "name" | "value" | "checked" | "defaultChecked" | "required"
> {
  value: string;
}

export function Radio({ value, onChange, disabled, ...props }: RadioProps) {
  const group = useContext(RadioGroupContext);
  if (!group) throw new Error("Radio は RadioGroup の中に置く");
  const state =
    group.value === undefined
      ? { defaultChecked: group.defaultValue === value }
      : { checked: group.value === value };
  return (
    <Choice
      {...props}
      {...state}
      disabled={disabled ?? group.disabled}
      kind="radio"
      name={group.name}
      onChange={(event) => {
        onChange?.(event);
        group.onValueChange?.(value);
      }}
      required={group.required}
      value={value}
    />
  );
}
