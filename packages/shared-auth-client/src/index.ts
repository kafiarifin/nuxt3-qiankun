import type { ActiveOrg, FeatureFlags, Locale, UserProfile } from "@shared/bridge";

export interface SessionResponse {
  userProfile: UserProfile;
  activeOrg: ActiveOrg;
  rolePermissions: string[];
  theme: "light" | "dark";
  locale: Locale;
  featureFlags: FeatureFlags;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface AuthPayload extends TokenPair {
  session: SessionResponse;
}

export interface TokenStore {
  getAccessToken: () => string | null;
  getRefreshToken: () => string | null;
  setTokens: (tokens: TokenPair) => void;
  clearTokens: () => void;
}

const makeJsonRequest = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(body || `Request failed (${response.status})`);
  }

  return response.json() as Promise<T>;
};

export const createAuthClient = (apiBaseUrl: string, tokenStore: TokenStore) => {
  const login = (email: string, password: string) =>
    makeJsonRequest<AuthPayload>(`${apiBaseUrl}/auth/login`, {
      method: "POST",
      body: JSON.stringify({ email, password })
    });

  const register = (name: string, email: string, password: string) =>
    makeJsonRequest<AuthPayload>(`${apiBaseUrl}/auth/register`, {
      method: "POST",
      body: JSON.stringify({ name, email, password })
    });

  const refresh = async () => {
    const refreshToken = tokenStore.getRefreshToken();
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const data = await makeJsonRequest<TokenPair>(`${apiBaseUrl}/auth/refresh`, {
      method: "POST",
      body: JSON.stringify({ refreshToken })
    });

    tokenStore.setTokens(data);
    return data;
  };

  const getSession = async () => {
    const accessToken = tokenStore.getAccessToken();
    if (!accessToken) {
      throw new Error("No access token available");
    }

    return makeJsonRequest<SessionResponse>(`${apiBaseUrl}/auth/session`, {
      headers: {
        Authorization: `Bearer ${accessToken}`
      }
    });
  };

  const authFetch = async <T>(path: string, init?: RequestInit): Promise<T> => {
    const doFetch = async () => {
      const accessToken = tokenStore.getAccessToken();
      return fetch(`${apiBaseUrl}${path}`, {
        ...init,
        headers: {
          "Content-Type": "application/json",
          Authorization: accessToken ? `Bearer ${accessToken}` : "",
          ...(init?.headers ?? {})
        }
      });
    };

    let response = await doFetch();

    if (response.status === 401) {
      await refresh();
      response = await doFetch();
    }

    if (!response.ok) {
      const body = await response.text();
      throw new Error(body || `Request failed (${response.status})`);
    }

    return response.json() as Promise<T>;
  };

  return {
    login,
    register,
    refresh,
    getSession,
    authFetch
  };
};
