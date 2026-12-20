import { type PlanQueryIdentity } from "./plan.js";
import type { ViewerPlan } from "./viewer-plan.js";
export declare function PlanObjects({ plan, query, selectedId, onSelect, }: {
    plan: ViewerPlan;
    query?: PlanQueryIdentity | null;
    selectedId: number | null;
    onSelect: (id: number) => void;
}): import("react").JSX.Element;
