import type { Plan } from "../../types.js";
import type { DocdbMetrics } from "./types.js";
/** Only a tagged native payload can supply per-execution or per-loop storage work. */
export declare function PlanStorage({ plan, nodeId }: {
    plan?: Plan;
    nodeId?: number;
}): import("react").JSX.Element | null;
/** Native storage entries and RPCs retain their units; they are never PostgreSQL pages or CPU utilization. */
export declare function DocdbWork({ metrics, basis, runs }: {
    metrics?: DocdbMetrics | null;
    basis: "execution" | "loop" | "workload";
    runs?: number;
}): import("react").JSX.Element | null;
