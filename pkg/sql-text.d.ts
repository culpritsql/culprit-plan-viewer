export type SqlToken = {
    kind: "k" | "s" | "n" | "c" | "p" | "t";
    text: string;
};
export declare function tokenizeSql(sql: string): SqlToken[];
export declare function prettySql(sql: string): string;
