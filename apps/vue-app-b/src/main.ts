import { createApp } from "vue";
import { renderWithQiankun, qiankunWindow } from "vite-plugin-qiankun/dist/helper";
import App from "./App.vue";
import { createAppRouter } from "./router";
import "./style.css";
import { destroyBridge, initBridge } from "./bridge/adapter";

let app: ReturnType<typeof createApp> | null = null;
let router: ReturnType<typeof createAppRouter> | null = null;

const resolveMountRoot = (props?: Record<string, unknown>) => {
  const container = props?.container as HTMLElement | undefined;
  return (container?.querySelector("#app") as HTMLElement | null) ?? document.querySelector("#app");
};

const render = (props?: Record<string, unknown>) => {
  if (app) {
    initBridge(props);
    return;
  }

  initBridge(props);
  router = createAppRouter();
  app = createApp(App);
  app.use(router);
  const mountRoot = resolveMountRoot(props);
  if (!mountRoot) {
    console.error("[vue-app-b] mount root #app tidak ditemukan");
    return;
  }
  app.mount(mountRoot);
};

renderWithQiankun({
  mount(props) {
    render(props as Record<string, unknown>);
  },
  bootstrap() {},
  unmount() {
    if (!app) return;
    app.unmount();
    app = null;
    router = null;
    destroyBridge();
  },
  update(props) {
    initBridge(props as Record<string, unknown>);
  }
});

const isRunningUnderQiankun =
  qiankunWindow.__POWERED_BY_QIANKUN__ || window.location.pathname.startsWith("/apps/vue-app-b");

if (!isRunningUnderQiankun) {
  render({ bridge: window.__SHELL_BRIDGE__ });
}
