import cors from "cors";
import express, { type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { v4 as uuidv4 } from "uuid";

const app = express();
const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || "qiankun_dummy_secret";
const ACCESS_TOKEN_TTL = "15m";
const REFRESH_TOKEN_TTL_MS = 1000 * 60 * 60 * 24;

app.use(
  cors({
    origin: [
      "http://localhost:3000",
      "http://localhost:3101",
      "http://localhost:3102",
      "http://localhost:3103"
    ],
    credentials: true
  })
);
app.use(express.json());

type Theme = "light" | "dark";
type Locale = "id-ID" | "en-US";

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  orgId: string;
  orgName: string;
  rolePermissions: string[];
  theme: Theme;
  locale: Locale;
  featureFlags: Record<string, boolean>;
}

interface RefreshTokenRow {
  userId: string;
  expiresAt: number;
}

const usersByEmail = new Map<string, User>();
const usersById = new Map<string, User>();
const refreshTokens = new Map<string, RefreshTokenRow>();

const seedUser: User = {
  id: "u-1",
  name: "Demo User",
  email: "demo@example.com",
  password: "password123",
  orgId: "org-1",
  orgName: "Acme Nusantara",
  rolePermissions: ["read:dashboard", "read:reports", "manage:users"],
  theme: "light",
  locale: "id-ID",
  featureFlags: {
    nuxtFeature: true,
    vueFeature: true,
    reactFeature: true
  }
};

usersByEmail.set(seedUser.email, seedUser);
usersById.set(seedUser.id, seedUser);

const signAccessToken = (user: User) =>
  jwt.sign({ sub: user.id, email: user.email }, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_TTL
  });

const createRefreshToken = (user: User) => {
  const refreshToken = uuidv4();
  refreshTokens.set(refreshToken, {
    userId: user.id,
    expiresAt: Date.now() + REFRESH_TOKEN_TTL_MS
  });
  return refreshToken;
};

const sessionFromUser = (user: User) => ({
  userProfile: {
    id: user.id,
    name: user.name,
    email: user.email
  },
  activeOrg: {
    id: user.orgId,
    name: user.orgName
  },
  rolePermissions: user.rolePermissions,
  theme: user.theme,
  locale: user.locale,
  featureFlags: user.featureFlags
});

const requireAuth = (req: Request, res: Response, next: () => void) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Missing access token" });
    return;
  }

  const token = header.replace("Bearer ", "");
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string };
    const user = usersById.get(payload.sub);
    if (!user) {
      res.status(401).json({ message: "User not found" });
      return;
    }

    (req as Request & { user: User }).user = user;
    next();
  } catch {
    res.status(401).json({ message: "Invalid access token" });
  }
};

app.post("/auth/register", (req, res) => {
  const { name, email, password } = req.body as {
    name?: string;
    email?: string;
    password?: string;
  };

  if (!name || !email || !password) {
    res.status(400).json({ message: "name, email, password are required" });
    return;
  }

  if (usersByEmail.has(email)) {
    res.status(409).json({ message: "Email already exists" });
    return;
  }

  const user: User = {
    id: uuidv4(),
    name,
    email,
    password,
    orgId: "org-1",
    orgName: "Acme Nusantara",
    rolePermissions: ["read:dashboard", "read:reports"],
    theme: "light",
    locale: "id-ID",
    featureFlags: {
      nuxtFeature: true,
      vueFeature: true,
      reactFeature: false
    }
  };

  usersByEmail.set(email, user);
  usersById.set(user.id, user);

  const accessToken = signAccessToken(user);
  const refreshToken = createRefreshToken(user);

  res.json({ accessToken, refreshToken, session: sessionFromUser(user) });
});

app.post("/auth/login", (req, res) => {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };

  if (!email || !password) {
    res.status(400).json({ message: "email, password are required" });
    return;
  }

  const user = usersByEmail.get(email);
  if (!user || user.password !== password) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const accessToken = signAccessToken(user);
  const refreshToken = createRefreshToken(user);

  res.json({ accessToken, refreshToken, session: sessionFromUser(user) });
});

app.post("/auth/refresh", (req, res) => {
  const { refreshToken } = req.body as { refreshToken?: string };

  if (!refreshToken) {
    res.status(400).json({ message: "refreshToken is required" });
    return;
  }

  const row = refreshTokens.get(refreshToken);
  if (!row || row.expiresAt < Date.now()) {
    res.status(401).json({ message: "Invalid refresh token" });
    return;
  }

  const user = usersById.get(row.userId);
  if (!user) {
    res.status(401).json({ message: "User not found" });
    return;
  }

  refreshTokens.delete(refreshToken);

  const accessToken = signAccessToken(user);
  const nextRefreshToken = createRefreshToken(user);

  res.json({ accessToken, refreshToken: nextRefreshToken });
});

app.get("/auth/session", requireAuth, (req, res) => {
  const user = (req as Request & { user: User }).user;
  res.json(sessionFromUser(user));
});

app.get("/me", requireAuth, (req, res) => {
  const user = (req as Request & { user: User }).user;
  res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    orgId: user.orgId,
    orgName: user.orgName
  });
});

app.get("/permissions", requireAuth, (req, res) => {
  const user = (req as Request & { user: User }).user;
  res.json({ rolePermissions: user.rolePermissions });
});

app.get("/modules/nuxt", requireAuth, (_req, res) => {
  res.json({
    source: "nuxt",
    cards: [
      { id: "n-1", title: "Nuxt Module A", value: 42 },
      { id: "n-2", title: "Nuxt Module B", value: 84 }
    ]
  });
});

app.get("/modules/vue", requireAuth, (_req, res) => {
  res.json({
    source: "vue",
    list: [
      { id: "v-1", name: "Vue Widget One", status: "active" },
      { id: "v-2", name: "Vue Widget Two", status: "draft" }
    ]
  });
});

app.get("/modules/react", requireAuth, (_req, res) => {
  res.json({
    source: "react",
    users: [
      { id: "r-1", name: "Admin 1", role: "manager" },
      { id: "r-2", name: "Admin 2", role: "viewer" }
    ]
  });
});

app.listen(PORT, () => {
  console.log(`[dummy-api] listening on http://localhost:${PORT}`);
});
