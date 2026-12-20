import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChartColumn, ChevronDown, CircleCheck, Copy, Cpu, Crosshair, KeyRound, ListChecks, MemoryStick, Server, SquareCode, } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { key } from "./messages.js";
import { useViewer } from "./host.js";
import { bySeverity, canPlanEstimates, statedInsightShare } from "./plan.js";
import { Prose } from "./Prose.js";
import { Sql } from "./Sql.js";
const AREA = {
    index: { icon: KeyRound, label: key("ui.plan_insights.area.index") },
    query: { icon: SquareCode, label: key("ui.plan_insights.area.query") },
    statistics: { icon: ChartColumn, label: key("ui.plan_insights.area.statistics") },
    memory: { icon: MemoryStick, label: key("ui.plan_insights.area.memory") },
    parallelism: { icon: Cpu, label: key("ui.plan_insights.area.parallelism") },
    server: { icon: Server, label: key("ui.plan_insights.area.server") },
};
const SEVERITY_LABEL = {
    high: key("ui.plan_insights.severity.high"),
    medium: key("ui.plan_insights.severity.medium"),
    low: key("ui.plan_insights.severity.low"),
};
const SEVERITY_COUNT = {
    high: key("ui.plan_insights.count.high"),
    medium: key("ui.plan_insights.count.medium"),
    low: key("ui.plan_insights.count.low"),
};
const shareOf = (plan, i) => canPlanEstimates(plan.engine) || plan.kind === "actual" ? statedInsightShare(plan, i) : null;
const SHOWN = 4;
const insightMarkdown = ({ t, percent }, i, share) => {
    const severity = t(SEVERITY_LABEL[i.severity]);
    const area = t(AREA[i.area].label);
    return [
        share != null
            ? t("ui.plan_insights.md.heading_share", { severity, area, title: i.title, share: percent(share) })
            : t("ui.plan_insights.md.heading", { severity, area, title: i.title }),
        "",
        i.detail,
        "",
        t("ui.plan_insights.md.fix", { fix: i.fix }),
        ...(i.fix_sql ? ["", "```sql", i.fix_sql, "```"] : []),
        "",
        t("ui.plan_insights.md.verify", { verify: i.verify }),
    ].join("\n");
};
const insightsMarkdown = (viewer, plan, items) => {
    const { t } = viewer;
    return [
        t("ui.plan_insights.md.title"),
        ...(plan.statement ? [t("ui.plan_insights.md.statement"), ["```sql", plan.statement.trim(), "```"].join("\n")] : []),
        ...items.map((i, n) => `### ${n + 1}. ${insightMarkdown(viewer, i, shareOf(plan, i))}`),
    ].join("\n\n");
};
function InsightCounts({ counts }) {
    const { t } = useViewer();
    return (_jsx("span", { className: "ins-counts", children: ["high", "medium", "low"]
            .filter((s) => counts[s] > 0)
            .map((s) => (_jsxs("span", { className: `ins-count ${s}`, children: [_jsx("i", {}), t(SEVERITY_COUNT[s], { n: counts[s], count: String(counts[s]) })] }, s))) }));
}
/** One finding: a row naming it and its share of the plan, opening into what it means, the fix and how to verify it. */
function InsightItem({ plan, insight: i, expanded, related, onToggle, onSelectNode, onStep }) {
    const viewer = useViewer();
    const { copyAndTell, percent, t } = viewer;
    const area = AREA[i.area];
    const Icon = area.icon;
    const share = shareOf(plan, i);
    return (_jsxs("div", { role: "listitem", className: `ins ${i.severity} ${expanded ? "open" : ""} ${related ? "related" : ""}`, children: [_jsxs("button", { type: "button", className: "ins-row", "aria-current": related || undefined, "aria-expanded": expanded, onClick: () => {
                    onToggle();
                    if (i.nodes[0] != null)
                        onSelectNode(i.nodes[0]);
                }, onKeyDown: (e) => {
                    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                        e.preventDefault();
                        onStep(e.key === "ArrowDown" ? 1 : -1);
                    }
                    else if (e.key === "Escape" && expanded) {
                        e.preventDefault();
                        onToggle();
                    }
                }, children: [_jsx("span", { className: "ins-sev", title: t("ui.plan_insights.severity_title", { severity: i.severity }) }), _jsx("span", { className: "ins-area", title: t(area.label), children: _jsx(Icon, { size: 13 }) }), _jsx("span", { className: "ins-title", children: i.title }), share != null && (_jsxs("span", { className: "ins-impact", title: t("ui.plan_insights.share_title"), children: [_jsx("span", { className: "ins-bar", children: _jsx("span", { style: { width: `${Math.max(4, Math.min(100, share * 100))}%` } }) }), percent(share)] })), _jsx(ChevronDown, { size: 14, className: "ins-chev" })] }), expanded && (_jsxs("div", { className: "ins-body", children: [_jsx("p", { className: "ins-detail", children: _jsx(Prose, { text: i.detail }) }), _jsxs("div", { className: "ins-block", children: [_jsx("div", { className: "ins-block-label", children: t("ui.plan_insights.fix") }), _jsx("p", { children: _jsx(Prose, { text: i.fix }) }), i.fix_sql && (_jsxs("div", { className: "ins-sql", children: [_jsx(Sql, { text: i.fix_sql }), _jsxs("button", { type: "button", className: "btn ghost small ins-copy", onClick: () => copyAndTell(i.fix_sql, t("ui.plan_insights.fix_copied")), title: t("ui.plan_insights.copy_fix_title"), children: [_jsx(Copy, { size: 12 }), " ", t("ui.common.copy")] })] }))] }), _jsxs("div", { className: "ins-block", children: [_jsx("div", { className: "ins-block-label", children: t("ui.plan_insights.verify") }), _jsx("p", { children: i.verify })] }), _jsxs("div", { className: "ins-actions", children: [i.nodes[0] != null && (_jsxs("button", { type: "button", className: "btn ghost small", onClick: () => onSelectNode(i.nodes[0]), children: [_jsx(Crosshair, { size: 12 }), " ", t("ui.plan_insights.show_operator")] })), _jsxs("button", { type: "button", className: "btn ghost small", onClick: () => copyAndTell(insightMarkdown(viewer, i, share), t("ui.plan_insights.copied_one")), title: t("ui.plan_insights.copy_one_title"), children: [_jsx(Copy, { size: 12 }), " ", t("ui.plan_insights.copy_one")] })] })] }))] }));
}
/**
 * What the plan's rules found, most important first: one line (the counts and the top finding) that opens into the
 * list with each fix. The assessment's caveats belong to the plan's header line, not here.
 */
