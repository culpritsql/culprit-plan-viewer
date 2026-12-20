import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useViewer } from "./host.js";
import { allNodes } from "./plan.js";
function verdict({ comparisonRatio, t }, diff) {
    const timed = diff.time_a_ms != null && diff.time_b_ms != null && diff.time_a_ms > 0 && diff.time_b_ms > 0;
    const r = timed ? diff.time_b_ms / diff.time_a_ms : diff.cost_ratio;
    if (r == null)
        return { tone: "same", text: diff.comparable ? t("ui.plan_compare.verdict.no_costs") : t("ui.plan_compare.verdict.different_engines") };
    if (r >= 1.25)
        return { tone: "worse", text: timed ? t("ui.plan_compare.verdict.slower", { ratio: comparisonRatio(r) }) : t("ui.plan_compare.verdict.costlier", { ratio: comparisonRatio(r) }) };
    if (r <= 0.8)
        return { tone: "better", text: timed ? t("ui.plan_compare.verdict.faster", { ratio: comparisonRatio(1 / r) }) : t("ui.plan_compare.verdict.cheaper", { ratio: comparisonRatio(1 / r) }) };
    return { tone: "same", text: t("ui.plan_compare.verdict.same") };
}
function Figure({ label, value, tone }) {
    return (_jsxs("div", { className: `cmp-figure ${tone === "worse" || tone === "better" ? tone : ""}`, children: [_jsx("div", { className: "value", children: value }), _jsx("div", { className: "label", title: label, children: label })] }));
}
export function PlanDiffVerdict({ diff, a, b, names }) {
    const viewer = useViewer();
    const { comparisonCost, count, duration, t } = viewer;
    const v = verdict(viewer, diff);
    return (_jsxs("section", { className: "cmp-verdict", "aria-live": "polite", children: [_jsxs("p", { className: "cmp-lead", children: [_jsx("span", { className: `cmp-pill ${v.tone}`, children: v.text }), diff.headlines[0]] }), diff.headlines.length > 1 && (_jsx("ul", { className: "cmp-more", children: diff.headlines.slice(1).map((h, i) => (_jsx("li", { children: h }, i))) })), _jsxs("div", { className: "cmp-figures", children: [_jsx(Figure, { label: t("ui.plan_compare.figure.cost", { plan: names[0] }), value: diff.cost_a == null ? t("ui.plan_compare.unavailable") : comparisonCost(diff.cost_a) }), _jsx(Figure, { label: t("ui.plan_compare.figure.cost", { plan: names[1] }), value: diff.cost_b == null ? t("ui.plan_compare.unavailable") : comparisonCost(diff.cost_b), tone: v.tone }), diff.time_a_ms != null && diff.time_b_ms != null && (_jsxs(_Fragment, { children: [_jsx(Figure, { label: t("ui.plan_compare.figure.time", { plan: names[0] }), value: duration(diff.time_a_ms) }), _jsx(Figure, { label: t("ui.plan_compare.figure.time", { plan: names[1] }), value: duration(diff.time_b_ms), tone: v.tone })] })), _jsx(Figure, { label: t("ui.plan_compare.figure.operators"), value: `${count(allNodes(a.root).length)} → ${count(allNodes(b.root).length)}` }), _jsx(Figure, { label: t("ui.plan_compare.figure.regions"), value: count(diff.regions.length) })] })] }));
}
