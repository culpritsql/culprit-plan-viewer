import { type PlanQueryIdentity } from "./plan.js";
import type { Plan } from "./types.js";
export declare function PlanOperations({ plan, query: statement, focus, selectedId, onSelect, }: {
    plan: Plan;
    query?: PlanQueryIdentity | null;
    focus?: number | null;
    selectedId: number | null;
    onSelect: (id: number) => void;
}): import("react").JSX.Element;
