import type { CSSProperties } from "react";

/** 名前のない部品を、型で作れないようにする */
export type Named =
  | { "aria-label": string; "aria-labelledby"?: never }
  | { "aria-labelledby": string; "aria-label"?: never };

export const classNames = (...names: (string | undefined)[]): string =>
  names.filter((name) => name).join(" ");

/** 部品の CSS に値を渡す。React の型は、独自の変数を知らない */
export const vars = (values: Record<`--_${string}`, string>): CSSProperties => ({ ...values });

export const ids = (...values: (string | false | undefined)[]): string | undefined =>
  values.filter((value) => value).join(" ") || undefined;
