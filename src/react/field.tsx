"use client";
import { type ReactNode, useId } from "react";
import { announceError } from "../aria/announce-error.ts";
import { classNames, ids } from "./names.ts";
import { useSetup } from "./use-setup.ts";

export interface FieldProps {
  /** 見えるラベル。隠さない */
  label: ReactNode;
  /** 入れる前に知っておくこと。placeholder は打つと消えるので、ここに書く */
  description?: ReactNode;
  /** 誤りの文。どう直すかを書く。渡している間は、誤りとして伝える */
  error?: ReactNode;
  /** `required` のときにラベルの横に出す文字 */
  requiredText?: string;
}

interface FieldControl {
  id?: string | undefined;
  "aria-describedby"?: string | undefined;
}

/** ラベル、補助の文、誤りの文の `id` と、それを指す属性 */
export function useField({ id, ...control }: FieldControl, { description, error }: FieldProps) {
  const ownId = useId();
  const controlId = id ?? ownId;
  const labelId = `${controlId}-label`;
  const descriptionId = description == null ? undefined : `${controlId}-description`;
  const errorId = error == null ? undefined : `${controlId}-error`;
  return {
    labelId,
    descriptionId,
    errorId,
    control: {
      id: controlId,
      // 直すために要るのは誤りの文なので、先に読ませる
      "aria-describedby": ids(control["aria-describedby"], errorId, descriptionId),
      // false も書く。書かないと、空の必須欄を、触る前から誤りとして伝えるブラウザがある
      "aria-invalid": errorId !== undefined,
    },
  };
}

type FieldIds = Omit<ReturnType<typeof useField>, "control">;

export function RequiredMark({ text = "必須" }: { text?: string | undefined }) {
  return (
    <>
      {/* 空白がないと「種類必須」のように、続けて1語として読まれる */}{" "}
      <span className="smn-required">{text}</span>
    </>
  );
}

export function Description({ id, children }: { id: string | undefined; children: ReactNode }) {
  // p にすると、利用者のページが p に付けた余白が入り込む
  return (
    id !== undefined && (
      <div className="smn-description" id={id}>
        {children}
      </div>
    )
  );
}

export function FieldError({
  id,
  labelId,
  children,
}: {
  id: string | undefined;
  /** 欄の名前の `id`。後から出た誤りを読み上げるとき、先に言う */
  labelId?: string | undefined;
  children: ReactNode;
}) {
  const ref = useSetup<HTMLDivElement>(announceError);
  return (
    <div className="smn-error-slot" data-label={labelId} ref={ref}>
      {id !== undefined && (
        <div className="smn-error" data-error="" id={id}>
          {children}
        </div>
      )}
      {/* 誤りが出る前から置く。文と一緒に現れた場所は、読まれないことがある */}
      <span className="smn-visually-hidden" role="status" />
    </div>
  );
}

export function Field({
  field,
  controlId,
  props,
  required,
  className,
  children,
}: {
  field: FieldIds;
  controlId: string;
  props: FieldProps;
  required: boolean | undefined;
  className: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className={classNames("smn-field", className)}>
      <label className="smn-label" htmlFor={controlId}>
        <span id={field.labelId}>{props.label}</span>
        {required && <RequiredMark text={props.requiredText} />}
      </label>
      <Description id={field.descriptionId}>{props.description}</Description>
      {children}
      <FieldError id={field.errorId} labelId={field.labelId}>
        {props.error}
      </FieldError>
    </div>
  );
}
