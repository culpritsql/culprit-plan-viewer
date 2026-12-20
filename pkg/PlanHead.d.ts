import { type ReactNode } from "react";
import type { ViewerPlan } from "./viewer-plan.js";
/**
 * The one line above a plan: what kind of plan it is (with its caveat behind an ⓘ), how many operators and what it
 * costs, then the host's controls on the right. Without a plan (still loading, or none) it keeps the label and controls.
 */
export declare function PlanHead({ plan, kindLabel, note, actions, }: {
    plan?: ViewerPlan | null;
    kindLabel?: string;
    note?: string | null;
    actions?: ReactNode;
}): import("react").JSX.Element;
