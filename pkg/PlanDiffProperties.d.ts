import type { Plan, PlanNode } from "./types.js";
export declare function PropsCompare({ a, b, planA, planB, names, }: {
    a: PlanNode | null;
    b: PlanNode | null;
    planA: Plan;
    planB: Plan;
    names: [string, string];
}): import("react").JSX.Element;
