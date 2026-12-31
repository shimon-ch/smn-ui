"use client";
import { type ComponentPropsWithRef, type ReactNode, useId } from "react";
import { classNames, ids } from "./names.ts";

export interface SelectProps extends Omit<ComponentPropsWithRef<"select">, "multiple" | "size"> {
  /** 見えるラベル。隠さない */
  label: ReactNode;
  /** 選ぶ前に知っておくこと */
  description?: ReactNode;
  /** 誤りの文。渡している間は、誤りとして伝える */
  error?: ReactNode;
  /** `required` のときにラベルの横に出す文字 */
  requiredText?: string;
  /** `option` と `optgroup` */
  children: ReactNode;
}

export function Select({
  label,
  description,
  error,
  requiredText = "必須",
  className,
  id,
  children,
  ...props
}: SelectProps) {
  const ownId = useId();
  const selectId = id ?? ownId;
  const descriptionId = `${selectId}-description`;
  const errorId = `${selectId}-error`;
  const hasDescription = description != null;
  const hasError = error != null;

  return (
    <div className={classNames("smn-field", className)}>
      <label className="smn-label" htmlFor={selectId}>
        {label}
        {/* 空白がないと「種類必須」のように、続けて1語として読まれる */}
        {props.required && (
          <>
            {" "}
            <span className="smn-required">{requiredText}</span>
          </>
        )}
      </label>
      {/* p にすると、利用者のページが p に付けた余白が入り込む */}
      {hasDescription && (
        <div className="smn-description" id={descriptionId}>
          {description}
        </div>
      )}
      <div className="smn-select">
        <select
          {...props}
          aria-describedby={ids(
            props["aria-describedby"],
            hasError && errorId,
            hasDescription && descriptionId,
          )}
          aria-invalid={hasError || props["aria-invalid"]}
          id={selectId}
        >
          {children}
        </select>
      </div>
      {hasError && (
        <div className="smn-error" id={errorId}>
          {error}
        </div>
      )}
    </div>
  );
}
