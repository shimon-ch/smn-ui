"use client";
import {
  type ComponentPropsWithRef,
  createContext,
  type HTMLAttributes,
  type ReactNode,
  useContext,
  useId,
  useMemo,
  useState,
} from "react";
import { MENU_TAG } from "../elements/menu.ts";
import { classNames } from "./names.ts";
import { TriggerContext } from "./trigger-context.ts";

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
      "smn-menu": import("react").DetailedHTMLProps<
        import("react").HTMLAttributes<HTMLElement>,
        HTMLElement
      >;
    }
  }
}

export interface MenuTriggerProps {
  /** `Button` か `IconButton` と、`Menu` を1つずつ入れる */
  children: ReactNode;
}

export function MenuTrigger({ children }: MenuTriggerProps) {
  const outer = useContext(TriggerContext);
  const popoverId = useId();
  const menuButtonId = `${popoverId}-button`;
  const value = useMemo(
    () => ({ ...outer, popoverId, menuButtonId }),
    [outer, popoverId, menuButtonId],
  );
  return <TriggerContext value={value}>{children}</TriggerContext>;
}

export interface MenuProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "id" | "popover" | "role" | "tabIndex" | "aria-label" | "aria-labelledby"
> {
  /** `MenuItem`、`MenuCheckboxItem`、`MenuRadioGroup`、`MenuGroup`、`MenuSeparator` */
  children: ReactNode;
}

export function Menu({ className, children, ...props }: MenuProps) {
  const { popoverId, menuButtonId, closes } = useContext(TriggerContext);
  const inside = useMemo(() => ({ closes }), [closes]);
  if (!popoverId || !menuButtonId) throw new Error("Menu は MenuTrigger の中に置く");
  return (
    <MENU_TAG
      {...props}
      aria-labelledby={menuButtonId}
      className={classNames("smn-popover smn-menu", className)}
      id={popoverId}
      popover="auto"
      role="menu"
      tabIndex={-1}
    >
      <TriggerContext value={inside}>{children}</TriggerContext>
    </MENU_TAG>
  );
}

type ItemProps = Omit<ComponentPropsWithRef<"button">, "role" | "type" | "tabIndex">;

/** 使えない項目にも移れるようにする。あることに気づけるように、`disabled` は使わない */
function Item({
  role,
  disabled,
  className,
  ...props
}: ItemProps & { role: "menuitem" | "menuitemcheckbox" | "menuitemradio" }) {
  return (
    <button
      {...props}
      aria-disabled={disabled || undefined}
      className={classNames("smn-menu-item", className)}
      role={role}
      tabIndex={-1}
      type="button"
    />
  );
}

export interface MenuItemProps extends ItemProps {
  /** 取り消せない操作 */
  variant?: "danger";
}

export function MenuItem({ variant, ...props }: MenuItemProps) {
  return <Item {...props} data-variant={variant} role="menuitem" />;
}

export interface MenuCheckboxItemProps extends ItemProps {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

export function MenuCheckboxItem({
  checked,
  defaultChecked = false,
  onCheckedChange,
  onClick,
  ...props
}: MenuCheckboxItemProps) {
  const [own, setOwn] = useState(defaultChecked);
  const current = checked ?? own;
  return (
    <Item
      {...props}
      aria-checked={current}
      onClick={(event) => {
        onClick?.(event);
        setOwn(!current);
        onCheckedChange?.(!current);
      }}
      role="menuitemcheckbox"
    />
  );
}

export interface MenuGroupProps extends Omit<ComponentPropsWithRef<"div">, "role"> {
  label: ReactNode;
}

export function MenuGroup({ label, children, ...props }: MenuGroupProps) {
  const labelId = useId();
  return (
    <div {...props} aria-labelledby={labelId} role="group">
      {/* menu の中に置けるのは項目と組だけなので、名前としてだけ読ませる */}
      <div aria-hidden="true" className="smn-menu-label" id={labelId}>
        {label}
      </div>
      {children}
    </div>
  );
}

const MenuRadioContext = createContext<{
  readonly value: string | undefined;
  readonly select: (value: string) => void;
} | null>(null);

export interface MenuRadioGroupProps extends Omit<MenuGroupProps, "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

export function MenuRadioGroup({
  value,
  defaultValue,
  onValueChange,
  ...props
}: MenuRadioGroupProps) {
  const [own, setOwn] = useState(defaultValue);
  const context = useMemo(
    () => ({
      value: value ?? own,
      select: (next: string) => {
        setOwn(next);
        onValueChange?.(next);
      },
    }),
    [value, own, onValueChange],
  );
  return (
    <MenuRadioContext value={context}>
      <MenuGroup {...props} />
    </MenuRadioContext>
  );
}

export interface MenuRadioItemProps extends ItemProps {
  value: string;
}

export function MenuRadioItem({ value, onClick, ...props }: MenuRadioItemProps) {
  const group = useContext(MenuRadioContext);
  if (!group) throw new Error("MenuRadioItem は MenuRadioGroup の中に置く");
  return (
    <Item
      {...props}
      aria-checked={group.value === value}
      onClick={(event) => {
        onClick?.(event);
        group.select(value);
      }}
      role="menuitemradio"
    />
  );
}

export function MenuSeparator() {
  return <div className="smn-menu-separator" role="separator" />;
}
