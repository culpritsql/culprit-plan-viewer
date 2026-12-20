import type { Engine, PlanNode } from "./types.js";
type MeasuredNode = Pick<PlanNode, "facts" | "runtime">;
export declare function NodeIoDetails({ node, engine }: {
    node: MeasuredNode;
    engine?: Engine;
}): import("react").JSX.Element | null;
export declare function NodeParallelism({ node }: {
    node: MeasuredNode;
}): import("react").JSX.Element | null;
export {};
