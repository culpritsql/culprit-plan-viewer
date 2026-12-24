import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useViewer } from "./host.js";
import { allNodes } from "./plan.js";
function verdictText({ comparisonRatio, t }, { verdict, comparable }) {
    if (!verdict)
        return comparable ? t("ui.plan_compare.verdict.no_costs") : t("ui.plan_compare.verdict.different_engines");
    const { outcome, by_time } = verdict, ratio = comparisonRatio(verdict.factor);
    if (outcome === "worse")
        return by_time ? t("ui.plan_compare.verdict.slower", { ratio }) : t("ui.plan_compare.verdict.costlier", { ratio });
    if (outcome === "better")
        return by_time ? t("ui.plan_compare.verdict.faster", { ratio }) : t("ui.plan_compare.verdict.cheaper", { ratio });
    return t("ui.plan_compare.verdict.same");
}
function Figure({ label, value, tone }) {
    return (_jsxs("div", { className: `cmp-figure ${tone === "worse" || tone === "better" ? tone : ""}`, children: [_jsx("div", { className: "value", children: value }), _jsx("div", { className: "label", title: label, children: label })] }));
}
export function PlanDiffVerdict({ diff, a, b, names }) {
    const viewer = useViewer();
    const { comparisonCost, count, duration, t } = viewer;
    const outcome = diff.verdict?.outcome ?? "same";
    return (_jsxs("section", { className: "cmp-verdict", "aria-live": "polite", children: [_jsxs("p", { className: "cmp-lead", children: [_jsx("span", { className: `cmp-pill ${outcome}`, children: verdictText(viewer, diff) }), diff.headlines[0]] }), diff.headlines.length > 1 && (_jsx("ul", { className: "cmp-more", children: diff.headlines.slice(1).map((h, i) => (_jsx("li", { children: h }, i))) })), _jsxs("div", { className: "cmp-figures", children: [_jsx(Figure, { label: t("ui.plan_compare.figure.cost", { plan: names[0] }), value: diff.cost_a == null ? t("ui.plan_compare.unavailable") : comparisonCost(diff.cost_a) }), _jsx(Figure, { label: t("ui.plan_compare.figure.cost", { plan: names[1] }), value: diff.cost_b == null ? t("ui.plan_compare.unavailable") : comparisonCost(diff.cost_b), tone: outcome }), diff.time_a_ms != null && diff.time_b_ms != null && (_jsxs(_Fragment, { children: [_jsx(Figure, { label: t("ui.plan_compare.figure.time", { plan: names[0] }), value: duration(diff.time_a_ms) }), _jsx(Figure, { label: t("ui.plan_compare.figure.time", { plan: names[1] }), value: duration(diff.time_b_ms), tone: outcome })] })), _jsx(Figure, { label: t("ui.plan_compare.figure.operators"), value: `${count(allNodes(a.root).length)} → ${count(allNodes(b.root).length)}` }), _jsx(Figure, { label: t("ui.plan_compare.figure.regions"), value: count(diff.regions.length) })] })] }));
}
