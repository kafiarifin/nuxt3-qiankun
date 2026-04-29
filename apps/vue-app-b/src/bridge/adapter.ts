import { reactive } from "vue";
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

export const bridgeState = reactive({
  context: { ...emptyContext } as ShellContext,
  ready: false
});

let bridge: ShellBridge | null = null;
let off: null | (() => void) = null;

export const initBridge = (props?: Record<string, unknown>) => {
  bridge = (props?.bridge as ShellBridge) || window.__SHELL_BRIDGE__ || null;
  if (!bridge) {
    bridgeState.context = { ...emptyContext };
    bridgeState.ready = false;
    return;
  }

  off?.();
  off = bridge.onContextChanged((next) => {
    bridgeState.context = next;
    bridgeState.ready = true;
  });
};

export const getBridge = () => bridge;

export const destroyBridge = () => {
  off?.();
  off = null;
};
