import { Button as _Button, Link as _Link } from 'react-aria-components';
import type { ButtonProps as _ButtonProps } from 'react-aria-components';
import { clsx } from 'clsx';

type ButtonProps = {
  className?: string;
  variant?: "regular" | "primary" | "caution";
  size?: "large" | "medium" | "small";
  iconPosition?: "left" | "right";
  isDisabled?: boolean;
  children?: React.ReactNode;
  href?: string;
  target?: string;
  onPressChange?: () => void;
} & _ButtonProps;

const borderClasses = {
  regular: "border-gray-600",
  primary: "border-blue-500",
  caution: "border-red-500",
};

const textColorClasses = {
  regular: "color-blue-500",
  primary: "color-base",
  caution: "color-base",
};

const bgClasses = {
  regular: "bg-base",
  primary: "bg-blue-500",
  caution: "bg-red-500",
};

const Button = ({
  variant = "regular",
  size = "large",
  href,
  target,
  isDisabled = false,
  ...props
}: ButtonProps) => {
  const borderColorClass = borderClasses[variant] || borderClasses.regular;
  const textColorClass = textColorClasses[variant] || textColorClasses.regular;
  const bgClass = bgClasses[variant] || bgClasses.regular;

  const linkClasses = clsx(
    'inline-flex no-underline',
  );

  const commonClasses = clsx(
    'border border-solid cursor-pointer rounded-full px-[16px] py-[10px] text-[16px] font-semibold',
    borderColorClass,
    textColorClass,
    bgClass,
  );

  const Link = (
    <_Link className={clsx(commonClasses, linkClasses)} href={href} target={target}>
      {props.children}
    </_Link> 
  );

  const Button = (
    <_Button
      className={clsx(commonClasses)}
    >
      {props.children}
    </_Button>
  );

  return href ? Link : Button;
};

export { Button };

