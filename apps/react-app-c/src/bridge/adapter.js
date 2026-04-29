const emptyContext = {
    userProfile: null,
    activeOrg: null,
    rolePermissions: [],
    theme: "light",
    locale: "id-ID",
    notification: [],
    featureFlags: {}
};
let context = { ...emptyContext };
let bridge = null;
let cleanup = null;
const listeners = new Set();
const notify = () => {
    listeners.forEach((listener) => listener());
};
export const initBridge = (props) => {
    bridge = props?.bridge || window.__SHELL_BRIDGE__ || null;
    cleanup?.();
    cleanup = null;
    if (!bridge) {
        context = { ...emptyContext };
        notify();
        return;
    }
    cleanup = bridge.onContextChanged((next) => {
        context = next;
        notify();
    });
};
export const destroyBridge = () => {
    cleanup?.();
    cleanup = null;
};
export const getBridge = () => bridge;
export const getContextSnapshot = () => context;
export const subscribeContext = (listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
};
