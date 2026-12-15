import { type PlanQueryIdentity } from "./host.js";
import { type Mark } from "./PlanDiagram.js";
import type { Plan, PlanDiff } from "./types.js";
export type PlanDiffLook = "diagram" | "tree";
declare function annotations(): {
    marks: Map<number, Mark>;
    tints: Map<number, number>;
    matches: Map<number, number>;
};
export declare function comparisonSides(diff: PlanDiff | null): {
    a: {
        marks: Map<number, Mark>;
        tints: Map<number, number>;
        matches: Map<number, number>;
    };
    b: {
        marks: Map<number, Mark>;
        tints: Map<number, number>;
        matches: Map<number, number>;
    };
};
type ViewControls = {
    look: PlanDiffLook;
    setLook: (look: PlanDiffLook) => void;
    sync: boolean;
    setSync: (sync: boolean) => void;
};
type Side = {
    name: string;
    plan: Plan;
    query?: PlanQueryIdentity | null;
    annotations: ReturnType<typeof annotations>;
    selected: number | null;
    onSelect: (id: number) => void;
};
export declare function PlanDiffSides({ a, b, ...controls }: {
    a: Side;
    b: Side;
} & ViewControls): import("react").JSX.Element;
export {};
