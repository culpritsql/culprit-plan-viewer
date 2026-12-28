import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronDown, ChevronRight, Flame, TriangleAlert } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { key } from "./messages.js";
import { heat, operatorTree } from "./operator-tree.js";
import { PlanSearch, useExpandedPaths, usePlanSearch } from "./PlanSearch.js";
import { ActualSummary } from "./ActualSummary.js";
import { useViewer } from "./host.js";
import { canPlanEstimates, estRows, estRowsForRuns, insightsByNode, misestimate, } from "./plan.js";
import { NodeDetails } from "./NodeDetails.js";
import { OpIcon } from "./OpIcon.js";
const WARNING_LABEL = {
    "implicit-conversion": key("ui.plan_view.warning.implicit_conversion"),
    spill: key("ui.plan_view.warning.spill"),
    "no-join-predicate": key("ui.plan_view.warning.no_join_predicate"),
    "missing-statistics": key("ui.plan_view.warning.missing_statistics"),
    "memory-grant": key("ui.plan_view.warning.memory_grant"),
    misestimate: key("ui.plan_view.warning.misestimate"),
    "residual-predicate": key("ui.plan_view.warning.residual_predicate"),
};
export function PlanView({ plan, query, focus, compact, selectedId, onSelect, header: headerProp, showHeader = true, showActualSummary = true, showProps = true, showInsights = true, theme, className, }) {
    const { count, findingNoShareReason, noShareReason, percent, planCost, planKindLabel, planShares, predicateLabel, rows: rowsText, t } = useViewer();
    const header = headerProp ?? (showHeader ? "full" : "none");
    const tree = useMemo(() => operatorTree(plan.root), [plan.root]);
    const { nodes } = tree;
    const flagged = useMemo(() => (showInsights ? insightsByNode(plan) : new Map()), [plan, showInsights]);
    const warningLabel = (w) => Object.hasOwn(WARNING_LABEL, w) ? t(WARNING_LABEL[w]) : w;
    const shares = useMemo(() => planShares(plan, query), [plan, query, planShares]);
    const reason = (n) => (focus === n.id ? findingNoShareReason(plan, n, query) : noShareReason(plan, n, query));
    const focused = nodes.find((n) => n.id === focus);
    const note = shares.basis === "cost" && focused && shares.stated.get(focused.id) == null ? reason(focused) ?? shares.note : shares.note;
    const shareOf = (n) => shares.stated.get(n.id) ?? null;
    const hottest = shares.hottest;
    const target = focus ?? hottest?.id ?? plan.root.id;
    const hotPath = useMemo(() => tree.pathsTo([target]), [tree, target]);
    const search = usePlanSearch(tree);
    const [expanded, setExpanded] = useExpandedPaths(tree, search.matchedIds, () => {
        const open = new Set(hotPath);
        nodes.forEach((n) => {
            if (shares.total <= 0 || (shares.subtree.get(n.id) ?? 0) >= 0.05)
                open.add(n.id);
        });
        return open;
    });
    const [selected, setSelected] = useState(selectedId ?? target);
    const selectedNode = nodes.find((n) => n.id === selected) ?? null;
    useEffect(() => {
        if (selectedId == null)
            return;
        setSelected(selectedId);
        const path = tree.pathsTo([selectedId]);
        setExpanded((prev) => new Set([...prev, ...path]));
    }, [selectedId, tree]);
    const hasActuals = nodes.some((n) => n.act_rows != null);
    const weighed = canPlanEstimates(plan.engine) || hasActuals;
    const toggle = (id) => setExpanded((prev) => {
        const next = new Set(prev);
        if (next.has(id))
            next.delete(id);
        else
            next.add(id);
        return next;
    });
    const select = (id) => {
        setSelected(id);
        onSelect?.(id);
    };
    const rows = [];
    const visit = (node, depth) => {
        rows.push({ node, depth });
        if (expanded.has(node.id))
            node.children.forEach((c) => visit(c, depth + 1));
    };
    visit(plan.root, 0);
    return (_jsxs("div", { className: `culprit-pv plan ${className ?? ""}`, "data-theme": theme && theme !== "system" ? theme : undefined, children: [(header === "full" || (header === "search" && !compact)) && (_jsxs("div", { className: "plan-head", children: [header === "full" && _jsxs(_Fragment, { children: [_jsx("span", { className: "tag", children: planKindLabel(plan) }), _jsxs("span", { children: [t("ui.common.plan_operators", { count: nodes.length }), weighed &&
                                        ` · ${plan.facts.estimated_cost_unavailable
                                            ? t("ui.common.plan_cost_unavailable")
                                            : t("ui.common.plan_cost", { cost: planCost(plan.total_cost || plan.root.subtree_cost) })}`] }), plan.warnings.length > 0 && (_jsxs("span", { className: "warn-chip", children: [_jsx(TriangleAlert, { size: 11 }), plan.warnings.map(warningLabel).join(", ")] }))] }), _jsx("span", { className: "spacer" }), !compact && _jsx(PlanSearch, { search: search, selected: selected, onSelect: select })] })), showActualSummary && plan.kind === "actual" && _jsx(ActualSummary, { plan: plan, onPick: select }), _jsxs("div", { className: "plan-cols", children: [_jsx("span", { children: t("ui.plan_view.operator") }), _jsx("span", { children: hasActuals ? t("ui.plan_view.rows_est_actual") : weighed ? t("ui.plan_view.est_rows") : "" }), _jsx("span", { children: shares.basis === "time" ? t("ui.plan_view.own_time") : weighed ? t("ui.plan_view.self_cost") : "" })] }), _jsx("div", { style: compact ? { maxHeight: 340, overflowY: "auto" } : undefined, children: rows.map(({ node, depth }) => {
                    const share = shareOf(node);
                    const mis = node.warnings.includes("misestimate") ? misestimate(plan, node) : null;
                    return (_jsxs("button", { type: "button", className: `pnode ${selected === node.id ? "sel" : ""} ${hotPath.has(node.id) ? "hot" : ""} ${search.matchedSet.has(node.id) ? "match" : ""}`, onClick: () => select(node.id), onDoubleClick: () => toggle(node.id), "aria-expanded": node.children.length > 0 ? expanded.has(node.id) : undefined, onKeyDown: (e) => {
                            const open = expanded.has(node.id);
                            if (node.children.length > 0 && ((e.key === "ArrowRight" && !open) || (e.key === "ArrowLeft" && open))) {
                                e.preventDefault();
                                toggle(node.id);
                            }
                        }, children: [_jsxs("span", { className: "label", children: [_jsx("span", { className: "indent", style: { "--depth": Math.min(depth, 12) } }), _jsx("span", { className: "twisty", "aria-hidden": true, onClick: (e) => {
                                            e.stopPropagation();
                                            toggle(node.id);
                                        }, children: node.children.length > 0 ? expanded.has(node.id) ? _jsx(ChevronDown, { size: 14 }) : _jsx(ChevronRight, { size: 14 }) : null }), _jsxs("span", { className: "lines", children: [_jsxs("span", { className: "line1", children: [_jsx("span", { className: "op-icon", children: _jsx(OpIcon, { node: node, size: 13 }) }), node.id === hottest?.id && (share ?? 0) >= 0.05 && _jsx(Flame, { size: 13, color: "var(--heat-4)", className: "flame" }), _jsx("span", { className: "opname", title: node.op, children: node.op }), flagged.get(node.id)?.[0] && (_jsx("span", { className: `tree-flag ${flagged.get(node.id)[0].severity}`, title: flagged.get(node.id).map((i) => i.title).join("\n"), children: flagged.get(node.id).length })), node.object && (_jsxs("span", { className: "obj", title: node.index ? `${node.object} · ${node.index}` : node.object, children: [node.object, node.index ? ` · ${node.index}` : ""] }))] }), (node.warnings.length > 0 || node.predicate || node.seek_predicate) && (_jsxs("span", { className: "line2", children: [node.warnings.map((w) => (_jsx("span", { className: "warn-chip", children: warningLabel(w) }, w))), (node.seek_predicate || node.predicate) && (_jsx("span", { className: "pred", children: node.seek_predicate ? predicateLabel("seek", node.seek_predicate) : predicateLabel("filter", node.predicate ?? "") }))] }))] })] }), _jsx("span", { className: "rows", children: node.act_rows != null ? (_jsxs(_Fragment, { children: [_jsxs("span", { className: "rows-pair", children: [rowsText(estRowsForRuns(plan, node)), " ", _jsx("span", { className: "arrow", children: "\u2192" }), " ", rowsText(node.act_rows)] }), mis != null && (_jsx("span", { className: "mis", children: mis < 0 ? t("ui.plan_view.over", { times: count(Math.abs(mis)) }) : t("ui.plan_view.under", { times: count(Math.abs(mis)) }) }))] })) : (weighed && rowsText(estRows(plan, node))) }), _jsx("span", { className: "cost", children: weighed &&
                                    (share != null ? (_jsxs(_Fragment, { children: [_jsx("span", { className: "num", children: percent(share) }), _jsx("span", { className: "heat", children: _jsx("span", { style: { width: `${Math.max(2, Math.min(100, share * 100))}%`, background: heat(share, "var(--heat-0)") } }) })] })) : (_jsx("span", { className: "num muted", title: reason(node) ?? undefined, children: "-" }))) })] }, node.id));
                }) }), weighed && note && _jsx("div", { className: "muted", style: { fontSize: 12, padding: "6px 10px" }, children: note }), selectedNode && showProps && (_jsx(NodeDetails, { plan: plan, estimates: weighed, actual: plan.kind === "actual", node: selectedNode, share: shareOf(selectedNode), subtreeShare: shares.statedSubtree.get(selectedNode.id) ?? null, noShare: shares.basis === "cost" ? reason(selectedNode) : null, insights: flagged.get(selectedNode.id) }))] }));
}
/** Alias of PlanView for ergonomic granular imports alongside PlanCanvas. */
export const PlanTree = PlanView;
/** Pass the owning plan to include the operator’s native facts and portable view. */
export function NodeProps({ plan, node, share, insights }) {
    return _jsx(NodeDetails, { plan: plan, node: node, share: share, insights: insights });
}
