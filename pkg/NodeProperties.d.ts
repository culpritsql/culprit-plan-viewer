import type { ViewerNode } from "./viewer-plan.js";
/** The search follows the selection even through an operator with no raw properties. */
export declare function NodeProperties({ node }: {
    node: Pick<ViewerNode, "props">;
}): import("react").JSX.Element | null;
