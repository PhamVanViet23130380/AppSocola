import { useSyncExternalStore } from "react";
import { getBehavior, subscribeBehavior } from "../api/behaviorApi";

export default function useBehavior() {
    return useSyncExternalStore(subscribeBehavior, getBehavior);
}
