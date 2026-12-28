import type { ViewerNode, ViewerPlan } from "./viewer-plan.js";
export declare const CARD_W = 196;
export declare const CARD_H = 74;
export declare const PAD = 26;
/** Preserve operator order while shortening consecutive, identical wrappers. */
export declare function compactOperators(operators: readonly string[]): string;
type DrawnNode = {
    node: ViewerNode;
    via: string[];
};
type Box = DrawnNode & {
    x: number;
    y: number;
};
type Fold = {
    id: string;
    parent: number;
    count: number;
    share: number | null;
    x: number;
    y: number;
};
export declare function drawn(n: ViewerNode, total: number, keep: ReadonlySet<number>): DrawnNode;
export declare function layout(root: ViewerNode, total: number, expanded: ReadonlySet<number>, keep: ReadonlySet<number>, weighed: boolean, subtreeShare: (n: ViewerNode) => number | null): {
    byId: Map<number, Box>;
    boxes: Box[];
    folds: Fold[];
    parentOf: Map<number, number>;
    rootVia: string[];
    width: number;
    height: number;
};
export declare const px: (x: number) => number;
export declare const py: (y: number) => number;
export declare function diagramEdges(plan: ViewerPlan, positions: ReturnType<typeof layout>, hot: ReadonlySet<number>): {
    from: Box | Fold;
    to: Box;
    rows: number | null;
    hot: boolean;
    key: string;
    via: string[];
}[];
export {};
