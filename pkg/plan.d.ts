import type { ViewerInsight, ViewerNode, ViewerPlan } from "./viewer-plan.js";
import type { Translate } from "./messages.js";
import type { Engine, Guess, PlanOperatorView, QueryStat } from "./types.js";
export declare function canPlanEstimates(engine: Engine): boolean;
export declare function genericPlanContextKey(engine: Engine): string;
/** The engine's own words for what a measured run shows, or none where its plans don't measure it. */
export declare function measuredRunWords(engine: Engine): {
    spill: string | null;
    reads: string | null;
};
export declare function serverName(engine: Engine, product?: string | null): string;
/** Use the parser's product identity. Display properties may be truncated or supplied by the user. */
export declare function planEngineName({ engine, facts: { flavor } }: Pick<ViewerPlan, "engine"> & {
    facts: Pick<ViewerPlan["facts"], "flavor">;
}): string;
export declare function allNodes(n: ViewerNode, out?: ViewerNode[]): ViewerNode[];
export declare function operatorView(plan: ViewerPlan | null | undefined, node: ViewerNode): PlanOperatorView | null;
/** A missing projection must never make small absolute costs look like small fractions. */
export declare function costBasis(plan: ViewerPlan): number;
export declare const uncostedSteps: (plan: ViewerPlan) => ViewerNode[];
export declare const stepShare: (plan: ViewerPlan, node: ViewerNode) => number | null;
export declare const guesses: (plan: ViewerPlan) => Map<number, Guess>;
export declare function statedInsightShare(plan: ViewerPlan, insight: ViewerInsight): number | null;
/** A saved plan can reuse its computed shares only for the matching query and plan. */
export type PlanQueryIdentity = Pick<QueryStat, "id" | "plan_id">;
export declare const estRows: (plan: ViewerPlan | null | undefined, node: ViewerNode) => number | null;
export declare const rowsOut: (plan: ViewerPlan | null | undefined, node: ViewerNode) => number | null;
export declare const estRowsForRuns: (plan: ViewerPlan | null | undefined, node: ViewerNode) => number | null;
export declare const operatorRuns: (plan: ViewerPlan | null | undefined, node: ViewerNode) => number | null;
export declare const misestimate: (plan: ViewerPlan | null | undefined, node: ViewerNode) => number | null;
export declare function bySeverity(a: ViewerInsight, b: ViewerInsight): number;
export declare function insightsByNode(plan: ViewerPlan): Map<number, ViewerInsight[]>;
export declare function isWrapper(n: ViewerNode, total: number): boolean;
export declare function shortPredicate(text: string): string;
export type Shares = {
    basis: "time" | "cost";
    own: Map<number, number>;
    subtree: Map<number, number>;
    cost: Map<number, number | null>;
    stated: Map<number, number | null>;
    statedSubtree: Map<number, number | null>;
    note: string | null;
    hottest: ViewerNode | null;
    ms: Map<number, number>;
    total: number;
};
export declare function planPresentation(t: Translate): {
    noShareReason: (plan: ViewerPlan, node: ViewerNode, query?: PlanQueryIdentity | null) => string | null;
    findingNoShareReason: (plan: ViewerPlan, node: ViewerNode, query?: PlanQueryIdentity | null) => string | null;
    sharesNote: (plan: ViewerPlan, query?: PlanQueryIdentity | null) => string | null;
    planKindLabel: (plan: Pick<ViewerPlan, "kind">) => string;
    predicateLabel: (kind: "filter" | "seek", predicate: string) => string;
    planShares: (plan: ViewerPlan, query?: PlanQueryIdentity | null) => Shares;
};
export type ActualFacts = {
    triggers: {
        name: string;
        relation: string | null;
        ms: number;
        calls: number | null;
    }[];
    elapsedMs: number | null;
    cpuMs: number | null;
    /** The part of `cpuMs` spent in scalar functions. */
    udfCpuMs: number | null;
    logicalReads: number | null;
    physicalReads: number | null;
    rows: number | null;
    grantedKb: number | null;
    usedKb: number | null;
    spilled: boolean;
    spillPages: number;
    timed: boolean;
    slowest: {
        node: ViewerNode;
        ms: number;
        share: number;
    } | null;
    worstEstimate: {
        node: ViewerNode;
        factor: number;
    } | null;
    skew: {
        node: ViewerNode;
        busiest: number;
        threads: number;
    } | null;
    lastRunAt: string | null;
    workers: number | null;
};
export declare function actualFacts(plan: ViewerPlan): ActualFacts | null;
