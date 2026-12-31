"use client";
import { type HTMLAttributes, useEffect } from "react";
import { TAG_GROUP_TAG, type TagGroupElement, type TagRemoveEvent } from "../elements/tag-group.ts";
import { classNames, type Named } from "./names.ts";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-tag-group": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<TagGroupElement>,
        TagGroupElement
      > & { defer?: boolean; "empty-focus"?: string | undefined };
    }
  }
}

export interface TagItem {
  readonly value: string;
  readonly label: string;
}

export type TagGroupProps = Omit<
  HTMLAttributes<HTMLElement>,
  "role" | "children" | "aria-label" | "aria-labelledby"
> &
  Named & {
    items: readonly TagItem[];
    onRemove: (value: string) => void;
    /** 外すボタンの名前。`{label}` が札の名前になる */
    removeText?: string;
    disabled?: boolean | undefined;
    /** すべて外した後にフォーカスする要素の `id` */
    emptyFocus?: string;
  };

/** 選んだ条件や宛先を並べ、1つずつ外せるようにする */
export function TagGroup({
  items,
  onRemove,
  removeText = "{label}を外す",
  disabled,
  emptyFocus,
  className,
  ...props
}: TagGroupProps) {
  const ref = useStart<TagGroupElement>();

  useEffect(() => {
    const element = ref.current;
    const listener = (event: TagRemoveEvent) => onRemove(event.detail.value);
    element?.addEventListener("tagremove", listener);
    return () => element?.removeEventListener("tagremove", listener);
  }, [ref, onRemove]);

  return (
    <TAG_GROUP_TAG
      {...props}
      className={classNames("smn-tag-group", className)}
      defer
      empty-focus={emptyFocus}
      ref={ref}
      role="group"
    >
      {/* Safari は、印を消した一覧を、一覧として読み上げない */}
      {/* oxlint-disable-next-line jsx-a11y/no-redundant-roles */}
      <ul role="list">
        {items.map(({ value, label }) => (
          <li className="smn-tag" key={value}>
            <span>{label}</span>
            <button
              aria-label={removeText.replace("{label}", label)}
              className="smn-tag-remove"
              data-remove=""
              disabled={disabled}
              type="button"
              value={value}
            />
          </li>
        ))}
      </ul>
    </TAG_GROUP_TAG>
  );
}
