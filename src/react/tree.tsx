"use client";
import {
  type ComponentPropsWithRef,
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { TREE_TAG, type TreeElement, type TreeToggleEvent } from "../elements/tree.ts";
import { classNames, type Named } from "./names.ts";
import { type Selection, useSelection } from "./use-selection.ts";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-tree": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<TreeElement>,
        TreeElement
      > & { defer?: boolean; selectable?: boolean; multiple?: boolean };
    }
  }
}

const Context = createContext<{
  values: readonly string[];
  expanded: readonly string[];
  selects: boolean;
}>({ values: [], expanded: [], selects: false });

const Level = createContext(1);

export type TreeProps = Omit<
  HTMLAttributes<HTMLElement>,
  "role" | "defaultValue" | "aria-label" | "aria-labelledby"
> &
  Named &
  Selection & {
    /** 開いている項目の `value` */
    expanded?: readonly string[];
    defaultExpanded?: readonly string[];
    onExpandedChange?: (expanded: readonly string[]) => void;
  };

/** 入れ子の一覧。ページへ移るものは `NavigationTree` を使う */
export function Tree(props: TreeProps) {
  const {
    selection = "none",
    value: _value,
    defaultValue: _defaultValue,
    onValueChange: _onValueChange,
    expanded,
    defaultExpanded = [],
    onExpandedChange,
    className,
    children,
    ...rest
  } = props;
  const ref = useStart<TreeElement>();
  const values = useSelection(ref, props);
  const [own, setOwn] = useState(defaultExpanded);
  const open = expanded ?? own;

  useEffect(() => {
    const element = ref.current;
    const listener = (event: TreeToggleEvent) => {
      event.preventDefault();
      const { value: target, expanded: opens } = event.detail;
      const next = opens ? [...open, target] : open.filter((other) => other !== target);
      setOwn(next);
      onExpandedChange?.(next);
    };
    element?.addEventListener("treetoggle", listener);
    return () => element?.removeEventListener("treetoggle", listener);
  }, [ref, open, onExpandedChange]);

  return (
    <TREE_TAG
      {...rest}
      aria-multiselectable={selection === "multiple" || undefined}
      className={classNames("smn-tree", className)}
      defer
      multiple={selection === "multiple"}
      ref={ref}
      role="tree"
      selectable={selection === "single"}
    >
      <Context value={{ values, expanded: open, selects: selection !== "none" }}>
        {children}
      </Context>
    </TREE_TAG>
  );
}

export interface TreeItemProps extends Omit<ComponentPropsWithRef<"div">, "role"> {
  value: string;
  label: ReactNode;
  disabled?: boolean;
  /** 子の `TreeItem` */
  children?: ReactNode;
}

export function TreeItem({ value, label, disabled, className, children, ...props }: TreeItemProps) {
  const { values, expanded, selects } = useContext(Context);
  const level = useContext(Level);
  const parent = children != null;
  const open = expanded.includes(value);
  return (
    <div className="smn-tree-item">
      <div
        {...props}
        aria-disabled={disabled}
        aria-expanded={parent ? open : undefined}
        aria-level={level}
        aria-selected={selects ? values.includes(value) : undefined}
        className={classNames("smn-item", className)}
        data-value={value}
        role="treeitem"
      >
        <span className="smn-tree-toggle" data-toggle={parent ? "" : undefined} />
        <span className="smn-item-text">{label}</span>
        {selects && <span className="smn-item-mark" />}
      </div>
      {parent && (
        <div className="smn-tree-group" data-tree-group="" hidden={!open}>
          <Level value={level + 1}>{children}</Level>
        </div>
      )}
    </div>
  );
}
