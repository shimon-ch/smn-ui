"use client";
import { type ComponentPropsWithRef, useEffect, useRef, useState } from "react";
import { classNames } from "./names.ts";

export interface AvatarProps extends Omit<ComponentPropsWithRef<"span">, "children" | "role"> {
  /** 誰か。画像がないか、読み込めないときは、最初の1文字を出す */
  name: string;
  src?: string | undefined;
  /** 隣に名前が書いてあるとき。同じ名前を2回読ませない */
  decorative?: boolean;
  size?: "small" | "medium" | "large";
}

const segmenter = () => new Intl.Segmenter("ja", { granularity: "grapheme" });

/** 絵文字や結合文字を、途中で切らない */
const initial = (name: string): string =>
  segmenter().segment(name.trim())[Symbol.iterator]().next().value?.segment ?? "";

export function Avatar({
  name,
  src,
  decorative = false,
  size = "medium",
  className,
  ...props
}: AvatarProps) {
  const [broken, setBroken] = useState<string | null>(null);
  const image = useRef<HTMLImageElement>(null);

  useEffect(() => {
    // React が動く前に失敗した画像は、onError が届かない
    if (image.current?.complete && image.current.naturalWidth === 0) setBroken(src ?? null);
  }, [src]);

  return (
    <span
      {...props}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": name })}
      className={classNames("smn-avatar", className)}
      data-size={size}
    >
      {src && broken !== src ? (
        <img alt="" onError={() => setBroken(src)} ref={image} src={src} />
      ) : (
        initial(name)
      )}
    </span>
  );
}
