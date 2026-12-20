import type { PlanDiff } from "./types.js";
import type { ViewerPlan } from "./viewer-plan.js";
export declare function PlanDiffVerdict({ diff, a, b, names }: {
    diff: PlanDiff;
    a: ViewerPlan;
    b: ViewerPlan;
    names: [string, string];
}): import("react").JSX.Element;
