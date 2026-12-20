const TAB_MOVES = {
    ArrowRight: (at, last) => (at === last ? 0 : at + 1),
    ArrowLeft: (at, last) => (at === 0 ? last : at - 1),
    Home: () => 0,
    End: (_, last) => last,
};
export function tabListKeys(e) {
    const tabs = [...e.currentTarget.querySelectorAll('[role="tab"]:not(:disabled)')];
    const at = tabs.findIndex((tab) => tab.contains(document.activeElement));
    const move = TAB_MOVES[e.key];
    if (at < 0 || !move)
        return;
    e.preventDefault();
    e.stopPropagation();
    const next = tabs[move(at, tabs.length - 1)];
    next?.focus();
    next?.click();
}
export function rememberedChoice(key, fallback, allowed) {
    try {
        const val = globalThis.localStorage?.getItem(key) ?? null;
        return val !== null && allowed.includes(val) ? val : fallback;
    }
    catch {
        return fallback;
    }
}
export function remember(key, value) {
    try {
        if (value === null)
            globalThis.localStorage?.removeItem(key);
        else
            globalThis.localStorage?.setItem(key, value);
    }
    catch { }
}
