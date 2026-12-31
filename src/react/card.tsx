import type { ComponentPropsWithRef } from "react";
import { classNames } from "./names.ts";

export type CardProps = ComponentPropsWithRef<"article">;

/** 1つの話題のまとまり。最初の子に画像を置くと、縁まで広がる */
export function Card({ className, ...props }: CardProps) {
  return <article {...props} className={classNames("smn-card", className)} />;
}

export interface CardLinkProps extends ComponentPropsWithRef<"a"> {
  href: string;
}

/** カードのどこを押しても移るリンク。題の中に1つだけ置く。読み上げる名前は、題だけになる */
export function CardLink({ className, children, ...props }: CardLinkProps) {
  return (
    <a {...props} className={classNames("smn-card-link", className)}>
      {children}
    </a>
  );
}
