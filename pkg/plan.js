import { DEFAULT_ENGINES } from "./defaults.js";
export function canPlanEstimates(engine) {
    return Boolean(DEFAULT_ENGINES[engine]?.abilities.plan_estimates);
}
export function genericPlanContextKey(engine) {
    return DEFAULT_ENGINES[engine]?.evidence_presentation.generic_plan_context ?? "";
}
/** The engine's own words for what a measured run shows, or none where its plans don't measure it. */
export function measuredRunWords(engine) {
    const words = DEFAULT_ENGINES[engine]?.evidence_presentation;
    return { spill: words?.spill_hint ?? null, reads: words?.reads_hint ?? null };
}
export function serverName(engine, product) {
    const spec = DEFAULT_ENGINES[engine];
    if (!spec)
        return engine;
    const matched = spec.products.find((p) => p.prefix !== null && product?.startsWith(p.prefix)) ?? spec.products[0];
    return matched?.label ?? spec.label;
}
/** Use the parser's product identity. Display properties may be truncated or supplied by the user. */
export function planEngineName({ engine, facts: { flavor } }) {
    return serverName(engine, flavor);
}
export function allNodes(n, out = []) {
    out.push(n);
    n.children.forEach((c) => allNodes(c, out));
    return out;
}
const nodesCache = new WeakMap();
export function operatorView(plan, node) {
    if (!plan?.view)
        return null;
    let cached = nodesCache.get(plan);
    if (!cached || cached.source !== plan.view) {
        cached = { source: plan.view, nodes: new Map(plan.view.nodes.map((n) => [n.id, n])) };
        nodesCache.set(plan, cached);
    }
    return cached.nodes.get(node.id) ?? null;
}
/** A missing projection must never make small absolute costs look like small fractions. */
export function costBasis(plan) {
    const view = plan.view;
    return view?.weighed && !plan.facts.estimated_cost_unavailable && view.cost_basis > 0 ? view.cost_basis : 0;
}
export const uncostedSteps = (plan) => allNodes(plan.root).filter((n) => operatorView(plan, n)?.uncosted);
export const stepShare = (plan, node) => operatorView(plan, node)?.cost_share ?? null;
export const guesses = (plan) => new Map((plan.view?.nodes ?? []).flatMap((n) => (n.guess ? [[n.id, n.guess]] : [])));
export function statedInsightShare(plan, insight) {
    return (plan.view?.insights.find((i) => i.rule === insight.rule && i.nodes.length === insight.nodes.length && i.nodes.every((id, at) => id === insight.nodes[at]))?.share ?? null);
}
const matchesQuery = (plan, query) => !query ||
    !plan.view?.query ||
    (plan.view.query.query_id === query.id &&
        (plan.view.query.plan_id == null || query.plan_id == null || plan.view.query.plan_id === query.plan_id));
