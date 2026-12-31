"use client";
import {
  type ComponentPropsWithRef,
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
  useId,
  useRef,
  useState,
} from "react";
import { classNames, type Named } from "./names.ts";
import { useFormReset } from "./use-form-reset.ts";
import { useRedraw } from "./use-redraw.ts";

interface GroupContext {
  name: string;
  type: "radio" | "checkbox";
  values: readonly string[];
  toggle: (value: string, checked: boolean) => void;
}

const Context = createContext<GroupContext | null>(null);

interface Single {
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface Multiple {
  multiple: true;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
}

export type ToggleButtonGroupProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "role" | "defaultValue" | "aria-label" | "aria-labelledby"
> &
  Named &
  (Single | Multiple) & {
    /** フォームで送る名前 */
    name?: string;
    children: ReactNode;
  };

/** 少ない選択肢を、横に並べて切り替える。並べ方、表示の切り替えなど */
export function ToggleButtonGroup(props: ToggleButtonGroupProps) {
  const ownName = useId();
  const {
    multiple,
    value,
    defaultValue,
    onValueChange: _onValueChange,
    name,
    className,
    children,
    ...rest
  } = props;
  const [own, setOwn] = useState(defaultValue);
  const current = value ?? own;
  const box = useRef<HTMLDivElement>(null);
  const redraw = useRedraw();
  useFormReset(box, () => {
    setOwn(defaultValue);
    // ブラウザが欄を初めの値に戻した。使う側が値を持つときは、その値に合わせ直す
    redraw();
  });
  const values = current === undefined ? [] : typeof current === "string" ? [current] : current;
  const toggle = (target: string, checked: boolean) => {
    if (props.multiple) {
      const next = checked ? [...values, target] : values.filter((other) => other !== target);
      setOwn(next);
      props.onValueChange?.(next);
    } else {
      setOwn(target);
      props.onValueChange?.(target);
    }
  };
  return (
    <div
      {...rest}
      className={classNames("smn-toggle-group", className)}
      ref={box}
      role={multiple ? "group" : "radiogroup"}
    >
      <Context
        value={{ name: name ?? ownName, type: multiple ? "checkbox" : "radio", values, toggle }}
      >
        {children}
      </Context>
    </div>
  );
}

export interface ToggleOptionProps extends Omit<
  ComponentPropsWithRef<"input">,
  "type" | "checked" | "defaultChecked" | "name" | "value"
> {
  value: string;
  children: ReactNode;
}

export function ToggleOption({
  value,
  className,
  children,
  onChange,
  ...props
}: ToggleOptionProps) {
  const group = useContext(Context);
  if (!group) throw new Error("ToggleOption は ToggleButtonGroup の中に置く");
  return (
    <label className={classNames("smn-toggle-option", className)}>
      <input
        {...props}
        checked={group.values.includes(value)}
        name={group.name}
        onChange={(event) => {
          onChange?.(event);
          group.toggle(value, event.target.checked);
        }}
        type={group.type}
        value={value}
      />
      {children}
    </label>
  );
}
