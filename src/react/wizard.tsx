"use client";
import {
  type HTMLAttributes,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button, type ButtonProps } from "./button.tsx";
import { Form, type FormProps } from "./form.tsx";
import { classNames, type Named } from "./names.ts";
import { ProgressList } from "./progress.tsx";

export interface WizardStep {
  readonly value: string;
  readonly label: string;
}

interface WizardState {
  steps: readonly WizardStep[];
  at: number;
  go: (to: number) => void;
}

const Context = createContext<WizardState | null>(null);

function useWizard(name: string): WizardState {
  const wizard = useContext(Context);
  if (!wizard) throw new Error(`${name} は Wizard の中に置く`);
  return wizard;
}

export type WizardProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  "defaultValue" | "onChange" | "aria-label" | "aria-labelledby" | "role"
> &
  Named & {
    steps: readonly WizardStep[];
    /** 今いる段階の `value` */
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    /** `WizardPanel` を段階の数だけ */
    children: ReactNode;
  };

/** 長い入力を、順に進む段階に分ける */
export function Wizard({
  steps,
  value,
  defaultValue,
  onValueChange,
  className,
  children,
  ...props
}: WizardProps) {
  const [own, setOwn] = useState(defaultValue ?? steps[0]?.value);
  const current = value ?? own ?? "";
  const at = steps.findIndex((step) => step.value === current);
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef(at);

  const go = (to: number) => {
    const step = steps[to];
    if (!step) return;
    setOwn(step.value);
    onValueChange?.(step.value);
  };

  // 中身が入れ替わったことに気づけるように、新しい段階の頭へ移る
  useEffect(() => {
    if (shown.current === at) return;
    shown.current = at;
    root.current?.querySelector<HTMLElement>(":scope > .smn-wizard-panel:not([hidden])")?.focus();
  }, [at]);

  const { "aria-label": label, "aria-labelledby": labelledby, ...rest } = props;
  return (
    <div {...rest} className={classNames("smn-wizard", className)} ref={root}>
      <ProgressList
        {...(labelledby === undefined
          ? { "aria-label": label }
          : { "aria-labelledby": labelledby })}
        current={current}
        onStepSelect={go}
        steps={steps}
      />
      <Context value={{ steps, at, go }}>{children}</Context>
    </div>
  );
}

export interface WizardPanelProps extends Omit<FormProps, "aria-label" | "hidden"> {
  /** `steps` の `value` */
  value: string;
  /** 何番目かを伝える文 */
  positionText?: string;
}

/**
 * 1つの段階。それぞれが `<form>` になるので、Enter で進み、欄の確かめはブラウザがする。
 *
 * 送ると次の段階へ進む。`onSubmit` で `preventDefault` を呼ぶと、進まない。最後の段階では何もしないので、
 * `onSubmit` か `action` で送る。ほかの段階へ移っても、入れた値は残る。
 */
export function WizardPanel({
  value,
  positionText = "{total}段階中{index}、{label}",
  className,
  onSubmit,
  ...props
}: WizardPanelProps) {
  const { steps, at, go } = useWizard("WizardPanel");
  const index = steps.findIndex((step) => step.value === value);
  const step = steps[index];
  if (!step) throw new Error(`WizardPanel の「${value}」が steps にない`);
  return (
    <Form
      {...props}
      aria-label={positionText
        .replace("{total}", String(steps.length))
        .replace("{index}", String(index + 1))
        .replace("{label}", () => step.label)}
      className={classNames("smn-wizard-panel", className)}
      hidden={index !== at}
      onSubmit={(event) => {
        onSubmit?.(event);
        if (event.defaultPrevented || index === steps.length - 1) return;
        event.preventDefault();
        go(index + 1);
      }}
      tabIndex={-1}
    />
  );
}

export type WizardButtonProps = Omit<ButtonProps, "type" | "children"> & { children?: ReactNode };

/** 今の段階を送る。最後の段階では「送信する」など、すること自体の名前を書く */
export function WizardNext({ children = "次へ", variant = "main", ...props }: WizardButtonProps) {
  return (
    <Button {...props} type="submit" variant={variant}>
      {children}
    </Button>
  );
}

/** 前の段階へ戻る。最初の段階では出さない */
export function WizardPrevious({ children = "戻る", onClick, ...props }: WizardButtonProps) {
  const { at, go } = useWizard("WizardPrevious");
  if (at <= 0) return null;
  return (
    <Button
      {...props}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) go(at - 1);
      }}
    >
      {children}
    </Button>
  );
}
