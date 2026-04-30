import { qiankunWindow, renderWithQiankun } from "vite-plugin-qiankun/dist/helper";
import { destroyBridge, initBridge } from "~/bridge/adapter";

export default defineNuxtPlugin((nuxtApp) => {
  if (qiankunWindow.__POWERED_BY_QIANKUN__) {
    qiankunWindow.qiankunName = "nuxt-app-a";
    const currentWindow = window as Window & { __NUXT__?: { config?: Record<string, unknown> } };
    const proxyWindow = qiankunWindow as Window & { __NUXT__?: { config?: Record<string, unknown> } };
    if (!proxyWindow.__NUXT__ && currentWindow.__NUXT__) {
      proxyWindow.__NUXT__ = currentWindow.__NUXT__;
    }
    if (!currentWindow.__NUXT__ && proxyWindow.__NUXT__) {
      currentWindow.__NUXT__ = proxyWindow.__NUXT__;
    }
  }

  const activate = (props?: Record<string, unknown>) => {
    initBridge(props);
  };

  const lifecycle = {
    bootstrap() {},
    mount(props) {
      activate(props as Record<string, unknown>);
    },
    update(props) {
      activate(props as Record<string, unknown>);
    },
    unmount() {
      destroyBridge();
      nuxtApp.vueApp.unmount();
      const root = document.getElementById("__nuxt");
      if (root) {
        root.innerHTML = "";
      }
    }
  };

  renderWithQiankun(lifecycle);

  // Hard-set lifecycle map to avoid helper detection race in qiankun sandbox.
  const globalWindow = window as Window & {
    moudleQiankunAppLifeCycles?: Record<string, typeof lifecycle>;
  };
  if (!globalWindow.moudleQiankunAppLifeCycles) {
    globalWindow.moudleQiankunAppLifeCycles = {};
  }
  globalWindow.moudleQiankunAppLifeCycles["nuxt-app-a"] = lifecycle;

  if (!qiankunWindow.__POWERED_BY_QIANKUN__) {
    activate({ bridge: window.__SHELL_BRIDGE__ });
  }
});
