import { addGlobalUncaughtErrorHandler, registerMicroApps, setDefaultMountApp, start } from "qiankun";
import { createShellBridge, addNotification, logout } from "../stores/session";
import router from "../router";
import type { BridgeEvent } from "@shared/bridge";

const bridge = createShellBridge();

const emitEvent = (event: BridgeEvent) => {
  if (event.type === "NAVIGATE_REQUEST") {
    router.push(event.payload.to);
    return;
  }

  if (event.type === "NOTIFY") {
    addNotification(event.payload.type, event.payload.message);
    return;
  }

  if (event.type === "SESSION_EXPIRED") {
    addNotification("warning", "Sesi habis dari micro-app. Masuk lagi ya.");
    logout();
    router.push("/auth/login");
  }
};

bridge.emitEvent = emitEvent;
window.__SHELL_BRIDGE__ = bridge;

let isQiankunStarted = false;

const hasMicroContainer = () => Boolean(document.querySelector("#micro-container"));

const logLifecycle = (phase: string, appName: string) => {
  const detail = {
    phase,
    app: appName,
    route: window.location.pathname,
    hasContainer: hasMicroContainer()
  };
  console.info("[qiankun:lifecycle]", detail);
  return detail;
};

export const registerQiankunApps = () => {
  if (isQiankunStarted) {
    return;
  }

  registerMicroApps(
    [
      {
        name: "nuxt-app-a",
        entry: "http://localhost:3101/apps/nuxt-app-a/",
        container: "#micro-container",
        activeRule: (location) => location.pathname.startsWith("/apps/nuxt-app-a"),
        props: {
          bridge
        }
      },
      {
        name: "vue-app-b",
        entry: "http://localhost:3102/",
        container: "#micro-container",
        activeRule: (location) => location.pathname.startsWith("/apps/vue-app-b"),
        props: {
          bridge
        }
      },
      {
        name: "react-app-c",
        entry: "http://localhost:3103/",
        container: "#micro-container",
        activeRule: (location) => location.pathname.startsWith("/apps/react-app-c"),
        props: {
          bridge
        }
      }
    ],
    {
      beforeLoad: [
        async (app) => {
          const detail = logLifecycle("beforeLoad", app.name);
          addNotification("info", `Lagi muat ${app.name}`);
          if (!detail.hasContainer) {
            addNotification("warning", `Container micro-app belum ada saat beforeLoad (${app.name})`);
          }
        }
      ],
      beforeMount: [
        async (app) => {
          const detail = logLifecycle("beforeMount", app.name);
          if (!detail.hasContainer) {
            addNotification("warning", `Container micro-app belum ada saat beforeMount (${app.name})`);
          }
        }
      ],
      afterMount: [
        async (app) => {
          logLifecycle("afterMount", app.name);
          addNotification("success", `${app.name} sudah aktif`);
        }
      ],
      afterUnmount: [
        async (app) => {
          logLifecycle("afterUnmount", app.name);
          addNotification("info", `${app.name} sudah dilepas`);
        }
      ]
    }
  );

  addGlobalUncaughtErrorHandler((event) => {
    const rawError = event as Event & { message?: string; reason?: unknown };
    const message = rawError.message || (rawError.reason instanceof Error ? rawError.reason.message : String(rawError.reason || "Unknown qiankun error"));
    const detail = {
      route: window.location.pathname,
      hasContainer: hasMicroContainer(),
      message
    };
    console.error("[qiankun:uncaught]", detail, rawError);
    addNotification("error", `Qiankun error: ${message}`);
    if (!detail.hasContainer) {
      addNotification("warning", "Container micro-app tidak ditemukan saat error terjadi.");
    }
  });

  setDefaultMountApp("/apps");

  start({
    prefetch: false,
    sandbox: {
      strictStyleIsolation: false,
      experimentalStyleIsolation: true
    }
  });

  isQiankunStarted = true;
};
