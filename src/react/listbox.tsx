"use client";
import {
  type ComponentPropsWithRef,
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
  useId,
} from "react";
import { LISTBOX_TAG, type ListBoxElement } from "../elements/listbox.ts";
import { classNames, type Named } from "./names.ts";
import { type MultipleSelection, type SingleSelection, useSelection } from "./use-selection.ts";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-listbox": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<ListBoxElement>,
        ListBoxElement
      > & { defer?: boolean; selectable?: boolean; multiple?: boolean };
    }
  }
}

const Selected = createContext<readonly string[]>([]);

type BoxProps = Omit<
  HTMLAttributes<HTMLElement>,
  "role" | "defaultValue" | "aria-label" | "aria-labelledby"
>;

export type ListBoxProps = BoxProps &
  Named &
  (SingleSelection | MultipleSelection) & {
    /** フォームで送る名前。選んだ数だけ送る */
    name?: string;
    form?: string;
  };

/** 開いたままの一覧から選ぶ。項目の中にボタンやリンクを置くなら `GridList` を使う */
export function ListBox(props: ListBoxProps) {
  const {
    selection,
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    name,
    form,
    className,
    children,
    ...rest
  } = props;
  const ref = useStart<ListBoxElement>();
  const values = useSelection(ref, props, form);
  const multiple = selection === "multiple";
  return (
    <>
      <LISTBOX_TAG
        {...rest}
        aria-multiselectable={multiple || undefined}
        className={classNames("smn-listbox", className)}
        defer
        multiple={multiple}
        ref={ref}
        role="listbox"
        selectable
      >
        <Selected value={values}>{children}</Selected>
      </LISTBOX_TAG>
      {name && values.map((v) => <input form={form} key={v} name={name} type="hidden" value={v} />)}
    </>
  );
}

export interface ListBoxOptionProps extends Omit<ComponentPropsWithRef<"div">, "role"> {
  value: string;
  /** 選べない。理由を読めるように、フォーカスはできる */
  disabled?: boolean;
  description?: ReactNode;
}

export function ListBoxOption({
  value,
  disabled,
  description,
  className,
  children,
  ...props
}: ListBoxOptionProps) {
  const selected = useContext(Selected).includes(value);
  const id = useId();
  return (
    <div
      {...props}
      aria-describedby={description ? `${id}-description` : undefined}
      aria-disabled={disabled}
      aria-labelledby={description ? `${id}-label` : undefined}
      aria-selected={selected}
      className={classNames("smn-item", className)}
      data-value={value}
      role="option"
    >
      <span className="smn-item-mark" />
      <span className="smn-item-text">
        <span id={`${id}-label`}>{children}</span>
        {description && (
          <span className="smn-item-description" id={`${id}-description`}>
            {description}
          </span>
        )}
      </span>
    </div>
  );
}

export interface ListBoxGroupProps extends Omit<ComponentPropsWithRef<"div">, "role"> {
  label: ReactNode;
}

export function ListBoxGroup({ label, className, children, ...props }: ListBoxGroupProps) {
  const id = useId();
  return (
    <div
      {...props}
      aria-labelledby={id}
      className={classNames("smn-listbox-group", className)}
      role="group"
    >
      <div className="smn-item-group-label" id={id} role="presentation">
        {label}
      </div>
      {children}
    </div>
  );
}
