import { Fragment as _Fragment, jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { DEFAULT_ENGINES } from "./defaults.js";
import { useViewer } from "./host.js";
const MAX_VISIBLE_WORKERS = 8;
const MIN_WORKER_BAR_PERCENT = 3;
function positive(value) {
    return value != null && value > 0 ? value : null;
}
/** Zero is an observation for reads, times and WAL. Space and spill rows describe positive usage. */
function ioMeasurements({ facts, runtime }) {
    return {
        logicalReads: runtime?.logical_reads,
        physicalReads: runtime?.physical_reads,
        spillPages: positive(runtime?.spill_pages),
        cpuMs: runtime?.cpu_ms,
        heapFetches: positive(facts.heap_fetches),
        sortSpaceKb: positive(facts.sort_space_kb),
        diskUsageKb: positive(facts.disk_usage_kb),
        readMs: facts.io_read_ms,
        writeMs: facts.io_write_ms,
        walBytes: facts.wal_bytes,
        executionMode: facts.actual_execution_mode,
    };
}
function formatPages({ dataSize, exact }, pages, engine) {
    const base = exact(pages);
    const sizeKb = engine ? DEFAULT_ENGINES[engine]?.page_size_kb : null;
    if (sizeKb == null || pages <= 0)
        return base;
    return `${base} (${dataSize(pages * sizeKb, "kb")})`;
}
function cacheSplit({ percent, t }, hitShare) {
    return (_jsxs("div", { className: "nd-split", children: [_jsxs("div", { className: "nd-split-bar", children: [_jsx("span", { className: "hit", style: { width: `${hitShare * 100}%` } }), _jsx("span", { className: "disk", style: { width: `${(1 - hitShare) * 100}%` } })] }), _jsxs("div", { className: "nd-split-legend", children: [_jsxs("span", { children: [_jsx("i", { className: "hit" }), t("ui.node_details.cache_hit_share", { share: percent(hitShare) })] }), _jsxs("span", { children: [_jsx("i", { className: "disk" }), t("ui.node_details.disk_read_share", { share: percent(1 - hitShare) })] })] })] }));
}
function Measurement({ label, children }) {
    return _jsxs(_Fragment, { children: [_jsx("dt", { children: label }), _jsx("dd", { children: children })] });
}
export function NodeIoDetails({ node, engine }) {
    const viewer = useViewer();
    const { dataSize, duration, exact, t } = viewer;
    const io = ioMeasurements(node);
    if (Object.values(io).every((value) => value == null))
        return null;
    const { logicalReads, physicalReads, executionMode } = io;
    const cachedReads = logicalReads != null && physicalReads != null ? Math.max(0, logicalReads - physicalReads) : null;
    return (_jsxs("section", { className: "nd-card", children: [_jsx("h4", { children: t("ui.node_details.io_buffers") }), _jsxs("dl", { children: [logicalReads != null && _jsx(Measurement, { label: t("ui.node_details.logical_reads"), children: formatPages(viewer, logicalReads, engine) }), cachedReads != null && cachedReads > 0 && (_jsx(Measurement, { label: t("ui.node_details.from_cache"), children: formatPages(viewer, cachedReads, engine) })), physicalReads != null && physicalReads > 0 && (_jsx(Measurement, { label: t("ui.node_details.from_disk"), children: formatPages(viewer, physicalReads, engine) })), io.spillPages != null && (_jsx(Measurement, { label: t("ui.node_details.spill_pages"), children: _jsx("span", { className: "nd-ratio bad", children: formatPages(viewer, io.spillPages, engine) }) })), io.sortSpaceKb != null && _jsx(Measurement, { label: t("ui.node_details.sort_memory"), children: dataSize(io.sortSpaceKb, "kb") }), io.diskUsageKb != null && io.sortSpaceKb == null && (_jsx(Measurement, { label: t("ui.node_details.work_memory"), children: dataSize(io.diskUsageKb, "kb") })), io.heapFetches != null && _jsx(Measurement, { label: t("ui.node_details.heap_fetches"), children: exact(io.heapFetches) }), io.cpuMs != null && _jsx(Measurement, { label: t("ui.node_details.cpu_time"), children: duration(io.cpuMs) }), io.readMs != null && _jsx(Measurement, { label: t("ui.node_details.io_read_time"), children: duration(io.readMs) }), io.writeMs != null && _jsx(Measurement, { label: t("ui.node_details.io_write_time"), children: duration(io.writeMs) }), io.walBytes != null && _jsx(Measurement, { label: t("ui.node_details.wal_bytes"), children: dataSize(io.walBytes, "bytes") }), executionMode != null && (_jsx(Measurement, { label: t("ui.node_details.execution_mode"), children: executionMode.kind === "batch"
                            ? t("ui.node_details.mode_batch")
                            : executionMode.kind === "row"
                                ? t("ui.node_details.mode_row")
                                : executionMode.value }))] }), logicalReads != null && logicalReads > 0 && cachedReads != null && cacheSplit(viewer, cachedReads / logicalReads)] }));
}
export function NodeParallelism({ node }) {
    const { t, count } = useViewer();
    const planned = node.facts.workers_planned;
    const launched = node.facts.workers_launched;
    const rows = node.runtime?.thread_rows ?? [];
    if (planned == null && launched == null && rows.length <= 1)
        return null;
    // Keep the scale relative to all workers, including the ones beyond the display limit.
    const maximum = rows.reduce((largest, value) => Math.max(largest, value), 1);
    return (_jsxs("section", { className: "nd-card", children: [_jsx("h4", { children: t("ui.node_details.parallelism") }), _jsx("dl", { children: (launched != null || planned != null) && (_jsx(Measurement, { label: t("ui.node_details.workers_launched"), children: launched != null && planned != null
                        ? t("ui.node_details.workers_of_planned", { launched: String(launched), planned: String(planned) })
                        : String(launched ?? planned) })) }), rows.length > 1 && (_jsx("div", { className: "nd-workers", children: rows.slice(0, MAX_VISIBLE_WORKERS).map((value, index) => (_jsxs("div", { className: "nd-worker-row", children: [_jsx("span", { className: "muted", children: t("ui.node_details.worker_rows", { worker: String(index + 1) }) }), _jsx("span", { className: "nd-worker-bar", children: _jsx("span", { style: { width: `${Math.max(MIN_WORKER_BAR_PERCENT, (value / maximum) * 100)}%` } }) }), _jsx("span", { className: "num", children: count(value) })] }, index))) }))] }));
}
