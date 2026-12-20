import type { PlanNode } from "./types.js";
/** Record ancestry once so revealing many search matches never rewalks the tree for each hit. */
export declare function operatorTree(root: PlanNode): {
    nodes: PlanNode[];
    pathsTo: (ids: Iterable<number>) => Set<number>;
};
export declare function heat(share: number, low?: string): string;
