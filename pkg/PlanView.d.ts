import { planKindLabel, predicateLabel, shortPredicate, type PlanQueryIdentity } from "./host.js";
import type { PlanViewerTheme } from "./PlanViewer.js";
import type { Plan, PlanInsight, PlanNode } from "./types.js";
export { planKindLabel, predicateLabel, shortPredicate };
type Props = {
    plan: Plan;
    query?: PlanQueryIdentity | null;
    focus?: number | null;
    compact?: boolean;
    selectedId?: number | null;
    onSelect?: (id: number) => void;
    /** `full`: kind, operator count, cost, warnings and search; `search`: search alone, where the host's header line
     * already says the rest; `none`: no header. */
    header?: "full" | "search" | "none";
    /** The published spelling of `header`: `false` is `header="none"`. */
    showHeader?: boolean;
    showActualSummary?: boolean;
    showProps?: boolean;
    showInsights?: boolean;
    theme?: PlanViewerTheme;
    className?: string;
};
export declare function PlanView({ plan, query, focus, compact, selectedId, onSelect, header: headerProp, showHeader, showActualSummary, showProps, showInsights, theme, className, }: Props): import("react").JSX.Element;
/** Alias of PlanView for ergonomic granular imports alongside PlanCanvas. */
export declare const PlanTree: typeof PlanView;
/** Pass the owning plan to include the operator’s native facts and portable view. */
export declare function NodeProps({ plan, node, share, insights }: {
    plan?: Plan;
    node: PlanNode;
    share: number | null;
    insights?: PlanInsight[];
}): import("react").JSX.Element;
