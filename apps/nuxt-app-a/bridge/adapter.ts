import type { ShellBridge, ShellContext } from "@shared/bridge";

const emptyContext: ShellContext = {
  userProfile: null,
  activeOrg: null,
  rolePermissions: [],
  theme: "light",
  locale: "id-ID",
  notification: [],
  featureFlags: {}
};

let bridge: ShellBridge | null = null;
let cleanup: null | (() => void) = null;

export const useBridgeContext = () => useState<ShellContext>("bridge-context", () => ({ ...emptyContext }));

export const initBridge = (props?: Record<string, unknown>) => {
  bridge = (props?.bridge as ShellBridge) || window.__SHELL_BRIDGE__ || null;

  cleanup?.();
  cleanup = null;

  const context = useBridgeContext();

  if (!bridge) {
    context.value = { ...emptyContext };
    return;
  }

  cleanup = bridge.onContextChanged((next) => {
    context.value = next;
  });
};

export const destroyBridge = () => {
  cleanup?.();
  cleanup = null;
};

export const getBridge = () => bridge;
