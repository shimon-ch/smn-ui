"use client";
import {
  type ComponentPropsWithRef,
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
} from "react";
import { TABS_TAG, type TabsElement } from "../elements/tabs.ts";
import { classNames, type Named } from "./names.ts";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-tabs": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<TabsElement>,
        TabsElement
      > & {
        defer?: boolean;
        manual?: boolean | undefined;
      };
    }
  }
}

interface TabsContextValue {
  readonly id: string;
  /** サーバーで描いたときに選ばれていたもの。後の切り替えは Web Component が持つ */
  readonly initial: string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

/** 値に空白があると、`id` を並べる属性で2つに分かれる */
const tabIds = (id: string, value: string) => {
  const key = encodeURIComponent(value);
  return { tab: `${id}-tab-${key}`, panel: `${id}-panel-${key}` };
};

function useTab(value: string) {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Tab と TabPanel は Tabs の中に置く");
  return { ...tabIds(context.id, value), selected: context.initial === value };
}

export type TabsProps = Omit<HTMLAttributes<HTMLElement>, "defaultValue"> & {
  onValueChange?: (value: string) => void;
  /** 矢印で移っただけでは切り替えない。中身を後から取りに行くときに使う */
  manual?: boolean;
  /** `TabList` を1つと、`Tab` と同じ数の `TabPanel` */
  children: ReactNode;
} & ({ value: string; defaultValue?: never } | { defaultValue: string; value?: never });

export function Tabs({
  value,
  defaultValue,
  onValueChange,
  manual,
  className,
  children,
  ...props
}: TabsProps) {
  const id = useId();
  const [initial] = useState(value ?? defaultValue);
  const context = useMemo(() => ({ id, initial }), [id, initial]);
  const ref = useStart<TabsElement>();

  useEffect(() => {
    if (value !== undefined) ref.current?.select(value);
  }, [ref, value]);

  // JSX に on… で渡すと、サーバーで描いた要素に付かない(React 19.3 で確認)
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const stop = new AbortController();
    element.addEventListener(
      "tabselect",
      (event) => {
        // 値を React が持つときは、React が決めるまで切り替えない
        if (value !== undefined) event.preventDefault();
        onValueChange?.(event.detail.value);
      },
      { signal: stop.signal },
    );
    return () => stop.abort();
  }, [ref, value, onValueChange]);

  return (
    <TABS_TAG
      {...props}
      className={classNames("smn-tabs", className)}
      defer
      manual={manual}
      ref={ref}
    >
      <TabsContext value={context}>{children}</TabsContext>
    </TABS_TAG>
  );
}

export type TabListProps = Omit<
  ComponentPropsWithRef<"div">,
  "role" | "aria-label" | "aria-labelledby"
> &
  Named;

export function TabList({ className, ...props }: TabListProps) {
  return <div {...props} className={classNames("smn-tab-list", className)} role="tablist" />;
}

export interface TabProps extends Omit<
  ComponentPropsWithRef<"button">,
  "id" | "role" | "type" | "tabIndex" | "aria-selected" | "aria-controls"
> {
  value: string;
}

export function Tab({ value, className, ...props }: TabProps) {
  const { tab, panel, selected } = useTab(value);
  return (
    <button
      {...props}
      aria-controls={panel}
      aria-selected={selected}
      className={classNames("smn-tab", className)}
      id={tab}
      role="tab"
      tabIndex={selected ? 0 : -1}
      type="button"
      value={value}
    />
  );
}

export interface TabPanelProps extends Omit<
  ComponentPropsWithRef<"div">,
  "id" | "role" | "hidden" | "tabIndex" | "aria-labelledby"
> {
  value: string;
}

export function TabPanel({ value, className, children, ...props }: TabPanelProps) {
  const { tab, panel, selected } = useTab(value);
  return (
    <div
      {...props}
      aria-labelledby={tab}
      className={classNames("smn-tab-panel", className)}
      hidden={!selected}
      id={panel}
      role="tabpanel"
      tabIndex={0}
    >
      {/* 余白は中に付ける。検索で見つかるように隠した面は、自分の余白を残す */}
      <div className="smn-tab-content">{children}</div>
    </div>
  );
}
