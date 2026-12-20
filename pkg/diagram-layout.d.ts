import type { Plan, PlanNode } from "./types.js";
export declare const CARD_W = 196;
export declare const CARD_H = 74;
export declare const PAD = 26;
type DrawnNode = {
    node: PlanNode;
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
export declare function drawn(n: PlanNode, total: number, keep: ReadonlySet<number>): DrawnNode;
export declare function layout(root: PlanNode, total: number, expanded: ReadonlySet<number>, keep: ReadonlySet<number>, weighed: boolean, subtreeShare: (n: PlanNode) => number | null): {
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
export declare function diagramEdges(plan: Plan, positions: ReturnType<typeof layout>, hot: ReadonlySet<number>): {
    from: Box | Fold;
    to: Box;
    rows: number | null;
    hot: boolean;
    key: string;
    via: string[];
}[];
export {};
