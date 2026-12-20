import { allNodes } from "./plan.js";
/** Record ancestry once so revealing many search matches never rewalks the tree for each hit. */
export function operatorTree(root) {
    const nodes = allNodes(root);
    const parent = new Map();
    for (const node of nodes) {
        for (const child of node.children)
            parent.set(child.id, node.id);
    }
    function pathsTo(ids) {
        const path = new Set();
        for (const target of ids) {
            let id = target;
            if (id !== root.id && !parent.has(id))
                continue;
            while (id !== undefined && !path.has(id)) {
                path.add(id);
                id = parent.get(id);
            }
        }
        return path;
    }
    return { nodes, pathsTo };
}
export function heat(share, low = "transparent") {
    if (share >= 0.3)
        return "var(--heat-4)";
    if (share >= 0.15)
        return "var(--heat-3)";
    if (share >= 0.05)
        return "var(--heat-2)";
    if (share >= 0.01)
        return "var(--heat-1)";
    return low;
}
