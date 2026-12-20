import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { EqualNot } from "lucide-react";
import { useState } from "react";
import { useViewer } from "./host.js";
import { canPlanEstimates, estRows, stepShare } from "./plan.js";
function norm(value) {
    return value.replace(/\[[^\]]+\]\.(?=\[[^\]]+\]\.\[[^\]]+\]\.\[[^\]]+\])/g, "").replace(/\s+/g, " ").trim();
}
function rowsFor({ comparisonCost, count, duration, percent }, node, plan) {
    if (!node)
        return {};
    const est = estRows(plan, node);
    const weighed = canPlanEstimates(plan.engine) || plan.kind === "actual";
    return {
        operator: node.op,
        table: node.object,
        index: node.index,
        seek: node.seek_predicate ? norm(node.seek_predicate) : null,
        filter: node.predicate ? norm(node.predicate) : null,
        est_rows: weighed && est != null ? count(est) : null,
        est_executions: weighed && est != null ? count(node.est_executions) : null,
        act_rows: node.act_rows != null ? count(node.act_rows) : null,
        rows_read: node.rows_read != null ? count(node.rows_read) : null,
        table_rows: node.table_rows != null ? count(node.table_rows) : null,
        act_time: node.act_time_ms != null ? duration(node.act_time_ms) : null,
        cost_share: weighed ? percent(stepShare(plan, node)) : null,
        subtree_cost: weighed && !plan.facts.estimated_cost_unavailable ? comparisonCost(node.subtree_cost) : null,
        warnings: node.warnings.length ? node.warnings.map((w) => w.replace(/-/g, " ")).join(", ") : null,
    };
}
function propLabel(t, prop) {
    switch (prop) {
        case "operator":
            return t("ui.plan_compare.prop.operator");
        case "table":
            return t("ui.plan_compare.prop.table");
        case "index":
            return t("ui.plan_compare.prop.index");
        case "seek":
            return t("ui.plan_compare.prop.seek");
        case "filter":
            return t("ui.plan_compare.prop.filter");
        case "est_rows":
            return t("ui.plan_compare.prop.est_rows");
        case "est_executions":
            return t("ui.plan_compare.prop.est_executions");
        case "act_rows":
            return t("ui.plan_compare.prop.act_rows");
        case "rows_read":
            return t("ui.plan_compare.prop.rows_read");
        case "table_rows":
            return t("ui.plan_compare.prop.table_rows");
        case "act_time":
            return t("ui.plan_compare.prop.act_time");
        case "cost_share":
            return t("ui.plan_compare.prop.cost_share");
        case "subtree_cost":
            return t("ui.plan_compare.prop.subtree_cost");
        case "warnings":
            return t("ui.plan_compare.prop.warnings");
    }
}
const GROUPS = [
    { group: "does", props: ["operator", "table", "index", "seek", "filter"] },
    { group: "rows", props: ["est_rows", "est_executions", "act_rows", "rows_read", "table_rows"] },
    { group: "cost", props: ["cost_share", "subtree_cost", "act_time"] },
    { group: "warnings", props: ["warnings"] },
];
function groupTitle(t, group) {
    switch (group) {
        case "does":
            return t("ui.plan_compare.group.does");
        case "rows":
            return t("ui.plan_compare.group.rows");
        case "cost":
            return t("ui.plan_compare.group.cost");
        case "warnings":
            return t("ui.plan_compare.group.warnings");
    }
}
export function PropsCompare({ a, b, planA, planB, names, }) {
    const viewer = useViewer();
    const { count, t } = viewer;
    const [showSame, setShowSame] = useState(false);
    if (!a && !b) {
        return (_jsxs("div", { className: "cmp-empty", children: [_jsx(EqualNot, { size: 18 }), _jsxs("div", { children: [_jsx("b", { children: t("ui.plan_compare.select_step") }), _jsx("div", { className: "muted", children: t("ui.plan_compare.select_step_detail") })] })] }));
    }
    const ra = rowsFor(viewer, a, planA);
    const rb = rowsFor(viewer, b, planB);
    const label = (n) => (n ? `${n.op}${n.object ? ` · ${n.object.split(".").pop()}` : ""}` : "—");
    const groups = GROUPS.map((g) => ({
        title: groupTitle(t, g.group),
        rows: g.props
            .map((k) => ({ label: propLabel(t, k), a: ra[k] ?? null, b: rb[k] ?? null }))
            .filter((r) => r.a != null || r.b != null),
    })).filter((g) => g.rows.length > 0);
    const keys = [...new Set([...Object.keys(a?.props ?? {}), ...Object.keys(b?.props ?? {})])].sort();
    const other = keys.map((k) => ({
        label: k,
        a: a?.props[k] != null ? norm(a.props[k]) : null,
        b: b?.props[k] != null ? norm(b.props[k]) : null,
    }));
    const differs = (r) => (r.a ?? "") !== (r.b ?? "");
    const changed = other.filter(differs);
    const same = other.filter((r) => !differs(r));
    const line = (r) => (_jsxs("div", { className: `cmp-prop ${differs(r) ? "diff" : ""}`, children: [_jsx("span", { className: "cmp-prop-label", title: r.label, children: r.label }), _jsx("span", { className: `cmp-prop-value ${r.a == null ? "none" : ""}`, children: r.a ?? "—" }), _jsx("span", { className: "cmp-prop-sign", role: "img", "aria-label": differs(r) ? t("ui.plan_compare.differs") : t("ui.plan_compare.same"), children: differs(r) ? "≠" : "" }), _jsx("span", { className: `cmp-prop-value ${r.b == null ? "none" : ""}`, children: r.b ?? "—" })] }, r.label));
    return (_jsxs("div", { className: "cmp-props", children: [_jsxs("div", { className: "cmp-prop head", children: [_jsx("span", {}), _jsxs("span", { children: [_jsx("span", { className: "side-badge", children: "A" }), " ", label(a), !a && _jsxs("span", { className: "muted", children: [" \u00B7 ", t("ui.plan_compare.only_in", { plan: names[1] })] })] }), _jsx("span", {}), _jsxs("span", { children: [_jsx("span", { className: "side-badge", children: "B" }), " ", label(b), !b && _jsxs("span", { className: "muted", children: [" \u00B7 ", t("ui.plan_compare.only_in", { plan: names[0] })] })] })] }), groups.map((g) => (_jsxs("div", { className: "cmp-prop-group", children: [_jsx("div", { className: "cmp-prop-title", children: g.title }), g.rows.map(line)] }, g.title))), other.length > 0 && (_jsxs("div", { className: "cmp-prop-group", children: [_jsxs("div", { className: "cmp-prop-title", children: [t("ui.plan_compare.engine_props"), " ", _jsxs("span", { className: "muted", children: ["\u00B7 ", t("ui.plan_compare.differ_count", { n: changed.length, count: count(changed.length) })] })] }), changed.map(line), same.length > 0 && (_jsx("button", { type: "button", className: "link cmp-prop-more", onClick: () => setShowSame((v) => !v), children: showSame
                            ? t("ui.plan_compare.hide_identical", { count: String(same.length) })
                            : t("ui.plan_compare.show_identical", { count: String(same.length) }) })), showSame && same.map(line)] }))] }));
}
