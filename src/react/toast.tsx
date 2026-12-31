"use client";
import { type ReactNode, useEffect, useSyncExternalStore } from "react";
import { TOAST_REGION_TAG, type ToastRegionElement } from "../elements/toast-region.ts";
import { Button, IconButton } from "./button.tsx";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-toast-region": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<ToastRegionElement>,
        ToastRegionElement
      > & { defer?: boolean; "action-text"?: string };
    }
  }
}

export interface ToastOptions {
  message: ReactNode;
  /** 添える操作を1つ。同じことを、ほかの場所からもできるようにしておく */
  action?: { readonly label: string; readonly onClick: () => void };
  /**
   * 自動で閉じるまでのミリ秒。書かなければ、閉じるまで残る。5000 より短くはできない。
   * 見逃しても困らない知らせにだけ使う
   */
  duration?: number;
}

interface Toast extends ToastOptions {
  readonly key: number;
}

export interface ToastQueue {
  /** 知らせを出す。戻り値を呼ぶと閉じる */
  readonly add: (toast: ToastOptions) => () => void;
  readonly remove: (key: number) => void;
  readonly subscribe: (listener: () => void) => () => void;
  readonly get: () => readonly Toast[];
}

/** 知らせの置き場。部品の外で1つ作り、`ToastRegion` に渡す */
export function createToastQueue(): ToastQueue {
  let toasts: readonly Toast[] = [];
  let next = 0;
  const listeners = new Set<() => void>();
  const set = (value: readonly Toast[]) => {
    toasts = value;
    for (const listener of listeners) listener();
  };
  const remove = (key: number) => {
    if (toasts.some((toast) => toast.key === key)) set(toasts.filter((t) => t.key !== key));
  };
  return {
    remove,
    add: (toast) => {
      const key = next++;
      set([...toasts, { ...toast, key }]);
      return () => remove(key);
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    get: () => toasts,
  };
}

const NONE: readonly Toast[] = [];
const MIN_DURATION = 5000;

export interface ToastRegionProps {
  queue: ToastQueue;
  /** 知らせの場所の名前 */
  "aria-label"?: string;
  closeText?: string;
  /** 操作がある知らせで、文に続けて読み上げる */
  actionText?: string;
}

/** 知らせを出す場所。アプリに1つだけ、`body` の最後に近い所に置く */
export function ToastRegion({
  queue,
  "aria-label": label = "お知らせ",
  closeText = "閉じる",
  actionText = "操作のボタンがあります",
}: ToastRegionProps) {
  const ref = useStart<ToastRegionElement>();
  const toasts = useSyncExternalStore(queue.subscribe, queue.get, () => NONE);

  useEffect(() => {
    const element = ref.current;
    const listener = (event: Event) => {
      const key = event.target instanceof HTMLElement ? event.target.dataset["toast"] : undefined;
      queue.remove(Number(key));
    };
    element?.addEventListener("toastclose", listener);
    return () => element?.removeEventListener("toastclose", listener);
  }, [ref, queue]);

  return (
    <TOAST_REGION_TAG action-text={actionText} defer ref={ref}>
      <span className="smn-visually-hidden" role="status" />
      <div aria-label={label} className="smn-toasts" popover="manual" role="region">
        {toasts.map(({ key, message, action, duration }) => (
          <div
            className="smn-toast"
            data-duration={duration === undefined ? undefined : Math.max(duration, MIN_DURATION)}
            data-toast={key}
            key={key}
          >
            <div className="smn-toast-message" data-message="">
              {message}
            </div>
            <div className="smn-toast-actions">
              {action && (
                <Button
                  onClick={() => {
                    action.onClick();
                    queue.remove(key);
                  }}
                  variant="text"
                >
                  {action.label}
                </Button>
              )}
              <IconButton data-close="" label={closeText} variant="quiet">
                <svg
                  aria-hidden="true"
                  fill="none"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </IconButton>
            </div>
          </div>
        ))}
      </div>
    </TOAST_REGION_TAG>
  );
}
