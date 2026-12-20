import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import * as projectedFields from "./engines/properties.js";
import { useViewer } from "./host.js";
const PROJECTED_FIELDS = new Set(Object.values(projectedFields).flat());
const TOOLTIP_THRESHOLD = 80;
function matchingProperties(properties, filter) {
    const query = filter.trim().toLowerCase();
    return Object.entries(properties)
        .filter(([name, value]) => value != null && value !== "" && !PROJECTED_FIELDS.has(name))
        .filter(([name, value]) => !query || name.toLowerCase().includes(query) || value.toLowerCase().includes(query))
        .sort(([a], [b]) => a.localeCompare(b));
}
/** The search follows the selection even through an operator with no raw properties. */
export function NodeProperties({ node }) {
    const { propValue, t } = useViewer();
    const [filter, setFilter] = useState("");
    const properties = useMemo(() => matchingProperties(node.props, filter), [node, filter]);
    if (Object.keys(node.props).length === 0)
        return null;
    return (_jsxs("details", { className: "nd-all", children: [_jsxs("summary", { children: [_jsx(ChevronRight, { size: 13, className: "chev" }), " ", t("ui.node_details.all_properties"), " ", _jsx("span", { className: "muted", children: properties.length })] }), _jsxs("label", { className: "search nd-search", children: [_jsx(Search, { size: 12 }), _jsx("input", { value: filter, placeholder: t("ui.node_details.find_property"), onChange: (e) => setFilter(e.target.value) })] }), _jsx("dl", { className: "nd-props", children: properties.map(([name, value]) => (_jsxs("div", { className: "nd-prop", children: [_jsx("dt", { children: name }), _jsx("dd", { title: value.length > TOOLTIP_THRESHOLD ? value : undefined, children: propValue(value) })] }, name))) })] }));
}
