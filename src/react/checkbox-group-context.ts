"use client";
import { createContext } from "react";

export interface CheckboxGroupValue {
  readonly name: string | undefined;
  /** 使う側が値を持つときだけある */
  readonly values: readonly string[] | undefined;
  readonly defaultValues: readonly string[];
  readonly disabled: boolean;
  readonly invalid: boolean;
  readonly onToggle: (value: string, checked: boolean) => void;
}

export const CheckboxGroupContext = createContext<CheckboxGroupValue | null>(null);
