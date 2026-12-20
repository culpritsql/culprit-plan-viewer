import type { Engine } from "./types.js";
import type { ViewerNode } from "./viewer-plan.js";
type MeasuredNode = Pick<ViewerNode, "facts" | "runtime">;
export declare function NodeIoDetails({ node, engine }: {
    node: MeasuredNode;
    engine?: Engine;
}): import("react").JSX.Element | null;
export declare function NodeParallelism({ node }: {
    node: MeasuredNode;
}): import("react").JSX.Element | null;
export {};
