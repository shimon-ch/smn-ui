"use client";
import { type ComponentPropsWithRef, type ReactNode, useId } from "react";
import { classNames, type Named } from "./names.ts";

interface GaugeProps {
  label: ReactNode;
  /** 横に出す値。書かなければ割合を出す */
  valueText?: string | undefined;
}

const percent = (ratio: number): string =>
  new Intl.NumberFormat("ja-JP", { style: "percent" }).format(Math.min(Math.max(ratio, 0), 1));

function Gauge({
  id,
  label,
  text,
  className,
  children,
}: {
  id: string;
  label: ReactNode;
  text: string | undefined;
  className: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className={classNames("smn-gauge", className)}>
      <label className="smn-label" htmlFor={id} id={`${id}-label`}>
        {label}
      </label>
      {/* 値は要素が読み上げる。見える文は二重に読ませない */}
      <span aria-hidden="true" className="smn-gauge-value">
        {text}
      </span>
      {children}
    </div>
  );
}

export interface ProgressBarProps
  extends Omit<ComponentPropsWithRef<"progress">, "value" | "children">, GaugeProps {
  /** 進んだ量。どれだけかかるか分からない間は書かない */
  value?: number | undefined;
  max?: number;
}

/** 終わりのある作業が、どこまで進んだか */
export function ProgressBar({
  label,
  value,
  max = 100,
  valueText,
  className,
  ...props
}: ProgressBarProps) {
  const ownId = useId();
  const id = props.id ?? ownId;
  const text = valueText ?? (value === undefined ? undefined : percent(value / max));
  return (
    <Gauge className={className} id={id} label={label} text={text}>
      <progress
        // label だけでは、名前として扱わない支援技術があるかもしれない
        aria-labelledby={`${id}-label`}
        {...props}
        aria-valuetext={valueText}
        className="smn-progress"
        id={id}
        max={max}
        value={value}
      />
    </Gauge>
  );
}

export interface MeterProps
  extends Omit<ComponentPropsWithRef<"meter">, "value" | "children">, GaugeProps {
  value: number;
  min?: number;
  max?: number;
}

/** 決まった幅の中の、今の量。残りの容量や、予約の埋まり具合など */
export function Meter({
  label,
  value,
  min = 0,
  max = 100,
  valueText,
  className,
  ...props
}: MeterProps) {
  const ownId = useId();
  const id = props.id ?? ownId;
  const text = valueText ?? percent((value - min) / (max - min));
  return (
    <Gauge className={className} id={id} label={label} text={text}>
      <meter
        aria-labelledby={`${id}-label`}
        {...props}
        aria-valuetext={text}
        className="smn-meter"
        id={id}
        max={max}
        min={min}
        value={value}
      />
    </Gauge>
  );
}

export interface ProgressStep {
  value: string;
  label: ReactNode;
}

export type ProgressListProps = Omit<ComponentPropsWithRef<"ol">, "children"> &
  Named & {
    steps: readonly ProgressStep[];
    /** 今いる段階の `value` */
    current: string;
    doneText?: string;
    currentText?: string;
    waitingText?: string;
    /** 渡すと、済んだ段階がボタンになり、押すと何番目かを渡す */
    onStepSelect?: (index: number) => void;
  };

/** いくつかの段階のうち、どこにいるか */
export function ProgressList({
  steps,
  current,
  doneText = "完了",
  currentText = "現在",
  waitingText = "未完了",
  onStepSelect,
  className,
  ...props
}: ProgressListProps) {
  const at = steps.findIndex(({ value }) => value === current);
  return (
    // Safari は、印を消した一覧を、一覧として読み上げない
    // oxlint-disable-next-line jsx-a11y/no-redundant-roles
    <ol {...props} className={classNames("smn-progress-list", className)} role="list">
      {steps.map(({ value, label }, index) => {
        const state = index < at ? "done" : index === at ? "current" : "waiting";
        const text = { done: doneText, current: currentText, waiting: waitingText }[state];
        const parts = (
          <>
            <span aria-hidden="true" className="smn-progress-number">
              {index + 1}
            </span>
            <span>
              {label}
              <span className="smn-visually-hidden">、{text}</span>
            </span>
          </>
        );
        return (
          <li aria-current={index === at ? "step" : undefined} data-state={state} key={value}>
            {onStepSelect && state === "done" ? (
              <button onClick={() => onStepSelect(index)} type="button">
                {parts}
              </button>
            ) : (
              parts
            )}
          </li>
        );
      })}
    </ol>
  );
}
