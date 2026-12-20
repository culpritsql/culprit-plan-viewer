import type { PlanNode } from "./types.js";
/** The search follows the selection even through an operator with no raw properties. */
export declare function NodeProperties({ node }: {
    node: Pick<PlanNode, "props">;
}): import("react").JSX.Element | null;
