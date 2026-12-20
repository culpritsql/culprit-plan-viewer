import type { ViewerNode, ViewerPlan } from "./viewer-plan.js";
export declare function PropsCompare({ a, b, planA, planB, names, }: {
    a: ViewerNode | null;
    b: ViewerNode | null;
    planA: ViewerPlan;
    planB: ViewerPlan;
    names: [string, string];
}): import("react").JSX.Element;
