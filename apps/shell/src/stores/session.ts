import { reactive } from "vue";
import { createAuthClient, type SessionResponse, type TokenPair } from "@shared/auth-client";
import type { NotificationItem, ShellBridge, ShellContext, Theme, Locale } from "@shared/bridge";
import { API_BASE_URL } from "../services/config";

const ACCESS_TOKEN_KEY = "shell_access_token";
const REFRESH_TOKEN_KEY = "shell_refresh_token";

const defaultContext: ShellContext = {
  userProfile: null,
  activeOrg: null,
  rolePermissions: [],
  theme: "light",
  locale: "id-ID",
  notification: [],
  featureFlags: {
    nuxtFeature: true,
    vueFeature: true,
    reactFeature: true
  }
};

const subscribers = new Set<(context: ShellContext) => void>();

const tokenStore = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  getRefreshToken: () => localStorage.getItem(REFRESH_TOKEN_KEY),
  setTokens: (tokens: TokenPair) => {
    localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
    localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  },
  clearTokens: () => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
};

const authClient = createAuthClient(API_BASE_URL, tokenStore);

export const sessionState = reactive({
  context: { ...defaultContext } as ShellContext,
  isAuthenticated: false,
  isBootstrapped: false
});

const notifyContextChanged = () => {
  subscribers.forEach((subscriber) => subscriber(sessionState.context));
};

const setSessionContext = (session: SessionResponse) => {
  sessionState.context = {
    ...sessionState.context,
    userProfile: session.userProfile,
    activeOrg: session.activeOrg,
    rolePermissions: session.rolePermissions,
    theme: session.theme,
    locale: session.locale,
    featureFlags: session.featureFlags
  };
  sessionState.isAuthenticated = true;
  notifyContextChanged();
};

export const addNotification = (type: NotificationItem["type"], message: string) => {
  sessionState.context = {
    ...sessionState.context,
    notification: [
      {
        id: crypto.randomUUID(),
        type,
        message,
        createdAt: new Date().toISOString()
      },
      ...sessionState.context.notification
    ].slice(0, 12)
  };
  notifyContextChanged();
};

export const setTheme = (theme: Theme) => {
  sessionState.context = {
    ...sessionState.context,
    theme
  };
  notifyContextChanged();
};

export const setLocale = (locale: Locale) => {
  sessionState.context = {
    ...sessionState.context,
    locale
  };
  notifyContextChanged();
};

export const login = async (email: string, password: string) => {
  const result = await authClient.login(email, password);
  tokenStore.setTokens(result);
  setSessionContext(result.session);
};

export const register = async (name: string, email: string, password: string) => {
  const result = await authClient.register(name, email, password);
  tokenStore.setTokens(result);
  setSessionContext(result.session);
};

export const logout = () => {
  tokenStore.clearTokens();
  sessionState.context = { ...defaultContext };
  sessionState.isAuthenticated = false;
  notifyContextChanged();
};

export const checkSession = async () => {
  try {
    const hasToken = Boolean(tokenStore.getAccessToken() || tokenStore.getRefreshToken());
    if (!hasToken) {
      sessionState.isAuthenticated = false;
      return false;
    }

    const session = await authClient.getSession().catch(async () => {
      await authClient.refresh();
      return authClient.getSession();
    });

    setSessionContext(session);
    return true;
  } catch {
    logout();
    return false;
  } finally {
    sessionState.isBootstrapped = true;
  }
};

export const bootstrapSession = () => {
  if (!sessionState.isBootstrapped) {
    checkSession();
  }
};

export const createShellBridge = (): ShellBridge => ({
  getContext: () => sessionState.context,
  onContextChanged: (subscriber) => {
    subscribers.add(subscriber);
    subscriber(sessionState.context);
    return () => {
      subscribers.delete(subscriber);
    };
  },
  emitEvent: () => {
    // Will be replaced by shell when router is ready.
  },
  request: async (path, init) => {
    try {
      return await authClient.authFetch(path, init);
    } catch (error) {
      const message = (error as Error).message.toLowerCase();
      if (message.includes("invalid refresh token") || message.includes("missing access token")) {
        sessionState.isAuthenticated = false;
      }
      throw error;
    }
  }
});

export const authRequest = <T>(path: string, init?: RequestInit) => authClient.authFetch<T>(path, init);
