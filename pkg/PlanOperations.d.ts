import { type PlanQueryIdentity } from "./plan.js";
import type { ViewerPlan } from "./viewer-plan.js";
export declare function PlanOperations({ plan, query: statement, focus, selectedId, onSelect, }: {
    plan: ViewerPlan;
    query?: PlanQueryIdentity | null;
    focus?: number | null;
    selectedId: number | null;
    onSelect: (id: number) => void;
}): import("react").JSX.Element;
