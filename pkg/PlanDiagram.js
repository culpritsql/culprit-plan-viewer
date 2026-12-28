import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Flame, Map as MapIcon, Maximize2, Minus, Plus, Scan, Search, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { key } from "./messages.js";
import { CARD_H, CARD_W, PAD, compactOperators, diagramEdges, drawn, layout, px, py } from "./diagram-layout.js";
import { DiagramEdges, DiagramMinimap } from "./DiagramGraphics.js";
import { heat, operatorTree } from "./operator-tree.js";
import { PlanSearch, useExpandedPaths, usePlanSearch } from "./PlanSearch.js";
import { useDiagramViewport } from "./use-diagram-viewport.js";
import { ActualSummary } from "./ActualSummary.js";
import { useViewer } from "./host.js";
import { allNodes, costBasis as basis, canPlanEstimates, estRows, estRowsForRuns, insightsByNode, misestimate, rowsOut, serverName, uncostedSteps, } from "./plan.js";
import { NodeDetails } from "./NodeDetails.js";
import { OpIcon } from "./OpIcon.js";
export function compactOp(op) {
    return op
        .replace(/^(Clustered|Nonclustered|Columnstore|Clustered Columnstore) Index (?=\S)/i, "$1 ")
        .replace(/^(Unique|Subquery) index lookup$/i, "$1 lookup")
        .replace(/^Table-valued function$/i, "Table function");
}
const MARK_LABEL = {
    changed: key("ui.plan_diagram.mark_changed"),
    added: key("ui.plan_diagram.mark_only_here"),
    removed: key("ui.plan_diagram.mark_only_here"),
};
export const costBasis = basis;
function nodeReadsValue(n) {
    return n.runtime?.logical_reads ?? n.rows_read ?? null;
}
export function CostStrip({ plan, query, focus, onPick }) {
    const { duration, findingNoShareReason, percent, planShares, t } = useViewer();
    const shares = useMemo(() => planShares(plan, query), [plan, query, planShares]);
    const operators = allNodes(plan.root);
    const focused = operators.find((n) => n.id === focus);
    const note = shares.basis === "cost" && focused ? findingNoShareReason(plan, focused, query) ?? shares.note : shares.note;
    if (shares.basis !== "time" && !canPlanEstimates(plan.engine)) {
        return (_jsx("div", { className: "cost-strip", children: _jsx("p", { className: "cost-strip-note", children: t("ui.plan_diagram.access_path_only", { engine: serverName(plan.engine) }) }) }));
    }
    const own = (n) => shares.stated.get(n.id) ?? 0;
    const top = operators
        .filter((n) => own(n) > 0)
        .sort((a, b) => own(b) - own(a))
        .slice(0, 4);
    if (top.length === 0 && note) {
        return (_jsxs("div", { className: "cost-strip", children: [_jsx("div", { className: "cost-strip-label", children: t("ui.plan_diagram.cost_goes") }), _jsx("p", { className: "cost-strip-note", children: note })] }));
    }
    const rest = Math.max(0, 1 - top.reduce((s, n) => s + own(n), 0));
    return (_jsxs("div", { className: "cost-strip", children: [_jsx("div", { className: "cost-strip-label", children: shares.basis === "time" ? t("ui.plan_diagram.time_went", { time: duration(shares.total) }) : t("ui.plan_diagram.cost_goes") }), _jsxs("div", { className: "cost-bar", children: [top.map((n) => (_jsx("button", { type: "button", className: n.id === shares.hottest?.id ? "hottest" : "", style: { flex: own(n), background: heat(own(n), "var(--sunken)") }, title: `${n.op} ${percent(own(n))}`, onClick: () => onPick(n.id) }, n.id))), rest > 0.005 && _jsx("span", { style: { flex: rest, background: "var(--sunken)" }, title: t("ui.plan_diagram.everything_else", { share: percent(rest) }) })] }), _jsx("div", { className: "cost-legend", children: top.map((n) => (_jsxs("button", { type: "button", onClick: () => onPick(n.id), children: [_jsx(OpIcon, { node: n, size: 12 }), _jsx("b", { children: percent(own(n)) }), " ", n.op, n.object && _jsxs("span", { className: "mono muted", children: [" ", n.object.split(".").pop()] }), n.kind === "parallelism" && _jsxs("span", { className: "muted", children: [" \u00B7 ", t("ui.plan_diagram.passing_rows")] })] }, n.id))) }), shares.note && _jsx("p", { className: "cost-strip-note", children: shares.note })] }));
}
export function PlanDiagram(props) {
    const { cost, findingNoShareReason, noShareReason, percent, planKindLabel, planShares, rows, t } = useViewer();
    const { plan, query, focus, marks, selectedId, onSelect, initialZoom, badge, bare, tints, onZoomChange, overlay, kindLabel, showHeader = !bare, showActualSummary = !bare, showCostStrip = !bare, showInsights = true, showControls = true, height: customHeight, theme, className, } = props;
    const reason = (n) => (focus === n.id ? findingNoShareReason(plan, n, query) : noShareReason(plan, n, query));
    const total = basis(plan);
    const shares = useMemo(() => planShares(plan, query), [plan, query, planShares]);
    const shareOf = (n) => shares.stated.get(n.id) ?? null;
    const planCost = plan.total_cost || plan.root.subtree_cost;
    const estimates = canPlanEstimates(plan.engine) || shares.basis === "time";
    const tree = useMemo(() => operatorTree(plan.root), [plan.root]);
    const { nodes } = tree;
    const flagged = useMemo(() => (showInsights ? insightsByNode(plan) : new Map()), [plan, showInsights]);
    const hottest = shares.hottest;
    const target = selectedId ?? focus ?? hottest?.id ?? plan.root.id;
    // Available metric lenses for coloring cards
    const availableLenses = useMemo(() => {
        const out = [];
        if (shares.basis === "time")
            out.push("time");
        if (canPlanEstimates(plan.engine) && total > 0)
            out.push("cost");
        if (nodes.some((n) => (rowsOut(plan, n) ?? 0) > 0))
            out.push("rows");
        if (nodes.some((n) => (nodeReadsValue(n) ?? 0) > 0))
            out.push("reads");
        return out;
    }, [plan, nodes, shares.basis, total]);
    const fallbackLens = props.defaultLens && availableLenses.includes(props.defaultLens)
        ? props.defaultLens
        : shares.basis === "time"
            ? "time"
            : availableLenses[0] ?? "cost";
    const [ownLens, setOwnLens] = useState(fallbackLens);
    const lens = props.lens && availableLenses.includes(props.lens) ? props.lens : ownLens;
    const setLens = setOwnLens;
    useEffect(() => {
        if (!props.lens && !availableLenses.includes(ownLens))
            setOwnLens(fallbackLens);
    }, [availableLenses, ownLens, fallbackLens, props.lens]);
    const [searchOpen, setSearchOpen] = useState(false);
    const search = usePlanSearch(tree);
    const { matchedIds, matchedSet, trimmedSearch } = search;
    const keep = useMemo(() => new Set([...(marks?.keys() ?? []), ...flagged.keys(), ...uncostedSteps(plan).map((n) => n.id), ...matchedIds]), [marks, flagged, plan, matchedIds]);
    const [expanded, setExpanded] = useExpandedPaths(tree, matchedIds, () => tree.pathsTo([target, ...keep]));
    const [selected, setSelected] = useState(target);
    const hot = useMemo(() => tree.pathsTo([target]), [tree, target]);
    const positions = useMemo(() => layout(plan.root, total, expanded, keep, estimates, (n) => shares.statedSubtree.get(n.id) ?? null), [plan.root, total, expanded, keep, estimates, shares]);
    const { boxes, folds, parentOf, rootVia, width, height } = positions;
    const { scroller, controls, onKeyDown, viewport, gestures, isPanning } = useDiagramViewport({
        width, height, selected, initialZoom, zoom: props.zoom, onZoomChange,
    });
    const { zoom } = controls;
    const [minimapPref, setMinimapPref] = useState(null);
    const autoMinimap = props.showMinimap ?? (!bare && boxes.length >= 6);
    const showMinimap = minimapPref ?? autoMinimap;
    const maxRows = Math.max(1, ...nodes.map((node) => rowsOut(plan, node) ?? 0));
    const maxReads = Math.max(1, ...nodes.map((node) => nodeReadsValue(node) ?? 0));
    const selectedNode = nodes.find((n) => n.id === selected) ?? null;
    // Lens metric projection per card
    const lensValue = useCallback((n) => {
        if (lens === "time" || lens === "cost") {
            const ratio = (lens === "time" ? shares.stated : shares.cost).get(n.id) ?? null;
            return { ratio, text: ratio == null ? null : percent(ratio) };
        }
        if (lens === "rows") {
            const r = rowsOut(plan, n);
            return { ratio: r != null ? r / maxRows : null, text: r != null ? rows(r) : null };
        }
        const rd = nodeReadsValue(n);
        return { ratio: rd != null ? rd / maxReads : null, text: rd != null ? rows(rd) : null };
    }, [lens, shares.stated, shares.cost, plan, maxRows, maxReads, percent, rows]);
    const requested = selectedId == null ? undefined : nodes.find((n) => n.id === selectedId);
    const visibleId = requested ? drawn(requested, total, keep).node.id : null;
    useEffect(() => {
        if (visibleId == null)
            return;
        setSelected(visibleId);
        setExpanded((prev) => new Set([...prev, ...tree.pathsTo([visibleId])]));
    }, [tree, visibleId, setExpanded]);
    const edges = useMemo(() => diagramEdges(plan, positions, hot), [plan, positions, hot]);
    const select = (id) => {
        setSelected(id);
        onSelect?.(id);
    };
    const lensLabel = (l) => {
        switch (l) {
            case "time":
                return t("ui.plan_diagram.lens.time");
            case "cost":
                return t("ui.plan_diagram.lens.cost");
            case "rows":
                return t("ui.plan_diagram.lens.rows");
            case "reads":
                return t("ui.plan_diagram.lens.reads");
        }
    };
    const lensControl = availableLenses.length > 1 && (_jsx("span", { className: "seg plan-lens", role: "group", "aria-label": t("ui.plan_diagram.lens.label"), children: availableLenses.map((item) => (_jsx("button", { type: "button", className: lens === item ? "on" : "", "aria-pressed": lens === item, onClick: () => setLens(item), children: lensLabel(item) }, item))) }));
    const searchControl = (_jsx(PlanSearch, { search: search, selected: selected, onSelect: select, onClose: showHeader ? undefined : () => setSearchOpen(false) }));
    const zoomControls = (_jsx(ZoomControls, { ...controls, showMinimap: showMinimap, onToggleMinimap: () => setMinimapPref((prev) => !(prev ?? autoMinimap)) }));
    const scrollStyle = customHeight != null
        ? { height: typeof customHeight === "number" ? `${customHeight}px` : customHeight, maxHeight: "none" }
        : undefined;
    return (_jsxs("div", { className: `culprit-pv plan ${bare ? "bare" : ""} ${customHeight != null ? "has-height" : ""} ${className ?? ""}`, "data-theme": theme && theme !== "system" ? theme : undefined, children: [showHeader && (_jsxs("div", { className: "plan-head", children: [badge && _jsx("span", { className: "side-badge", children: badge }), _jsx("span", { className: "tag", children: kindLabel ?? planKindLabel(plan) }), _jsxs("span", { children: [t("ui.common.plan_operators", { count: nodes.length }), estimates && ` · ${plan.facts.estimated_cost_unavailable ? t("ui.common.plan_cost_unavailable") : t("ui.common.plan_cost", { cost: cost(planCost) })}`] }), plan.warnings.length > 0 && (_jsxs("span", { className: "warn-chip", children: [_jsx(TriangleAlert, { size: 11 }), " ", t("ui.plan_diagram.plan_warnings", { count: plan.warnings.length })] })), _jsx("span", { className: "spacer" }), lensControl, searchControl, showControls && zoomControls] })), showActualSummary && plan.kind === "actual" && _jsx(ActualSummary, { plan: plan, onPick: select }), showCostStrip && _jsx(CostStrip, { plan: plan, query: query, focus: focus, onPick: select }), _jsxs("div", { className: "diagram-wrap", onKeyDown: onKeyDown, children: [!showHeader && showControls && (_jsxs("div", { className: "diagram-float", children: [!bare && lensControl, !bare &&
                                (searchOpen || trimmedSearch ? (searchControl) : (_jsx("button", { type: "button", className: "btn icon ghost plan-search-open", title: t("ui.plan_diagram.search_open"), "aria-label": t("ui.plan_diagram.search_open"), onClick: () => setSearchOpen(true), children: _jsx(Search, { size: 13 }) }))), zoomControls] })), _jsx("div", { className: `diagram-scroll can-pan ${isPanning ? "is-panning" : ""}`, style: scrollStyle, ref: scroller, title: isPanning ? undefined : t("ui.plan_diagram.pan_hint"), ...gestures, children: _jsx("div", { className: `diagram ${trimmedSearch ? "has-search" : ""}`, style: { width: width * zoom, height: height * zoom }, children: _jsxs("div", { style: { width, height, transform: `scale(${zoom})`, transformOrigin: "0 0", position: "relative" }, children: [_jsx(DiagramEdges, { positions: positions, edges: edges, maxRows: maxRows }), _jsxs("div", { className: "diagram-result", style: { left: px(boxes.find((b) => !parentOf.has(b.node.id))?.x ?? 0), top: PAD - 4, width: CARD_W }, title: rootVia.length ? t("ui.plan_diagram.via", { operators: rootVia.join(", ") }) : undefined, children: [t("ui.plan_diagram.result"), rootVia.length > 0 && _jsxs("span", { className: "result-via", children: [" \u00B7 ", t("ui.plan_diagram.via", { operators: compactOperators(rootVia) })] })] }), boxes.map((b) => {
                                        const lv = lensValue(b.node);
                                        return (_jsx(PlanCard, { plan: plan, estimates: estimates || lens === "rows" || lens === "reads", node: b.node, share: lv.ratio, badgeText: lv.text, ownMs: shares.ms.get(b.node.id), x: px(b.x), y: py(b.y), hot: hot.has(b.node.id), hottest: b.node.id === hottest?.id && (shareOf(b.node) ?? 0) >= 0.05, matched: matchedSet.has(b.node.id), noShare: shares.basis === "cost" ? reason(b.node) : null, selected: b.node.id === selected, mark: marks?.get(b.node.id), tint: tints?.get(b.node.id), insights: flagged.get(b.node.id), onSelect: () => select(b.node.id) }, b.node.id));
                                    }), overlay && boxes.map((b) => _jsx("span", { children: overlay(b.node, { x: px(b.x), y: py(b.y), w: CARD_W, h: CARD_H }) }, `overlay-${b.node.id}`)), folds.map((f) => (_jsxs("button", { type: "button", className: "fold-pill", style: { left: px(f.x) + CARD_W / 2 - 78, top: py(f.y) + CARD_H / 2 - 14 }, title: t("ui.plan_diagram.fold_title"), onClick: () => {
                                            const parent = nodes.find((n) => n.id === f.parent);
                                            if (parent)
                                                setExpanded((prev) => new Set([...prev, ...parent.children.map((c) => drawn(c, total, keep).node.id)]));
                                        }, children: [t("ui.plan_diagram.cheap_operators", { count: f.count }), f.share != null && ` · ${percent(f.share)}`] }, f.id)))] }) }) }), showMinimap && (_jsx(DiagramMinimap, { positions: positions, scroller: scroller, viewport: viewport, zoom: zoom, selected: selected, matched: matchedSet, ratio: (node) => lensValue(node).ratio }))] }), selectedNode && props.showProps !== false && (_jsx(NodeDetails, { plan: plan, estimates: estimates, actual: plan.kind === "actual", node: selectedNode, share: shareOf(selectedNode), subtreeShare: shares.statedSubtree.get(selectedNode.id) ?? null, noShare: shares.basis === "cost" ? reason(selectedNode) : null, insights: flagged.get(selectedNode.id) }))] }));
}
function ZoomControls({ zoom, zoomBy, fit, reset, showMinimap, onToggleMinimap, }) {
    const { t } = useViewer();
    return (_jsxs("span", { className: "zoom", children: [_jsx("button", { type: "button", className: "btn icon ghost", title: t("ui.plan_diagram.zoom_out"), onClick: () => zoomBy(-1), children: _jsx(Minus, { size: 13 }) }), _jsxs("span", { className: "zoom-level", children: [Math.round(zoom * 100), "%"] }), _jsx("button", { type: "button", className: "btn icon ghost", title: t("ui.plan_diagram.zoom_in"), onClick: () => zoomBy(1), children: _jsx(Plus, { size: 13 }) }), _jsx("button", { type: "button", className: "btn icon ghost", title: t("ui.plan_diagram.fit"), onClick: fit, children: _jsx(Scan, { size: 13 }) }), _jsx("button", { type: "button", className: "btn icon ghost", title: t("ui.plan_diagram.actual_size"), onClick: reset, children: _jsx(Maximize2, { size: 12 }) }), onToggleMinimap && (_jsx("button", { type: "button", className: `btn icon ghost ${showMinimap ? "on" : ""}`, "aria-pressed": showMinimap, title: t("ui.plan_diagram.minimap_toggle"), onClick: onToggleMinimap, children: _jsx(MapIcon, { size: 12 }) }))] }));
}
function PlanCard(props) {
    const { duration, predicateLabel, rows, t } = useViewer();
    const { plan, node, x, y, hot, hottest, matched, selected, mark, insights, tint, ownMs, estimates, onSelect, noShare, badgeText } = props;
    const share = props.share ?? 0;
    const mis = node.warnings.includes("misestimate") ? misestimate(plan, node) : null;
    const table = node.object?.split(".").pop();
    const worst = insights?.[0];
    const tip = [
        node.op,
        node.predicate ? predicateLabel("filter", node.predicate) : node.seek_predicate ? predicateLabel("seek", node.seek_predicate) : "",
        estimates && props.share == null ? noShare ?? "" : "",
        ...(insights ?? []).map((i) => `• ${i.title}`),
    ]
        .filter(Boolean)
        .join("\n");
    return (_jsxs("button", { type: "button", "data-node": node.id, "aria-pressed": selected, "data-tint": tint, className: `plan-card ${selected ? "sel" : ""} ${hot ? "hot" : ""} ${matched ? "match" : ""} ${mark ? `mark-${mark}` : ""} ${worst ? `flag-${worst.severity}` : ""}`, style: {
            left: x,
            top: y,
            width: CARD_W,
            height: CARD_H,
            ["--heat"]: heat(share),
            ["--share"]: `${Math.max(share > 0 ? 3 : 0, Math.min(100, share * 100))}%`,
        }, onClick: onSelect, title: tip, "aria-label": [
            table ? t("ui.plan_diagram.card_on", { operator: node.op, table }) : node.op,
            estimates && badgeText != null ? t("ui.plan_diagram.card_share", { share: badgeText }) : "",
            worst ? t("ui.plan_diagram.card_issues", { count: insights.length }) : "",
        ]
            .filter(Boolean)
            .join(", "), children: [_jsxs("span", { className: "pc-top", children: [_jsx("span", { className: "pc-icon", children: _jsx(OpIcon, { node: node, size: 14 }) }), _jsx("span", { className: `pc-op ${compactOp(node.op).length > 13 ? "long" : ""}`, title: node.op, children: compactOp(node.op) }), estimates && (_jsxs("span", { className: "pc-share", children: [hottest && _jsx(Flame, { size: 11, color: "var(--heat-4)" }), badgeText ?? "-"] }))] }), _jsx("span", { className: "pc-obj mono", children: table ? `${table}${node.index ? ` · ${node.index}` : ""}` : node.detail ?? "\u00a0" }), _jsxs("span", { className: "pc-rows", children: [node.act_rows != null ? (_jsxs(_Fragment, { children: [rows(estRowsForRuns(plan, node)), " \u2192 ", _jsx("b", { children: rows(node.act_rows) }), mis != null && _jsxs("span", { className: "mis", children: ["\u00D7", rows(Math.abs(mis))] })] })) : estimates && !node.facts.estimated_rows_unavailable ? (_jsx(_Fragment, { children: t("ui.plan_diagram.estimated_rows", { rows: rows(estRows(plan, node)) }) })) : (node.seek_predicate && (_jsx("span", { className: "muted mono pc-seek", title: node.seek_predicate, children: node.seek_predicate }))), (ownMs ?? node.act_time_ms) != null && _jsxs("span", { className: "muted", children: [" \u00B7 ", duration(ownMs ?? node.act_time_ms)] }), node.warnings.length > 0 && !worst && _jsx(TriangleAlert, { size: 11, color: "var(--medium-text)", style: { marginLeft: 3 } }), mark && _jsx("span", { className: `pc-mark ${mark}`, children: t(MARK_LABEL[mark]) })] }), worst && (_jsx("span", { className: `pc-flag ${worst.severity}`, title: insights.map((i) => i.title).join("\n"), children: insights.length }))] }));
}
