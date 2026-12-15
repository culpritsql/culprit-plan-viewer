import type { Plan, PlanDiff, PlanNode, Scenario } from "./types.js";
export type DiffTab = "changes" | "why" | "props";
export type DiffShortcuts = Record<DiffTab | "step", string>;
type DetailsProps = {
    diff: PlanDiff;
    tab: DiffTab;
    setTab: (tab: DiffTab) => void;
    active: number | null;
    pickChange: (index: number) => void;
    pickScenario: (scenario: Scenario) => void;
    a: Plan;
    b: Plan;
    nodeA: PlanNode | null;
    nodeB: PlanNode | null;
    names: [string, string];
    shortcuts?: DiffShortcuts;
};
export declare function PlanDiffDetails({ diff, tab, setTab, active, pickChange, pickScenario, a, b, nodeA, nodeB, names, shortcuts }: DetailsProps): import("react").JSX.Element;
export {};
