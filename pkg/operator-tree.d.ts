import type { ViewerNode } from "./viewer-plan.js";
/** Record ancestry once so revealing many search matches never rewalks the tree for each hit. */
export declare function operatorTree(root: ViewerNode): {
    nodes: ViewerNode[];
    pathsTo: (ids: Iterable<number>) => Set<number>;
};
export declare function heat(share: number, low?: string): string;
