/** 名前のない部品を、型で作れないようにする */
export type Named =
  | { "aria-label": string; "aria-labelledby"?: never }
  | { "aria-labelledby": string; "aria-label"?: never };

export const classNames = (...names: (string | undefined)[]): string =>
  names.filter((name) => name).join(" ");

export const ids = (...values: (string | false | undefined)[]): string | undefined =>
  values.filter((value) => value).join(" ") || undefined;
