import { type ReactNode } from "react";
/** Mark a catalog key stored in a definition for later translation by the active viewer. */
export declare function key<K extends `${"ui" | "common" | "view"}.${string}`>(id: K): K;
export type MessageArgs = Record<string, string | number>;
export type Translate = (key: string, args?: MessageArgs) => string;
export declare function englishMessage(key: string, args?: MessageArgs): string;
export declare function translatedElements(t: Translate, key: string, args: MessageArgs, elements: Record<string, ReactNode>): ReactNode;
