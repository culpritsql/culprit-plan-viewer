import type { PlanViewerTheme } from "./PlanViewer.js";
import type { ViewerInsight, ViewerNode, ViewerPlan } from "./viewer-plan.js";
/** One operator, explained: what it does, its rows, cost, buffers/I/O, parallelism, warnings, then raw properties on demand. */
export declare function NodeDetails({ plan, node, share, subtreeShare, noShare, insights, estimates, actual, theme, className, }: {
    plan?: ViewerPlan;
    node: ViewerNode;
    share: number | null;
    subtreeShare?: number | null;
    noShare?: string | null;
    insights?: ViewerInsight[];
    estimates?: boolean;
    actual?: boolean;
    theme?: PlanViewerTheme;
    className?: string;
}): import("react").JSX.Element;
