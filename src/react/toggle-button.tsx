"use client";
import { useState } from "react";
import { Button, type ButtonProps } from "./button.tsx";

export interface ToggleButtonProps extends Omit<ButtonProps, "variant" | "aria-pressed"> {
  pressed?: boolean;
  defaultPressed?: boolean;
  /** 文は押しても変えない。状態は別に読まれるので、変えると二重になる */
  onPressedChange?: (pressed: boolean) => void;
}

export function ToggleButton({
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  ...props
}: ToggleButtonProps) {
  const [own, setOwn] = useState(defaultPressed);
  const current = pressed ?? own;
  return (
    <Button
      {...props}
      aria-pressed={current}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;
        setOwn(!current);
        onPressedChange?.(!current);
      }}
    />
  );
}
