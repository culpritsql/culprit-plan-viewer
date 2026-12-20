import type { Translate } from "./messages.js";
import type { AnyNativePlan, Engine, Guess, Plan, PlanIndexHint, PlanInsight, PlanNode, PlanOperatorView, PlanRule, PlanViewModel, PortablePlan, QueryStat } from "./types.js";
export declare function canPlanEstimates(engine: Engine): boolean;
export declare function genericPlanContextKey(engine: Engine): string;
export declare function serverName(engine: Engine, product?: string | null): string;
/** Use the parser's product identity. Display properties may be truncated or supplied by the user. */
export declare function planEngineName({ engine, facts: { flavor } }: Pick<Plan, "engine"> & {
    facts: Pick<Plan["facts"], "flavor">;
}): string;
export declare function allNodes(n: PlanNode, out?: PlanNode[]): PlanNode[];
export declare function operatorView(plan: Plan | null | undefined, node: PlanNode): PlanOperatorView | null;
export declare const costBasis: (plan: Plan) => number;
export declare const uncostedSteps: (plan: Plan) => PlanNode[];
export declare const stepShare: (plan: Plan, node: PlanNode) => number | null;
export declare const guesses: (plan: Plan) => Map<number, Guess>;
export declare function statedInsightShare(plan: Plan, insight: PlanInsight): number | null;
export type PlanRuleInput = PlanRule | (string & {});
export type PlanAutomaticIndexInput = Omit<NonNullable<PlanNode["facts"]["automatic_index"]>, "on_catalog_table"> & {
    on_catalog_table?: boolean;
};
export type PlanIndexHintInput = Omit<PlanIndexHint, "target"> & {
    target?: PlanIndexHint["target"];
};
export type PlanNodeInput = Omit<PlanNode, "facts" | "children"> & {
    facts: Omit<PlanNode["facts"], "automatic_index"> & {
        automatic_index?: PlanAutomaticIndexInput | null;
    };
    children: Array<PlanNodeInput>;
};
export type PlanInsightInput = Omit<PlanInsight, "rule" | "index_hint"> & {
    rule: PlanRuleInput;
    index_hint?: PlanIndexHintInput | null;
};
export type PlanInsightsInput = Omit<NonNullable<PortablePlan["insights"]>, "items"> & {
    items: Array<PlanInsightInput>;
};
export type PlanViewInput = Omit<PlanViewModel, "insights"> & {
    insights: Array<Omit<PlanViewModel["insights"][number], "rule" | "index_hint"> & {
        rule: PlanRuleInput;
        index_hint?: PlanIndexHintInput | null;
    }>;
};
/** Portable plan input accepted by viewer components across current and embedded rule sets. */
export type PlanInput = Omit<PortablePlan, "root" | "index_hints" | "insights" | "view"> & {
    plan_version?: 1;
    native?: AnyNativePlan;
    root: PlanNodeInput;
    index_hints: Array<PlanIndexHintInput>;
    insights?: PlanInsightsInput;
    view?: PlanViewInput;
};
/** A saved plan can reuse its computed shares only for the matching query and plan. */
export type PlanQueryIdentity = Pick<QueryStat, "id" | "plan_id">;
export declare const estRows: (plan: Plan | null | undefined, node: PlanNode) => number | null;
export declare const rowsOut: (plan: Plan | null | undefined, node: PlanNode) => number | null;
export declare const estRowsForRuns: (plan: Plan | null | undefined, node: PlanNode) => number | null;
export declare const operatorRuns: (plan: Plan | null | undefined, node: PlanNode) => number | null;
export declare const misestimate: (plan: Plan | null | undefined, node: PlanNode) => number | null;
export declare function bySeverity(a: PlanInsight, b: PlanInsight): number;
export declare function insightsByNode(plan: Plan): Map<number, PlanInsight[]>;
export declare function isWrapper(n: PlanNode, total: number): boolean;
export declare function shortPredicate(text: string): string;
export type Shares = {
    basis: "time" | "cost";
    own: Map<number, number>;
    subtree: Map<number, number>;
    stated: Map<number, number | null>;
    statedSubtree: Map<number, number | null>;
    note: string | null;
    hottest: PlanNode | null;
    ms: Map<number, number>;
    total: number;
};
export declare function planPresentation(t: Translate): {
    noShareReason: (plan: Plan, node: PlanNode, query?: PlanQueryIdentity | null) => string | null;
    findingNoShareReason: (plan: Plan, node: PlanNode, query?: PlanQueryIdentity | null) => string | null;
    sharesNote: (plan: Plan, query?: PlanQueryIdentity | null) => string | null;
    planKindLabel: (plan: Pick<Plan, "kind">) => string;
    predicateLabel: (kind: "filter" | "seek", predicate: string) => string;
    planShares: (plan: Plan, query?: PlanQueryIdentity | null) => Shares;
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
    logicalReads: number | null;
    physicalReads: number | null;
    rows: number | null;
    grantedKb: number | null;
    usedKb: number | null;
    spilled: boolean;
    spillPages: number;
    timed: boolean;
    slowest: {
        node: PlanNode;
        ms: number;
        share: number;
    } | null;
    worstEstimate: {
        node: PlanNode;
        factor: number;
    } | null;
    skew: {
        node: PlanNode;
        busiest: number;
        threads: number;
    } | null;
    lastRunAt: string | null;
    workers: number | null;
};
export declare function actualFacts(plan: Plan): ActualFacts | null;
