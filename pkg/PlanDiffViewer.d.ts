import { type ReactNode } from "react";
import { type PlanQueryIdentity } from "./plan.js";
import { type DiffShortcuts, type DiffTab } from "./PlanDiffDetails.js";
import { type PlanDiffLook } from "./PlanDiffSides.js";
import type { PlanViewerTheme } from "./PlanViewer.js";
import type { PlanDiff } from "./types.js";
import type { ViewerPlan } from "./viewer-plan.js";
export { PropsCompare } from "./PlanDiffProperties.js";
export type { PlanDiffLook } from "./PlanDiffSides.js";
export type PlanDiffNavigation = {
    tab: DiffTab;
    selectTab: (tab: DiffTab) => void;
    step: (direction: -1 | 1) => void;
};
export type PlanDiffViewerProps = {
    a: ViewerPlan;
    b: ViewerPlan;
    /** A host may show both plans while comparison is in progress or unavailable. */
    diff: PlanDiff | null;
    comparisonStatus?: ReactNode;
    nameA?: string;
    nameB?: string;
    queryA?: PlanQueryIdentity | null;
    queryB?: PlanQueryIdentity | null;
    defaultLook?: PlanDiffLook;
    defaultSync?: boolean;
    onLookChange?: (look: PlanDiffLook) => void;
    onSyncChange?: (sync: boolean) => void;
    toolbarStart?: ReactNode | ((navigation: PlanDiffNavigation) => ReactNode);
    toolbarActions?: ReactNode;
    /** Hints for keyboard shortcuts registered by the embedding application. */
    shortcuts?: DiffShortcuts;
    theme?: PlanViewerTheme;
    className?: string;
};
/** Side-by-side comparison with an optional host toolbar and independent reading controls. */
export declare function PlanDiffViewer({ a: planA, b: planB, diff, comparisonStatus, nameA, nameB, queryA, queryB, defaultLook, defaultSync, onLookChange, onSyncChange, toolbarStart, toolbarActions, shortcuts, theme, className, }: PlanDiffViewerProps): import("react").JSX.Element;
