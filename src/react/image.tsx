import type { ComponentPropsWithRef } from "react";
import { classNames } from "./names.ts";

export interface ImageProps extends ComponentPropsWithRef<"img"> {
  src: string;
  /** 画像がなくても通じる文。飾りなら `""` */
  alt: string;
  /** 元の画像の幅と高さ。読み込む前に場所を空けておき、下のものを動かさない */
  width: number;
  height: number;
}

/** 幅に合わせて縮む画像 */
export function Image({ alt, className, ...props }: ImageProps) {
  return (
    <img alt={alt} decoding="async" {...props} className={classNames("smn-image", className)} />
  );
}
