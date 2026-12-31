"use client";
import { type RefObject, useEffect, useRef } from "react";

/** hydration の後に動き始める。先に属性を書き換えると、サーバーの HTML と食い違う */
export function useStart<T extends { start(): void; stop(): void }>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const element = ref.current;
    element?.start();
    return () => element?.stop();
  }, []);
  return ref;
}
