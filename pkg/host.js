import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { DEFAULT_LOCALE } from "./defaults.js";
import { numberFormats, timeFormats } from "./format.js";
import { englishMessage, translatedElements } from "./messages.js";
import { planPresentation } from "./plan.js";
// The legacy single-host API is also the fallback for a tree without a provider.
const fallback = {};
export function bindPlanViewerI18n(adapter) {
    fallback.i18n = adapter;
}
export function bindPlanViewerClipboard(handler) {
    fallback.clipboard = handler;
}
async function copy(handler, text, message) {
    if (handler)
        return (await handler(text, message)) !== false;
    try {
        const clipboard = globalThis.navigator?.clipboard;
        if (!clipboard)
            return false;
        await clipboard.writeText(text);
        return true;
    }
    catch {
        return false;
    }
}
function viewerFor(host, language) {
    const t = (key, args = {}) => host.i18n ? host.i18n.t(key, args) : englishMessage(key, args);
    const numbers = numberFormats(t, () => host.i18n?.locale() ?? DEFAULT_LOCALE);
    return {
        t,
        tx: (key, args, elements) => translatedElements(t, key, args, elements),
        copyAndTell: (text, message) => copy(host.clipboard, text, message),
        ...numbers,
        ...timeFormats(t, numbers.digits, () => language ?? host.i18n?.language() ?? "en"),
        ...planPresentation(t),
    };
}
// Non-React package helpers have no tree. They continue to read the current single-host binding.
export const defaultViewer = viewerFor(fallback);
export const { comparisonCost, findingNoShareReason, noShareReason, planKindLabel, planShares, predicateLabel, sharesNote } = defaultViewer;
const PlanViewerHostContext = createContext(null);
const noSubscription = () => () => { };
const english = () => "en";
/** Only the provider subscribes to its host. Standalone components subscribe to the global fallback. */
function useServices({ i18n, clipboard }, inherited) {
    const adapter = inherited ? null : i18n;
    const snapshot = adapter?.language ?? english;
    const language = useSyncExternalStore(adapter?.subscribe ?? noSubscription, snapshot, snapshot);
    return useMemo(() => inherited ?? viewerFor({ i18n, clipboard }, language), [inherited, i18n, clipboard, language]);
}
export function PlanViewerHostProvider({ i18n, clipboard, children, }) {
    const parent = usePlanViewerHost();
    const host = {
        i18n: i18n === undefined ? parent.i18n : i18n,
        clipboard: clipboard === undefined ? parent.clipboard : clipboard,
    };
    const viewer = useServices(host);
    const scope = useMemo(() => ({ host, viewer }), [host.i18n, host.clipboard, viewer]);
    return _jsx(PlanViewerHostContext.Provider, { value: scope, children: children });
}
export function usePlanViewerHost() {
    const scope = useContext(PlanViewerHostContext);
    const { i18n = null, clipboard = null } = scope?.host ?? fallback;
    return { i18n, clipboard };
}
export function useViewer() {
    const scope = useContext(PlanViewerHostContext);
    return useServices(fallback, scope?.viewer);
}
