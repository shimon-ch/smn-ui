"use client";
import { type ReactNode, useEffect, useRef } from "react";
import { dropFiles } from "../aria/drop-files.ts";
import { FileField, type FileFieldProps } from "./file-field.tsx";
import { classNames } from "./names.ts";

export interface DropZoneProps extends FileFieldProps {
  /** 指で操作する端末では出さない */
  dropText?: ReactNode;
  /** 種類か数が合わないファイルを受け取らなかったとき。何が合わないかを `error` で伝える */
  onReject?: (files: readonly File[]) => void;
}

/** ファイルを落とせる場所。ボタンから選ぶ `FileField` を必ず中に持つ */
export function DropZone({
  dropText = "ここにファイルを置くこともできます",
  onReject,
  className,
  ...props
}: DropZoneProps) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const input = ref.current?.querySelector<HTMLInputElement>("input[type=file]");
    if (!ref.current || !input) return;
    const stop = new AbortController();
    dropFiles(ref.current, { input, ...(onReject && { onReject }) }, stop.signal);
    return () => stop.abort();
  }, [onReject]);
  return (
    <div className={classNames("smn-drop-zone", className)} ref={ref}>
      <FileField {...props} />
      <div className="smn-drop-text">{dropText}</div>
    </div>
  );
}
