import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { DEFAULT_LOCALE } from "./defaults.js";
import { numberFormats, timeFormats } from "./format.js";
import { englishMessage, translatedElements } from "./messages.js";
import { planPresentation } from "./plan.js";
async function copy(handler, text, message) {
    try {
        if (handler)
            return (await handler(text, message)) !== false;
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
function viewerFor({ i18n, clipboard }, language) {
    const t = (key, args = {}) => i18n ? i18n.t(key, args) : englishMessage(key, args);
    const numbers = numberFormats(t, () => i18n?.locale() ?? DEFAULT_LOCALE);
    return Object.freeze({
        t,
        tx: (key, args, elements) => translatedElements(t, key, args, elements),
        copyAndTell: (text, message) => copy(clipboard, text, message),
        ...numbers,
        ...timeFormats(t, numbers.digits, () => language),
        ...planPresentation(t),
    });
}
const english = () => "en";
const noSubscription = () => () => { };
const browserHost = Object.freeze({ i18n: null, clipboard: null });
export const defaultViewer = viewerFor(browserHost, english());
export const { comparisonCost, findingNoShareReason, noShareReason, planKindLabel, planShares, predicateLabel, sharesNote } = defaultViewer;
const PlanViewerHostContext = createContext({ host: browserHost, viewer: defaultViewer });
export function PlanViewerHostProvider(props) {
    const parent = usePlanViewerHost();
    const { i18n = parent.i18n, clipboard = parent.clipboard, children } = props;
    const snapshot = i18n?.language ?? english;
    // An inherited adapter already publishes language changes through the parent context.
    const subscribe = i18n === parent.i18n ? noSubscription : i18n?.subscribe ?? noSubscription;
    const language = useSyncExternalStore(subscribe, snapshot, snapshot);
    const scope = useMemo(() => {
        const host = Object.freeze({ i18n, clipboard });
        return { host, viewer: viewerFor(host, language) };
    }, [i18n, clipboard, language]);
    return _jsx(PlanViewerHostContext.Provider, { value: scope, children: children });
}
export function usePlanViewerHost() {
    return useContext(PlanViewerHostContext).host;
}
export function useViewer() {
    return useContext(PlanViewerHostContext).viewer;
}
