import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ArrowRightLeft, CircleCheck, FileDiff, Flag, Gauge, KeyRound, MemoryStick, Ruler, Split, Variable, } from "lucide-react";
import { useId } from "react";
import { useViewer } from "./host.js";
import { tabListKeys } from "./interactions.js";
import { PropsCompare } from "./PlanDiffProperties.js";
const CHANGE_TONE = {
    access: "warn",
    operator: "warn",
    added: "good",
    removed: "bad",
    cost: "info",
    rows: "info",
    warning: "warn",
};
function changeLabel(t, kind) {
    switch (kind) {
        case "access":
            return t("ui.plan_compare.change.access");
        case "operator":
            return t("ui.plan_compare.change.operator");
        case "added":
            return t("ui.plan_compare.change.added");
        case "removed":
            return t("ui.plan_compare.change.removed");
        case "cost":
            return t("ui.plan_compare.change.cost");
        case "rows":
            return t("ui.plan_compare.change.rows");
        case "warning":
            return t("ui.plan_compare.change.warning");
    }
}
const SCENARIO_ICON = {
    statement: _jsx(FileDiff, { size: 15 }),
    "plan-kind": _jsx(Flag, { size: 15 }),
    estimator: _jsx(Gauge, { size: 15 }),
    parameters: _jsx(Variable, { size: 15 }),
    estimates: _jsx(Ruler, { size: 15 }),
    index: _jsx(KeyRound, { size: 15 }),
    conversion: _jsx(ArrowRightLeft, { size: 15 }),
    parallelism: _jsx(Split, { size: 15 }),
    memory: _jsx(MemoryStick, { size: 15 }),
};
function scenarioLabel(t, kind) {
    switch (kind) {
        case "statement":
            return t("ui.plan_compare.scenario.statement");
        case "plan-kind":
            return t("ui.plan_compare.scenario.plan_kind");
        case "estimator":
            return t("ui.plan_compare.scenario.estimator");
        case "parameters":
            return t("ui.plan_compare.scenario.parameters");
        case "estimates":
            return t("ui.plan_compare.scenario.estimates");
        case "index":
            return t("ui.plan_compare.scenario.index");
        case "conversion":
            return t("ui.plan_compare.scenario.conversion");
        case "parallelism":
            return t("ui.plan_compare.scenario.parallelism");
        case "memory":
            return t("ui.plan_compare.scenario.memory");
    }
}
function Changes({ diff, active, pickChange }) {
    const { t } = useViewer();
    return diff.changes.length === 0 ? (_jsxs("div", { className: "cmp-empty", children: [_jsx(CircleCheck, { size: 18 }), _jsxs("div", { children: [_jsx("b", { children: diff.same_shape ? t("ui.plan_compare.same_steps") : t("ui.plan_compare.minor_steps") }), _jsx("div", { className: "muted", children: t("ui.plan_compare.same_steps_detail") })] })] })) : (_jsx("ul", { className: "cmp-changes", children: diff.changes.map((c, i) => (_jsx("li", { children: _jsxs("button", { type: "button", className: `cmp-change ${active === i ? "on" : ""}`, onClick: () => pickChange(i), children: [_jsx("span", { className: `cmp-tag ${CHANGE_TONE[c.kind]}`, children: changeLabel(t, c.kind) }), _jsxs("span", { className: "cmp-change-text", children: [_jsx("span", { className: "cmp-title", children: c.title }), c.detail && _jsx("span", { className: "cmp-detail", children: c.detail })] })] }) }, i))) }));
}
function Scenarios({ diff, pickScenario }) {
    const { t } = useViewer();
    return diff.scenarios.length === 0 ? (_jsxs("div", { className: "cmp-empty", children: [_jsx(CircleCheck, { size: 18 }), _jsxs("div", { children: [_jsx("b", { children: t("ui.plan_compare.same_conditions") }), _jsx("div", { className: "muted", children: t("ui.plan_compare.same_conditions_detail") })] })] })) : (_jsx("ul", { className: "cmp-scenarios", children: diff.scenarios.map((s, i) => (_jsxs("li", { className: "cmp-scenario", children: [_jsx("span", { className: "cmp-scenario-icon", "aria-hidden": true, children: SCENARIO_ICON[s.kind] }), _jsxs("div", { children: [_jsx("div", { className: "cmp-scenario-kind", children: scenarioLabel(t, s.kind) }), _jsx("div", { className: "cmp-title", children: s.title }), s.detail && _jsx("div", { className: "cmp-detail wrap", children: s.detail }), (s.a != null || s.b != null) && (_jsx("button", { type: "button", className: "link", onClick: () => pickScenario(s), children: t("ui.plan_compare.show_step") }))] })] }, i))) }));
}
function TabButton({ id, tab, label, onPick, count: n, shortcut, panel }) {
    const { count } = useViewer();
    const selected = id === tab;
    return (_jsxs("button", { type: "button", role: "tab", id: `${panel}-${id}`, "aria-controls": panel, "aria-selected": selected, tabIndex: selected ? 0 : -1, className: `cmp-tab ${selected ? "on" : ""}`, onClick: () => onPick(id), title: shortcut && `${label} (${shortcut})`, children: [label, n != null && _jsx("span", { className: "cmp-count", children: count(n) })] }));
}
export function PlanDiffDetails({ diff, tab, setTab, active, pickChange, pickScenario, a, b, nodeA, nodeB, names, shortcuts }) {
    const { t } = useViewer();
    const panel = useId();
    return (_jsxs("section", { className: "cmp-panel", children: [_jsxs("div", { className: "cmp-tabs", role: "tablist", "aria-label": t("ui.plan_compare.details"), onKeyDown: tabListKeys, children: [_jsx(TabButton, { panel: panel, id: "changes", shortcut: shortcuts?.changes, tab: tab, onPick: setTab, label: t("ui.plan_compare.tab.changes"), count: diff.changes.length }), _jsx(TabButton, { panel: panel, id: "why", shortcut: shortcuts?.why, tab: tab, onPick: setTab, label: t("ui.plan_compare.tab.why"), count: diff.scenarios.length }), _jsx(TabButton, { panel: panel, id: "props", shortcut: shortcuts?.props, tab: tab, onPick: setTab, label: t("ui.plan_compare.tab.props") }), shortcuts && tab === "changes" && diff.changes.length > 0 && (_jsxs(_Fragment, { children: [_jsx("span", { className: "spacer" }), _jsx("span", { className: "muted cmp-keys", children: t("ui.plan_compare.step_keys", { keys: shortcuts.step }) })] }))] }), _jsxs("div", { className: "cmp-body", role: "tabpanel", id: panel, "aria-labelledby": `${panel}-${tab}`, children: [tab === "changes" && _jsx(Changes, { diff: diff, active: active, pickChange: pickChange }), tab === "why" && _jsx(Scenarios, { diff: diff, pickScenario: pickScenario }), tab === "props" && _jsx(PropsCompare, { a: nodeA, b: nodeB, planA: a, planB: b, names: names })] })] }));
}
