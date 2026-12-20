import { type diagramEdges, type layout } from "./diagram-layout.js";
import type { ViewerNode } from "./viewer-plan.js";
import type { useDiagramViewport } from "./use-diagram-viewport.js";
type Positions = ReturnType<typeof layout>;
type Viewport = ReturnType<typeof useDiagramViewport>;
export declare function DiagramEdges({ positions, edges, maxRows }: {
    positions: Positions;
    edges: ReturnType<typeof diagramEdges>;
    maxRows: number;
}): import("react").JSX.Element;
export declare function DiagramMinimap({ positions, scroller, viewport, zoom, selected, matched, ratio }: {
    positions: Positions;
    scroller: Viewport["scroller"];
    viewport: Viewport["viewport"];
    zoom: number;
    selected: number;
    matched: ReadonlySet<number>;
    ratio: (node: ViewerNode) => number | null;
}): import("react").JSX.Element;
export {};
