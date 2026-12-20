import type { Translate } from "./messages.js";
import type { ViewerLocaleMeta } from "./defaults.js";
export declare function numberFormats(t: Translate, locale: () => ViewerLocaleMeta): {
    count: (value: number | null | undefined) => string;
    rowCount: (value: number | null | undefined) => string;
    percent: (ratio: number | null | undefined) => string;
    digits: (text: string) => string;
    dataSize: (value: number, unit: "bytes" | "kb") => string;
    exact: (value: number | null) => string;
    planCost: (value: number) => string;
    comparisonCost: (value: number) => string;
    comparisonRatio: (value: number) => string;
    cost: (value: number) => string;
    rows: (value: number | null) => string;
    propValue: (value: string) => string;
};
export declare function timeFormats(t: Translate, digits: (text: string) => string, language: () => string): {
    dateLocale: () => string;
    duration: (ms: number | null | undefined) => string;
    when: (iso: string | null | undefined, now?: Date) => {
        short: string;
        full: string;
    };
};
