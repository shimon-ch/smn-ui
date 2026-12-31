"use client";
import type { ComponentPropsWithRef, HTMLAttributes, ReactNode } from "react";
import { CAROUSEL_TAG, type CarouselElement } from "../elements/carousel.ts";
import { IconButton } from "./button.tsx";
import { classNames, type Named } from "./names.ts";
import { useStart } from "./use-start.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-carousel": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<CarouselElement>,
        CarouselElement
      > & { defer?: boolean; "position-text"?: string };
    }
  }
}

export type CarouselProps = Omit<
  HTMLAttributes<HTMLElement>,
  "role" | "aria-label" | "aria-labelledby"
> &
  Named & {
    /** `CarouselSlide` */
    children: ReactNode;
    previousText?: string;
    nextText?: string;
    /** 今の位置の文。`{index}` と `{count}` が数になる */
    positionText?: string;
    /** 送れる枠の名前 */
    trackText?: string;
    /** 部品の種類として読む名前。変えるときは、`CarouselSlide` の `aria-roledescription` も揃える */
    "aria-roledescription"?: string;
  };

const Arrow = ({ d }: { d: string }) => (
  <svg
    aria-hidden="true"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth="2"
    viewBox="0 0 24 24"
  >
    <path d={d} />
  </svg>
);

/** 横に送って1つずつ見せる。自動では動かない */
export function Carousel({
  className,
  children,
  previousText = "前へ",
  nextText = "次へ",
  positionText = "{count}件中{index}件目",
  trackText = "横に送れる一覧",
  ...props
}: CarouselProps) {
  const ref = useStart<CarouselElement>();
  return (
    <CAROUSEL_TAG
      aria-roledescription="カルーセル"
      {...props}
      className={classNames("smn-carousel", className)}
      defer
      position-text={positionText}
      ref={ref}
      role="group"
    >
      <div className="smn-carousel-controls">
        <span className="smn-carousel-position" data-position="" />
        <IconButton data-go="-1" label={previousText}>
          <Arrow d="M15 6l-6 6 6 6" />
        </IconButton>
        <IconButton data-go="1" label={nextText}>
          <Arrow d="M9 6l6 6-6 6" />
        </IconButton>
      </div>
      {/* キーボードだけでも送れるように、枠そのものに止まれるようにする */}
      <div
        aria-label={trackText}
        className="smn-carousel-track"
        data-track=""
        role="group"
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
      >
        {children}
      </div>
    </CAROUSEL_TAG>
  );
}

export interface CarouselSlideProps extends Omit<
  ComponentPropsWithRef<"div">,
  "role" | "aria-label"
> {
  /** 中身が分かる名前 */
  label: string;
}

export function CarouselSlide({ label, className, ...props }: CarouselSlideProps) {
  return (
    <div
      aria-roledescription="スライド"
      {...props}
      aria-label={label}
      className={classNames("smn-carousel-slide", className)}
      role="group"
    />
  );
}
