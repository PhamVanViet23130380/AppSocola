import { useSyncExternalStore } from "react";
import { getBehavior, subscribeBehavior } from "../data/behavior";

export default function useBehavior() {
    return useSyncExternalStore(subscribeBehavior, getBehavior);
}
