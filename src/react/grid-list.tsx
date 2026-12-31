"use client";
import {
  type ComponentPropsWithRef,
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
  useEffect,
  useId,
} from "react";
import {
  GRID_LIST_TAG,
  type GridListElement,
  type ItemActionEvent,
} from "../elements/grid-list.ts";
import { classNames, type Named } from "./names.ts";
import { type Selection, useSelection } from "./use-selection.ts";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-grid-list": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<GridListElement>,
        GridListElement
      > & { defer?: boolean; selectable?: boolean; multiple?: boolean; actionable?: boolean };
    }
  }
}

const Context = createContext<{ values: readonly string[]; selects: boolean }>({
  values: [],
  selects: false,
});

export type GridListProps = Omit<
  HTMLAttributes<HTMLElement>,
  "role" | "defaultValue" | "aria-label" | "aria-labelledby"
> &
  Named &
  Selection & {
    /** Enter で呼ぶ。選べない一覧では、押したときにも呼ぶ */
    onAction?: (value: string) => void;
  };

/** ボタンやメニューを持つ行を並べる */
export function GridList(props: GridListProps) {
  const {
    selection = "none",
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    onAction,
    className,
    children,
    ...rest
  } = props;
  const ref = useStart<GridListElement>();
  const values = useSelection(ref, props);

  useEffect(() => {
    const element = ref.current;
    if (!element || !onAction) return;
    const listener = (event: ItemActionEvent) => onAction(event.detail.value);
    element.addEventListener("itemaction", listener);
    return () => element.removeEventListener("itemaction", listener);
  }, [ref, onAction]);

  return (
    <GRID_LIST_TAG
      {...rest}
      actionable={onAction !== undefined}
      aria-multiselectable={selection === "multiple" || undefined}
      className={classNames("smn-grid-list", className)}
      defer
      multiple={selection === "multiple"}
      ref={ref}
      role="grid"
      selectable={selection === "single"}
    >
      <Context value={{ values, selects: selection !== "none" }}>{children}</Context>
    </GRID_LIST_TAG>
  );
}

export interface GridListItemProps extends Omit<ComponentPropsWithRef<"div">, "role"> {
  value: string;
  disabled?: boolean;
  description?: ReactNode;
  /** 行の右に置く操作。Tab では止まらず、横の矢印で移る */
  actions?: ReactNode;
}

export function GridListItem({
  value,
  disabled,
  description,
  actions,
  className,
  children,
  ...props
}: GridListItemProps) {
  const { values, selects } = useContext(Context);
  const id = useId();
  return (
    <div
      {...props}
      aria-describedby={description ? `${id}-description` : undefined}
      aria-disabled={disabled}
      aria-labelledby={`${id}-label`}
      aria-selected={selects ? values.includes(value) : undefined}
      className={classNames("smn-item", className)}
      data-value={value}
      role="row"
    >
      <div className="smn-grid-list-cell" role="gridcell">
        {selects && <span className="smn-item-mark" />}
        <span className="smn-item-text">
          <span id={`${id}-label`}>{children}</span>
          {description && (
            <span className="smn-item-description" id={`${id}-description`}>
              {description}
            </span>
          )}
        </span>
        {actions}
      </div>
    </div>
  );
}
