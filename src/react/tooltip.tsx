"use client";
import { type ReactNode, useContext, useId, useMemo } from "react";
import { TOOLTIP_TAG } from "../elements/tooltip.ts";
import { TriggerContext } from "./trigger-context.ts";

export interface TooltipTriggerProps {
  /** `Button` と `Tooltip` を1つずつ入れる */
  children: ReactNode;
}

export function TooltipTrigger({ children }: TooltipTriggerProps) {
  const outer = useContext(TriggerContext);
  const tooltipId = useId();
  const value = useMemo(() => ({ ...outer, tooltipId }), [outer, tooltipId]);
  return <TriggerContext value={value}>{children}</TriggerContext>;
}

export interface TooltipProps {
  /** 読めなくても困らない、短い補足。指では気づきにくいので、要る情報は画面に書く */
  children: string;
}

export function Tooltip({ children }: TooltipProps) {
  const { tooltipId } = useContext(TriggerContext);
  if (!tooltipId) throw new Error("Tooltip は TooltipTrigger の中に置く");
  return (
    <TOOLTIP_TAG className="smn-tooltip" id={tooltipId} popover="hint" role="tooltip">
      {children}
    </TOOLTIP_TAG>
  );
}
