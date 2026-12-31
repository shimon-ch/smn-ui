import axe from "axe-core";
import { type ReactNode, act } from "react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server.browser";
import "../styles/index.css";

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean;
}

let root: Root | null = null;
let host: HTMLElement | null = null;

/** サーバーで描画した HTML を置き、hydration する。食い違いは投げる */
export async function mount(
  ui: ReactNode,
  /** React が動き始める前の操作 */
  early?: (container: HTMLElement) => void | Promise<void>,
): Promise<HTMLElement> {
  await unmount();
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.createElement("main");
  container.innerHTML = renderToString(ui);
  document.body.append(container);
  await early?.(container);
  const errors: unknown[] = [];
  const log = console.error;
  console.error = (...values: unknown[]) => errors.push(values);
  await act(async () => {
    root = hydrateRoot(container, ui, { onRecoverableError: (error) => errors.push(error) });
  });
  console.error = log;
  if (errors.length > 0) throw new Error(`hydration: ${errors.map(String).join("\n")}`);
  host = container;
  return container;
}

export async function unmount(): Promise<void> {
  await act(async () => root?.unmount());
  host?.remove();
  root = null;
  host = null;
}

export async function violations(target: HTMLElement): Promise<string[]> {
  // 色が変わる途中を測ると、実際には出ない組み合わせを数える
  const still = document.createElement("style");
  still.textContent = "*, ::before, ::after { transition: none !important; }";
  document.head.append(still);
  const result = await axe.run(target);
  still.remove();
  return result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(" ")}`);
}

export function get<T extends Element>(type: new () => T, selector: string): T {
  const found = document.querySelector(selector);
  if (!(found instanceof type)) throw new Error(`${selector} がない`);
  return found;
}

export const isOpen = (element: Element): boolean => element.matches(":popover-open");
