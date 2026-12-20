import type { operatorTree } from "./operator-tree.js";
type Tree = ReturnType<typeof operatorTree>;
export declare function usePlanSearch({ nodes }: Tree): {
    searchText: string;
    setSearchText: import("react").Dispatch<import("react").SetStateAction<string>>;
    trimmedSearch: string;
    matchedIds: number[];
    matchedSet: Set<number>;
};
/** Keep an operator expanded after clearing the search so users can continue inspecting its branch. */
export declare function useExpandedPaths(tree: Tree, matches: number[], initial: () => Set<number>): readonly [Set<number>, import("react").Dispatch<import("react").SetStateAction<Set<number>>>];
export declare function PlanSearch({ search, selected, onSelect, onClose }: {
    search: ReturnType<typeof usePlanSearch>;
    selected: number | null;
    onSelect: (id: number) => void;
    onClose?: () => void;
}): import("react").JSX.Element;
export {};
