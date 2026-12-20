import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ChevronRight } from "lucide-react";
import { Fragment } from "react";
import { useViewer } from "../../host.js";
const MAX_PAGE_SERVER_METRICS = 4;
const MAX_PAGE_SERVER_LIMITATIONS = 2;
export function PageServerIoDetails({ operator }) {
    const { t } = useViewer();
    const view = operator?.page_server_io;
    if (!view)
        return null;
    return (_jsxs("details", { className: "nd-all nd-page-server", children: [_jsxs("summary", { children: [_jsx(ChevronRight, { size: 13, className: "chev", "aria-hidden": "true" }), " ", t("view.plan_page_server_io.title")] }), _jsxs("div", { className: "nd-card nd-page-server-body", children: [_jsx("dl", { children: view.metrics.slice(0, MAX_PAGE_SERVER_METRICS).map((metric) => (_jsxs(Fragment, { children: [_jsx("dt", { children: metric.label }), _jsx("dd", { children: metric.text ?? t("view.plan_page_server_io.unknown") })] }, metric.key || metric.label))) }), view.limitations.slice(0, MAX_PAGE_SERVER_LIMITATIONS).map((limitation) => (_jsx("p", { className: "nd-page-server-limit muted", children: limitation }, limitation)))] })] }));
}
