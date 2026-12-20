import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { TriangleAlert } from "lucide-react";
import { PageServerIoDetails, PlanStorage } from "./engines/panels.js";
import { useViewer } from "./host.js";
import { estRowsForRuns, misestimate, operatorRuns, operatorView, shortPredicate } from "./plan.js";
import { NodeProperties } from "./NodeProperties.js";
import { NodeIoDetails, NodeParallelism } from "./NodeRuntimeDetails.js";
import { OpIcon } from "./OpIcon.js";
function warningLabel(t, warning) {
    switch (warning) {
        case "implicit-conversion":
            return t("ui.node_details.warning.implicit_conversion");
        case "spill":
            return t("ui.node_details.warning.spill");
        case "no-join-predicate":
            return t("ui.node_details.warning.no_join_predicate");
        case "missing-statistics":
            return t("ui.node_details.warning.missing_statistics");
        case "memory-grant":
            return t("ui.node_details.warning.memory_grant");
        case "misestimate":
            return t("ui.node_details.warning.misestimate");
        case "residual-predicate":
            return t("ui.node_details.warning.residual_predicate");
        default:
            return warning;
    }
}
function ratio({ exact, t }, plan, n) {
    const factor = misestimate(plan, n);
    if (factor == null || Math.abs(factor) < 2)
        return null;
    return (_jsx("span", { className: `nd-ratio ${n.warnings.includes("misestimate") ? "bad" : ""}`, children: factor > 0
            ? t("ui.node_details.more_than_expected", { factor: exact(Math.round(Math.abs(factor))) })
            : t("ui.node_details.fewer_than_expected", { factor: exact(Math.round(Math.abs(factor))) }) }));
}
/** One operator, explained: what it does, its rows, cost, buffers/I/O, parallelism, warnings, then raw properties on demand. */
export function NodeDetails({ plan, node, share, subtreeShare, noShare, insights = [], estimates = true, actual = false, theme, className, }) {
    const viewer = useViewer();
    const { cost, duration, exact, percent, t } = viewer;
    const split = node.facts.estimated_cpu_share;
    const removed = node.facts.rows_removed_by_filter;
    const executions = operatorRuns(plan, node) ?? 0;
    return (_jsxs("div", { className: `culprit-pv nd ${className ?? ""}`, "data-theme": theme && theme !== "system" ? theme : undefined, children: [_jsxs("div", { className: "nd-head", children: [_jsx("span", { className: "nd-icon", children: _jsx(OpIcon, { node: node, size: 16 }) }), _jsxs("div", { className: "nd-title", children: [_jsxs("div", { className: "nd-op", children: [node.op, node.detail && _jsx("span", { className: "nd-detail", children: node.detail })] }), (node.object || node.index) && (_jsxs("div", { className: "nd-obj mono", children: [node.object, node.index && _jsxs("span", { className: "muted", children: [" \u00B7 ", node.index] })] }))] }), estimates &&
                        (share != null ? (_jsxs("span", { className: "nd-share", title: t("ui.node_details.share_hint"), children: [percent(share), _jsxs("span", { className: "muted", children: [" ", t("ui.node_details.of_the_work")] })] })) : (_jsx("span", { className: "nd-share muted", title: noShare ?? undefined, children: t("ui.node_details.no_share_of_work") })))] }), insights.length > 0 && (_jsx("ul", { className: "nd-insights", children: insights.map((i) => (_jsxs("li", { className: i.severity, children: [_jsx("i", {}), i.title] }, i.rule))) })), _jsx(PlanStorage, { plan: plan, nodeId: node.id }), _jsxs("div", { className: "nd-grid", children: [(node.seek_predicate || node.predicate) && (_jsxs("section", { className: "nd-card wide", children: [_jsx("h4", { children: t("ui.node_details.what_it_does") }), node.seek_predicate && (_jsxs("div", { className: "nd-cond", children: [_jsx("span", { className: "nd-k", children: node.kind === "seek" || node.kind === "lookup" ? t("ui.node_details.seeks_on") : t("ui.node_details.index_condition") }), _jsx("code", { children: shortPredicate(node.seek_predicate) })] })), node.predicate && (_jsxs("div", { className: "nd-cond", children: [_jsx("span", { className: "nd-k", children: t("ui.node_details.then_filters") }), _jsx("code", { children: shortPredicate(node.predicate) })] }))] })), estimates && (_jsxs("section", { className: "nd-card", children: [_jsx("h4", { children: t("ui.node_details.rows") }), _jsxs("dl", { children: [_jsx("dt", { children: t("ui.node_details.estimated") }), _jsx("dd", { title: node.act_executions != null ? t("ui.node_details.estimated_hint") : undefined, children: exact(estRowsForRuns(plan, node)) }), node.act_rows != null && (_jsxs(_Fragment, { children: [_jsx("dt", { children: t("ui.node_details.actual") }), _jsxs("dd", { children: [exact(node.act_rows), " ", ratio(viewer, plan, node)] })] })), executions > 1 && (_jsxs(_Fragment, { children: [_jsx("dt", { children: node.act_executions != null ? t("ui.node_details.ran") : t("ui.node_details.expected_runs") }), _jsx("dd", { children: t("ui.node_details.times", { n: executions, count: exact(executions) }) })] })), node.rows_read != null && (_jsxs(_Fragment, { children: [_jsx("dt", { children: actual ? t("ui.node_details.read") : t("ui.node_details.expected_to_read") }), _jsx("dd", { children: exact(node.rows_read) })] })), removed != null && (_jsxs(_Fragment, { children: [_jsx("dt", { children: t("ui.node_details.filtered_out") }), _jsx("dd", { children: exact(removed) })] })), node.table_rows != null && (_jsxs(_Fragment, { children: [_jsx("dt", { children: t("ui.node_details.in_table") }), _jsx("dd", { children: exact(node.table_rows) })] }))] })] })), estimates && (_jsxs("section", { className: "nd-card", children: [_jsx("h4", { children: t("ui.node_details.cost") }), _jsxs("dl", { children: [_jsx("dt", { children: t("ui.node_details.this_operator") }), _jsxs("dd", { children: [share != null ? percent(share) : t("ui.node_details.no_share"), " ", _jsxs("span", { className: "muted", children: ["\u00B7 ", plan?.facts.estimated_cost_unavailable ? t("ui.node_details.cost_unavailable") : t("ui.node_details.units", { cost: cost(node.self_cost) })] })] }), subtreeShare != null && (_jsxs(_Fragment, { children: [_jsx("dt", { children: t("ui.node_details.with_inputs") }), _jsx("dd", { children: percent(subtreeShare) })] })), node.act_time_ms != null && (_jsxs(_Fragment, { children: [_jsx("dt", { children: t("ui.node_details.actual_time") }), _jsx("dd", { children: duration(node.act_time_ms) })] }))] }), share == null && noShare && _jsx("p", { className: "muted", style: { margin: "6px 0 0", fontSize: 12 }, children: noShare }), split != null && (_jsxs("div", { className: "nd-split", title: t("ui.node_details.split_hint", { cpu: percent(split), io: percent(1 - split) }), children: [_jsxs("div", { className: "nd-split-bar", children: [_jsx("span", { className: "cpu", style: { width: `${split * 100}%` } }), _jsx("span", { className: "io", style: { width: `${(1 - split) * 100}%` } })] }), _jsxs("div", { className: "nd-split-legend", children: [_jsxs("span", { children: [_jsx("i", { className: "cpu" }), t("ui.node_details.cpu_share", { share: percent(split) })] }), _jsxs("span", { children: [_jsx("i", { className: "io" }), t("ui.node_details.io_share", { share: percent(1 - split) })] })] })] }))] })), _jsx(NodeIoDetails, { node: node, engine: plan?.engine }), _jsx(NodeParallelism, { node: node }), node.warnings.length > 0 && (_jsxs("section", { className: "nd-card nd-warn", children: [_jsxs("h4", { children: [_jsx(TriangleAlert, { size: 12 }), " ", t("ui.node_details.warnings")] }), _jsx("ul", { children: node.warnings.map((w) => (_jsx("li", { children: warningLabel(t, w) }, w))) })] }))] }), _jsx(PageServerIoDetails, { operator: operatorView(plan, node) }, node.id), _jsx(NodeProperties, { node: node })] }));
}
