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

let context: ShellContext = { ...emptyContext };
let bridge: ShellBridge | null = null;
let cleanup: null | (() => void) = null;

const listeners = new Set<() => void>();

const notify = () => {
  listeners.forEach((listener) => listener());
};

export const initBridge = (props?: Record<string, unknown>) => {
  bridge = (props?.bridge as ShellBridge) || window.__SHELL_BRIDGE__ || null;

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

export const subscribeContext = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
