import type { Plan, PlanDiff } from "./types.js";
export declare function PlanDiffVerdict({ diff, a, b, names }: {
    diff: PlanDiff;
    a: Plan;
    b: Plan;
    names: [string, string];
}): import("react").JSX.Element;
