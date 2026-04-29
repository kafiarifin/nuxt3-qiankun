import { useSyncExternalStore } from "react";
import { getContextSnapshot, subscribeContext } from "./bridge/adapter";
export const useShellContext = () => {
    return useSyncExternalStore(subscribeContext, getContextSnapshot, getContextSnapshot);
};
