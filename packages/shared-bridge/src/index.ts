export type Theme = "light" | "dark";
export type Locale = "id-ID" | "en-US";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
}

export interface ActiveOrg {
  id: string;
  name: string;
}

export interface NotificationItem {
  id: string;
  type: "info" | "success" | "warning" | "error";
  message: string;
  createdAt: string;
}

export interface FeatureFlags {
  [key: string]: boolean;
}

export interface ShellContext {
  userProfile: UserProfile | null;
  activeOrg: ActiveOrg | null;
  rolePermissions: string[];
  theme: Theme;
  locale: Locale;
  notification: NotificationItem[];
  featureFlags: FeatureFlags;
}

export type BridgeEvent =
  | {
      type: "NAVIGATE_REQUEST";
      payload: {
        to: string;
      };
    }
  | {
      type: "NOTIFY";
      payload: {
        type: NotificationItem["type"];
        message: string;
      };
    }
  | {
      type: "SESSION_EXPIRED";
      payload?: {
        reason?: string;
      };
    };

export type ContextSubscriber = (context: ShellContext) => void;

export interface ShellBridge {
  getContext: () => ShellContext;
  onContextChanged: (subscriber: ContextSubscriber) => () => void;
  emitEvent: (event: BridgeEvent) => void;
  request: <T>(path: string, init?: RequestInit) => Promise<T>;
}

declare global {
  interface Window {
    __SHELL_BRIDGE__?: ShellBridge;
    __INJECTED_PUBLIC_PATH_BY_QIANKUN__?: string;
    __POWERED_BY_QIANKUN__?: boolean;
  }
}
