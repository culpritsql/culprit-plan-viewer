import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link2, Unlink2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useViewer } from "./host.js";
import { planEngineName } from "./plan.js";
import { PlanDiagram } from "./PlanDiagram.js";
import { PlanView } from "./PlanView.js";
const INITIAL_ZOOM = 0.8;
const REGION_COLORS = 6;
function annotations() {
    return { marks: new Map(), tints: new Map(), matches: new Map() };
}
export function comparisonSides(diff) {
    const a = annotations();
    const b = annotations();
    if (diff) {
        for (const match of diff.matches) {
            a.matches.set(match.a, match.b);
            b.matches.set(match.b, match.a);
        }
        diff.regions.forEach((region, index) => {
            const color = index % REGION_COLORS;
            for (const id of region.a)
                a.tints.set(id, color);
            for (const id of region.b)
                b.tints.set(id, color);
        });
        for (const change of diff.changes) {
            if (change.kind !== "access" && change.kind !== "operator")
                continue;
            if (change.a != null)
                a.marks.set(change.a, "changed");
            if (change.b != null)
                b.marks.set(change.b, "changed");
        }
        for (const id of diff.only_a)
            a.marks.set(id, "removed");
        for (const id of diff.only_b)
            b.marks.set(id, "added");
    }
    return { a, b };
}
function CanvasControls({ look, setLook, sync, setSync }) {
    const { t } = useViewer();
    return (_jsxs("div", { className: "cmp-canvas-bar", children: [_jsxs("div", { className: "cmp-canvas-controls", children: [_jsxs("span", { className: "seg", role: "group", "aria-label": t("ui.plan_compare.plan_view"), children: [_jsx("button", { type: "button", "aria-pressed": look === "diagram", className: look === "diagram" ? "on" : "", onClick: () => setLook("diagram"), children: t("ui.plan_compare.diagram") }), _jsx("button", { type: "button", "aria-pressed": look === "tree", className: look === "tree" ? "on" : "", onClick: () => setLook("tree"), children: t("ui.plan_compare.tree") })] }), look === "diagram" && (_jsxs("button", { type: "button", className: `btn ghost cmp-sync ${sync ? "on" : ""}`, "aria-pressed": sync, title: sync ? t("ui.plan_compare.sync_on") : t("ui.plan_compare.sync_off"), onClick: () => setSync(!sync), children: [sync ? _jsx(Link2, { size: 13 }) : _jsx(Unlink2, { size: 13 }), " ", t("ui.plan_compare.sync")] }))] }), look === "diagram" && (_jsxs("div", { className: "cmp-legend", "aria-hidden": true, children: [_jsxs("span", { className: "cmp-key", children: [_jsx("i", { className: "tint" }), " ", t("ui.plan_compare.legend.same")] }), _jsxs("span", { className: "cmp-key", children: [_jsx("i", { className: "changed" }), " ", t("ui.plan_compare.legend.changed")] }), _jsxs("span", { className: "cmp-key", children: [_jsx("i", { className: "only" }), " ", t("ui.plan_compare.legend.only")] })] }))] }));
}
function PlanSide({ label, side, innerRef, look, zoom, setZoom }) {
    const { t } = useViewer();
    const { name, plan, query, selected, onSelect } = side;
    useEffect(() => {
        if (selected == null)
            return;
        const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        const frame = requestAnimationFrame(() => {
            innerRef.current?.querySelector(`[data-node="${selected}"]`)?.scrollIntoView({
                block: "nearest", inline: "center", behavior: reduce ? "auto" : "smooth",
            });
        });
        return () => cancelAnimationFrame(frame);
    }, [innerRef, selected, look]);
    return (_jsxs("div", { className: "compare-side", ref: innerRef, children: [_jsxs("div", { className: "compare-side-head", children: [_jsx("span", { className: "side-badge", children: label }), _jsx("b", { children: name }), _jsx("span", { className: "muted", children: t("ui.plan_compare.side_meta", { engine: planEngineName(plan), kind: plan.kind }) })] }), look === "diagram" ? (_jsx(PlanDiagram, { plan: plan, query: query, marks: side.annotations.marks, tints: side.annotations.tints, selectedId: selected, initialZoom: INITIAL_ZOOM, zoom: zoom, onZoomChange: setZoom, showProps: false, onSelect: onSelect })) : (_jsx(PlanView, { plan: plan, query: query, selectedId: selected, onSelect: onSelect }))] }));
}
function alignScroll(left, right) {
    let pending = null;
    const mirror = (from, to) => () => {
        if (pending !== null)
            return;
        const width = from.scrollWidth - from.clientWidth;
        const height = from.scrollHeight - from.clientHeight;
        to.scrollLeft = width > 0 ? (from.scrollLeft / width) * (to.scrollWidth - to.clientWidth) : 0;
        to.scrollTop = height > 0 ? (from.scrollTop / height) * (to.scrollHeight - to.clientHeight) : 0;
        pending = requestAnimationFrame(() => { pending = null; });
    };
    const toRight = mirror(left, right);
    const toLeft = mirror(right, left);
    left.addEventListener("scroll", toRight, { passive: true });
    right.addEventListener("scroll", toLeft, { passive: true });
    return () => {
        left.removeEventListener("scroll", toRight);
        right.removeEventListener("scroll", toLeft);
        if (pending !== null)
            cancelAnimationFrame(pending);
    };
}
export function PlanDiffSides({ a, b, ...controls }) {
    const { sync, look } = controls;
    const [zoom, setZoom] = useState(INITIAL_ZOOM);
    const left = useRef(null);
    const right = useRef(null);
    useEffect(() => {
        if (!sync || look !== "diagram")
            return;
        const first = left.current?.querySelector(".diagram-scroll");
        const second = right.current?.querySelector(".diagram-scroll");
        if (first && second)
            return alignScroll(first, second);
    }, [sync, look, a.plan, b.plan]);
    const canvas = { look, zoom: sync ? zoom : undefined, setZoom };
    return (_jsxs(_Fragment, { children: [_jsx(CanvasControls, { ...controls }), _jsxs("div", { className: "compare-sides", children: [_jsx(PlanSide, { label: "A", side: a, innerRef: left, ...canvas }), _jsx(PlanSide, { label: "B", side: b, innerRef: right, ...canvas })] })] }));
}