export function PlanInsights({ plan, selectedNode, onSelectNode }) {
    const viewer = useViewer();
    const { copyAndTell, t } = viewer;
    const items = useMemo(() => [...(plan.insights?.items ?? [])].sort(bySeverity), [plan]);
    const [open, setOpen] = useState(null);
    const [all, setAll] = useState(false);
    const [listOpen, setListOpen] = useState(false);
    const list = useRef(null);
    const counts = useMemo(() => {
        const c = { high: 0, medium: 0, low: 0 };
        items.forEach((i) => (c[i.severity] += 1));
        return c;
    }, [items]);
    useEffect(() => {
        if (selectedNode == null)
            return;
        const index = items.findIndex((i) => i.nodes.includes(selectedNode));
        if (index >= SHOWN)
            setAll(true);
    }, [selectedNode, items]);
    if (!plan.insights)
        return null;
    if (items.length === 0) {
        return (_jsxs("div", { className: "culprit-pv insights ins-strip empty-insights", children: [_jsx(CircleCheck, { size: 14, className: "ok" }), _jsx("span", { className: "ins-empty-title", children: t("ui.plan_insights.none") })] }));
    }
    const shown = all ? items : items.slice(0, SHOWN);
    const focusRow = (index) => list.current?.querySelectorAll(".ins-row")[index]?.focus();
    return (_jsxs("section", { className: `culprit-pv insights ins-strip ${listOpen ? "open" : ""}`, "aria-label": t("ui.plan_insights.label"), children: [_jsxs("header", { className: "ins-head", children: [_jsxs("button", { type: "button", className: "ins-toggle", "aria-expanded": listOpen, onClick: () => setListOpen((v) => !v), children: [_jsx(ListChecks, { size: 14 }), _jsx("span", { className: "ins-label", children: t("ui.plan_insights.title") }), _jsx(InsightCounts, { counts: counts }), !listOpen && _jsx("span", { className: "ins-top", children: items[0].title }), _jsx(ChevronDown, { size: 14, className: "ins-chev" })] }), listOpen && (_jsxs("button", { type: "button", className: "btn ghost small ins-copy-all", onClick: () => copyAndTell(insightsMarkdown(viewer, plan, items), t("ui.plan_insights.copied_all", { count: items.length })), title: t("ui.plan_insights.copy_all_title"), children: [_jsx(Copy, { size: 12 }), " ", t("ui.common.copy")] }))] }), listOpen && (_jsxs(_Fragment, { children: [_jsx("div", { className: "ins-list", ref: list, role: "list", "aria-label": t("ui.plan_insights.list_label"), children: shown.map((i, index) => (_jsx(InsightItem, { plan: plan, insight: i, expanded: open === index, related: selectedNode != null && i.nodes.includes(selectedNode), onToggle: () => setOpen(open === index ? null : index), onSelectNode: onSelectNode, onStep: (by) => focusRow(Math.min(shown.length - 1, Math.max(0, index + by))) }, `${i.rule}-${i.nodes[0] ?? index}`))) }), items.length > SHOWN && (_jsx("button", { type: "button", className: "ins-more", onClick: () => setAll((v) => !v), children: all ? t("ui.plan_insights.show_fewer") : t("ui.plan_insights.show_more", { count: String(items.length - SHOWN) }) }))] }))] }));
}
