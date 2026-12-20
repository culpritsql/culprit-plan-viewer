import type { ViewerPlan } from "./viewer-plan.js";
/**
 * What the plan's rules found, most important first: one line (the counts and the top finding) that opens into the
 * list with each fix. The assessment's caveats belong to the plan's header line, not here.
 */
export declare function PlanInsights({ plan, selectedNode, onSelectNode }: {
    plan: ViewerPlan;
    selectedNode?: number | null;
    onSelectNode: (id: number) => void;
}): import("react").JSX.Element | null;
