import { type ReactNode } from "react";
import { type PlanQueryIdentity } from "./plan.js";
import type { ViewerPlan } from "./viewer-plan.js";
export type PlanLook = "diagram" | "tree" | "operations" | "objects" | "raw";
export declare function rememberedLook(): PlanLook;
export declare function rememberLook(look: PlanLook): void;
/** Diagram · Tree · Operations · Tables · Raw. */
export declare function LookToggle({ look, onChange, hasRaw, }: {
    look: PlanLook;
    onChange: (look: PlanLook) => void;
    hasRaw?: boolean;
}): import("react").JSX.Element;
/**
 * A plan with everything Culprit knows about it: one header line (kind, operators, cost; the host's controls on the
 * right), the insights as a strip that opens into their fixes, then the plan in the chosen view. Picking an insight
 * selects its operator in whichever view is showing, and back.
 */
export declare function PlanSurface({ plan, query, focus, look, onLookChange, badge, actions, kindLabel, }: {
    plan: ViewerPlan;
    query?: PlanQueryIdentity | null;
    focus?: number | null;
    look: PlanLook;
    onLookChange?: (look: PlanLook) => void;
    badge?: string;
    /** Controls at the end of the header line (the view switch, a menu). */
    actions?: ReactNode;
    /** The header's name for this plan, where the host knows better than its kind ("Last run"). */
    kindLabel?: string;
}): import("react").JSX.Element;
