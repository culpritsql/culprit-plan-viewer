import type { KeyboardEvent } from "react";
export declare function tabListKeys(e: KeyboardEvent<HTMLElement>): void;
export declare function rememberedChoice<T extends string>(key: string, fallback: T, allowed: readonly T[]): T;
export declare function remember(key: string, value: string | null): void;
