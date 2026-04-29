import { qiankunWindow, renderWithQiankun } from "vite-plugin-qiankun/dist/helper";
import { destroyBridge, initBridge } from "~/bridge/adapter";

export default defineNuxtPlugin((nuxtApp) => {
  const activate = (props?: Record<string, unknown>) => {
    initBridge(props);
  };

  renderWithQiankun({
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
  });

  if (!qiankunWindow.__POWERED_BY_QIANKUN__) {
    activate({ bridge: window.__SHELL_BRIDGE__ });
  }
});
