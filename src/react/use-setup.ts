"use client";
import { type RefObject, useEffect, useRef } from "react";

/** 要素と `AbortSignal` を受け取る関数を、要素がある間だけ働かせる */
export function useSetup<T extends Element>(
  setup: (element: T, signal: AbortSignal) => void,
): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const stop = new AbortController();
    if (ref.current) setup(ref.current, stop.signal);
    return () => stop.abort();
  }, [setup]);
  return ref;
}
