"use client";
import { type RefObject, useEffect } from "react";

/** フォームを最初に戻すと、`change` は起きない。見せている値を、欄に合わせ直す */
export function useFormReset(
  ref: RefObject<HTMLElement | null>,
  onReset: (input: HTMLInputElement) => void,
): void {
  useEffect(() => {
    const input = ref.current?.querySelector("input");
    const form = input?.form;
    if (!input || !form) return;
    // reset は、値が戻る前に届く
    const listener = () => setTimeout(() => onReset(input));
    form.addEventListener("reset", listener);
    return () => form.removeEventListener("reset", listener);
  });
}
