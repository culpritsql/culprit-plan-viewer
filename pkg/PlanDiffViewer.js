import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import { useViewer } from "./host.js";
import { allNodes } from "./plan.js";
import { PlanDiffDetails } from "./PlanDiffDetails.js";
import { comparisonSides, PlanDiffSides } from "./PlanDiffSides.js";
import { PlanDiffVerdict } from "./PlanDiffVerdict.js";
export { PropsCompare } from "./PlanDiffProperties.js";
function useSelection(a, b, diff) {
    const view = useMemo(() => comparisonSides(diff), [diff]);
    const owner = useMemo(() => Symbol(), [a, b, diff]);
    const [picked, setPicked] = useState();
    const current = picked?.owner === owner ? picked.selection : null;
    const [tab, selectTab] = useState("changes");
    const select = (pair, active = null) => {
        const selection = {
            active,
            a: pair.a ?? (pair.b == null ? null : view.b.matches.get(pair.b) ?? null),
            b: pair.b ?? (pair.a == null ? null : view.a.matches.get(pair.a) ?? null),
        };
        setPicked({ owner, selection });
    };
    const pickChange = (index) => {
        const change = diff?.changes[index];
        if (change)
            select(change, index);
    };
    const showProperties = (pair) => {
        select(pair);
        selectTab("props");
    };
    const step = (direction) => {
        if (!diff?.changes.length)
            return;
        const next = current?.active == null ? 0 : current.active + direction;
        pickChange(Math.max(0, Math.min(diff.changes.length - 1, next)));
    };
    return {
        active: current?.active ?? null, pickA: current?.a ?? null, pickB: current?.b ?? null,
        view, pickChange, select, showProperties, navigation: { tab, selectTab, step },
    };
}
function PlanNames({ names }) {
    return (_jsxs("div", { className: "pv-meta", children: [_jsx("span", { className: "side-badge", children: "A" }), " ", _jsx("b", { children: names[0] }), _jsx("span", { className: "muted", "aria-hidden": true, children: "\u2194" }), _jsx("span", { className: "side-badge", children: "B" }), " ", _jsx("b", { children: names[1] })] }));
}
/** Side-by-side comparison with an optional host toolbar and independent reading controls. */
export function PlanDiffViewer({ a, b, diff, comparisonStatus, nameA, nameB, queryA, queryB, defaultLook = "diagram", defaultSync = true, onLookChange, onSyncChange, toolbarStart, toolbarActions, shortcuts, theme, className, }) {
    const { t } = useViewer();
    const planA = a;
    const planB = b;
    const [look, setLook] = useState(defaultLook);
    const [sync, setSync] = useState(defaultSync);
    const { active, pickA, pickB, view, pickChange, select, showProperties, navigation } = useSelection(planA, planB, diff);
    const labelA = nameA ?? t("ui.plan_compare.plan_a");
    const labelB = nameB ?? t("ui.plan_compare.plan_b");
    const names = labelA === labelB ? [t("ui.plan_compare.plan_a"), t("ui.plan_compare.plan_b")] : [labelA, labelB];
    const toolbar = typeof toolbarStart === "function" ? toolbarStart(navigation) : toolbarStart;
    const pick = look === "diagram" ? showProperties : select;
    return (_jsxs("div", { className: `culprit-pv pv-diff cmp ${className ?? ""}`, "data-theme": theme && theme !== "system" ? theme : undefined, children: [_jsxs("div", { className: "compare-pickers", children: [toolbar ?? _jsx(PlanNames, { names: names }), toolbarActions && _jsxs(_Fragment, { children: [_jsx("span", { className: "spacer" }), toolbarActions] })] }), diff ? (_jsxs(_Fragment, { children: [_jsx(PlanDiffVerdict, { a: planA, b: planB, diff: diff, names: names }), _jsx(PlanDiffDetails, { diff: diff, tab: navigation.tab, setTab: navigation.selectTab, active: active, pickChange: pickChange, pickScenario: showProperties, a: planA, b: planB, names: names, shortcuts: shortcuts, nodeA: pickA == null ? null : allNodes(planA.root).find((n) => n.id === pickA) ?? null, nodeB: pickB == null ? null : allNodes(planB.root).find((n) => n.id === pickB) ?? null })] })) : comparisonStatus, _jsx(PlanDiffSides, { a: { name: labelA, plan: planA, query: queryA, annotations: view.a, selected: pickA, onSelect: (id) => pick({ a: id, b: null }) }, b: { name: labelB, plan: planB, query: queryB, annotations: view.b, selected: pickB, onSelect: (id) => pick({ a: null, b: id }) }, look: look, sync: sync, setLook: (next) => { setLook(next); onLookChange?.(next); }, setSync: (next) => { setSync(next); onSyncChange?.(next); } })] }));
}
