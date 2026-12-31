"use client";
import { type RefObject, useState } from "react";
import { useFormReset } from "./use-form-reset.ts";
import { useElementEvent } from "./use-element-event.ts";

export interface NoSelection {
  selection?: "none";
  value?: never;
  defaultValue?: never;
  onValueChange?: never;
}

export interface SingleSelection {
  selection: "single";
  /** 選んでいなければ `null` */
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string) => void;
}

export interface MultipleSelection {
  selection: "multiple";
  value?: readonly string[];
  defaultValue?: readonly string[];
  onValueChange?: (value: readonly string[]) => void;
}

export type Selection = NoSelection | SingleSelection | MultipleSelection;

const toValues = (value: string | readonly string[] | null | undefined): readonly string[] =>
  value == null ? [] : typeof value === "string" ? [value] : value;

/** 選んでいる値を React が持つ。要素は知らせるだけで、属性を書き換えない */
export function useSelection(
  ref: RefObject<HTMLElement | null>,
  props: Selection,
  formId?: string,
): readonly string[] {
  const [own, setOwn] = useState(toValues(props.defaultValue));
  const current = props.value === undefined ? own : toValues(props.value);
  useFormReset(ref, () => setOwn(toValues(props.defaultValue)), formId);

  useElementEvent(ref, "itemselect", (event) => {
    event.preventDefault();
    const { values, added, removed } = event.detail;
    if (props.selection === "multiple") {
      // 絞り込みなどで一覧から外した項目も、選んだままにする
      const next = [...current.filter((value) => !removed.includes(value)), ...added];
      setOwn(next);
      props.onValueChange?.(next);
    } else if (props.selection === "single" && values[0] !== undefined) {
      setOwn(values);
      props.onValueChange?.(values[0]);
    }
  });

  return current;
}
