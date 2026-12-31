"use client";
import { type RefObject, useEffect, useState } from "react";
import type { ItemSelectEvent } from "../elements/item-list.ts";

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
): readonly string[] {
  const [own, setOwn] = useState(toValues(props.defaultValue));

  useEffect(() => {
    const element = ref.current;
    const listener = (event: ItemSelectEvent) => {
      event.preventDefault();
      const { values } = event.detail;
      setOwn(values);
      if (props.selection === "multiple") props.onValueChange?.(values);
      else if (props.selection === "single" && values[0] !== undefined) {
        props.onValueChange?.(values[0]);
      }
    };
    element?.addEventListener("itemselect", listener);
    return () => element?.removeEventListener("itemselect", listener);
  });

  return props.value === undefined ? own : toValues(props.value);
}
