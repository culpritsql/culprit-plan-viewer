import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Info, TriangleAlert } from "lucide-react";
import { useEffect, useRef } from "react";
import { useViewer } from "./host.js";
import { allNodes, canPlanEstimates } from "./plan.js";
/**
 * An ⓘ that opens a short note in place: how a figure was obtained, what it can't say. Keyboard and pointer open it
 * alike; Escape or a click elsewhere closes it.
 */
function InfoTip({ label, children }) {
    const box = useRef(null);
    useEffect(() => {
        const details = box.current;
        if (!details)
            return;
        const close = (event) => {
            if (!details.open)
                return;
            if (event instanceof KeyboardEvent) {
                if (event.key !== "Escape")
                    return;
                details.open = false;
                details.querySelector("summary")?.focus();
                return;
            }
            if (!details.contains(event.target))
                details.open = false;
        };
        document.addEventListener("mousedown", close);
        document.addEventListener("keydown", close);
        return () => {
            document.removeEventListener("mousedown", close);
            document.removeEventListener("keydown", close);
        };
    }, []);
    return (_jsxs("details", { className: "pv-info", ref: box, children: [_jsx("summary", { "aria-label": label, title: label, children: _jsx(Info, { size: 13 }) }), _jsx("div", { className: "pv-info-pop", role: "note", children: children })] }));
}
/**
 * The one line above a plan: what kind of plan it is (with its caveat behind an ⓘ), how many operators and what it
 * costs, then the host's controls on the right. Without a plan (still loading, or none) it keeps the label and controls.
 */
export function PlanHead({ plan, kindLabel, note, actions, }) {
    const { cost, planKindLabel, t } = useViewer();
    const operators = plan ? allNodes(plan.root).length : 0;
    const weighed = plan != null && (canPlanEstimates(plan.engine) || plan.kind === "actual");
    const label = kindLabel ?? (plan ? planKindLabel(plan) : "");
    return (_jsxs("div", { className: "culprit-pv pv-head", children: [_jsxs("span", { className: "pv-kind", children: [_jsx("span", { className: "pv-kind-label", children: label }), note && (_jsx(InfoTip, { label: t("ui.plan_surface.about_plan"), children: _jsx("p", { children: note }) }))] }), plan && (_jsxs("span", { className: "pv-facts", children: [t("ui.common.plan_operators", { count: operators }), weighed && ` · ${plan.facts.estimated_cost_unavailable ? t("ui.common.plan_cost_unavailable") : t("ui.common.plan_cost", { cost: cost(plan.total_cost || plan.root.subtree_cost) })}`] })), plan && plan.warnings.length > 0 && (_jsxs("span", { className: "warn-chip", children: [_jsx(TriangleAlert, { size: 11 }), " ", t("ui.plan_diagram.plan_warnings", { count: plan.warnings.length })] })), _jsx("span", { className: "spacer" }), actions && _jsx("span", { className: "pv-head-actions", children: actions })] }));
}
