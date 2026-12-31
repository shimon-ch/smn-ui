"use client";
import { type RefObject, useEffect } from "react";

/** フォームを最初に戻すと、`change` は起きない。React が持つ値を、初めの値に合わせ直す */
export function useFormReset(
  ref: RefObject<HTMLElement | null>,
  onReset: () => void,
  /** 離れたフォームに結び付けたときの `id` */
  formId?: string,
): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const listener = (event: Event) => {
      const form =
        formId === undefined
          ? (element.querySelector("input")?.form ?? element.closest("form"))
          : element.ownerDocument.getElementById(formId);
      // 使う側が止めたときは、欄の値も戻らない
      if (event.target !== form || event.defaultPrevented) return;
      // reset は、値が戻る前に届く
      setTimeout(onReset);
    };
    element.ownerDocument.addEventListener("reset", listener);
    return () => element.ownerDocument.removeEventListener("reset", listener);
  });
}