export const estRows = (plan, node) => {
    const view = operatorView(plan, node);
    return view ? view.estimated_rows : node.facts.estimated_rows_unavailable ? null : node.est_rows * Math.max(1, node.est_executions);
};
export const rowsOut = (plan, node) => {
    const view = operatorView(plan, node);
    return view ? view.rows_out : node.act_rows ?? estRows(plan, node);
};
export const estRowsForRuns = (plan, node) => {
    const view = operatorView(plan, node);
    return view ? view.estimated_rows_for_runs : node.act_executions == null ? estRows(plan, node) : null;
};
export const operatorRuns = (plan, node) => {
    const view = operatorView(plan, node);
    return view
        ? view.runs
        : node.facts.estimated_rows_unavailable
            ? node.act_executions
            : node.act_executions == null
                ? Math.max(1, node.est_executions)
                : null;
};
export const misestimate = (plan, node) => operatorView(plan, node)?.misestimate ?? null;
const SEVERITY_RANK = { high: 3, medium: 2, low: 1 };
export function bySeverity(a, b) {
    return SEVERITY_RANK[b.severity] - SEVERITY_RANK[a.severity] || b.impact - a.impact;
}
export function insightsByNode(plan) {
    const map = new Map();
    (plan.insights?.items ?? []).forEach((i) => i.nodes.forEach((id) => {
        const list = map.get(id) ?? [];
        list.push(i);
        list.sort(bySeverity);
        map.set(id, list);
    }));
    return map;
}
export function isWrapper(n, total) {
    if (total <= 0 || n.children.length !== 1 || n.warnings.length > 0)
        return false;
    const free = n.self_cost / total < 0.001;
    const op = n.op.toLowerCase();
    return free && (op === "query block" || op === "compute scalar" || op === "query" || op === "result" || op === "stream results");
}
export function shortPredicate(text) {
    return text
        .replace(/(\[[^\]]+\]\.)+(?=\[)/g, "")
        .replace(/\b\w+\.\w+\.(?=\w)/g, "")
        .replace(/[[\]]/g, "")
        .replace(/\s*(>=|<=|<>|=|<|>)\s*/g, " $1 ")
        .replace(/\s+/g, " ")
        .trim();
}
export function planPresentation(t) {
    function noShareReason(plan, node, query) {
        if (!plan.view)
            return t("ui.plan_format.missing_view");
        return matchesQuery(plan, query) ? operatorView(plan, node)?.no_share_reason ?? null : t("ui.plan_format.other_measurements");
    }
    function findingNoShareReason(plan, node, query) {
        if (!plan.view)
            return t("ui.plan_format.missing_view");
        return matchesQuery(plan, query) ? operatorView(plan, node)?.finding_no_share_reason ?? null : t("ui.plan_format.other_measurements");
    }
    function sharesNote(plan, query) {
        if (!plan.view)
            return t("ui.plan_format.missing_view");
        return matchesQuery(plan, query) ? plan.view.cost_note : t("ui.plan_format.other_measurements");
    }
    function planKindLabel(plan) {
        switch (plan.kind) {
            case "actual": return t("ui.common.plan_kind.actual");
            case "compiled": return t("ui.common.plan_kind.compiled");
            case "estimated": return t("ui.common.plan_kind.estimated");
            case "generic": return t("ui.common.plan_kind.generic");
        }
    }
    function predicateLabel(kind, predicate) {
        return kind === "seek"
            ? t("ui.common.plan_seek", { predicate: shortPredicate(predicate) })
            : t("ui.common.plan_filter", { predicate: shortPredicate(predicate) });
    }
    function planShares(plan, query) {
        const view = plan.view;
        const timed = plan.kind === "actual" && view?.kind === "actual" && view.timed_total_ms != null;
        const entries = view?.nodes ?? [];
        const nodes = allNodes(plan.root);
        const own = new Map(entries.map((n) => [n.id, timed ? n.time_share ?? 0 : n.layout_own_share]));
        const subtree = new Map(entries.map((n) => [n.id, timed ? n.subtree_time_share ?? 0 : n.layout_subtree_share]));
        // A small plan can have a complete relative cost breakdown without a
        // tuning hot spot. Only display the owner's normalized estimates. Leave
        // findings, guesses and incomplete cost measurements as the owner stated them.
        const relative = costBasis(plan) > 0 && view?.real_work === false && matchesQuery(plan, query) &&
            entries.length === nodes.length && entries.every((n) => !n.uncosted && !n.guess);
        const cost = new Map(entries.map((n) => [n.id, relative ? n.layout_own_share : n.cost_share]));
        const stated = timed ? new Map(entries.map((n) => [n.id, n.time_share])) : cost;
        const statedSubtree = new Map(entries.map((n) => [n.id, timed ? n.subtree_time_share : relative ? n.layout_subtree_share : n.subtree_cost_share]));
        const hot = timed ? view?.hottest_time : view?.hottest_cost;
        return {
            basis: timed ? "time" : "cost",
            own,
            subtree,
            cost,
            stated,
            statedSubtree,
            hottest: nodes.find((n) => n.id === hot) ?? null,
            ms: new Map(entries.flatMap((n) => (timed && n.own_ms != null ? [[n.id, n.own_ms]] : []))),
            note: timed ? view.time_note : relative ? null : sharesNote(plan, query),
            total: timed ? view.timed_total_ms ?? 0 : costBasis(plan),
        };
    }
    return { noShareReason, findingNoShareReason, sharesNote, planKindLabel, predicateLabel, planShares };
}
export function actualFacts(plan) {
    const actual = plan.kind === "actual" && plan.view?.kind === "actual" ? plan.view.actual : null;
    if (!actual)
        return null;
    const nodes = allNodes(plan.root);
    const node = (id) => nodes.find((n) => n.id === id) ?? null;
    const slowest = node(actual.slowest_node);
    const worst = node(actual.worst_estimate_node);
    const skew = actual.skew ? node(actual.skew.node) : null;
    const share = plan.view?.nodes.find((n) => n.id === actual.slowest_node)?.time_share;
    return {
        triggers: actual.triggers.map((tr) => ({ name: tr.name, relation: tr.relation, ms: tr.time_ms, calls: tr.calls })),
        elapsedMs: actual.elapsed_ms,
        cpuMs: actual.cpu_ms,
        udfCpuMs: actual.udf_cpu_ms ?? null,
        logicalReads: actual.logical_reads,
        physicalReads: actual.physical_reads,
        rows: actual.rows,
        grantedKb: actual.memory_granted_kb,
        usedKb: actual.memory_used_kb,
        spilled: actual.spilled,
        spillPages: actual.spill_pages ?? 0,
        timed: actual.timed,
        slowest: slowest && actual.slowest_ms != null && share != null ? { node: slowest, ms: actual.slowest_ms, share } : null,
        worstEstimate: worst && actual.worst_estimate != null ? { node: worst, factor: actual.worst_estimate } : null,
        skew: skew && actual.skew ? { node: skew, busiest: actual.skew.busiest, threads: actual.skew.threads } : null,
        lastRunAt: actual.last_run_at,
        workers: actual.workers,
    };
}
