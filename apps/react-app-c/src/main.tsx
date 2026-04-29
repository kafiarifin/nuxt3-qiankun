import React from "react";
import ReactDOM from "react-dom/client";
import { renderWithQiankun, qiankunWindow } from "vite-plugin-qiankun/dist/helper";
import App from "./App";
import "./style.css";
import { destroyBridge, initBridge } from "./bridge/adapter";

let root: ReactDOM.Root | null = null;

const resolveMountRoot = (props?: Record<string, unknown>) => {
  const container = props?.container as HTMLElement | undefined;
  return (container?.querySelector("#root") as HTMLElement | null) ?? document.querySelector("#root");
};

const render = (props?: Record<string, unknown>) => {
  if (root) {
    initBridge(props);
    return;
  }

  initBridge(props);
  const container = resolveMountRoot(props);
  if (!container) {
    console.error("[react-app-c] mount root #root tidak ditemukan");
    return;
  }

  root = ReactDOM.createRoot(container);
  root.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
};

renderWithQiankun({
  mount(props) {
    render(props as Record<string, unknown>);
  },
  bootstrap() {},
  unmount() {
    if (!root) return;
    root?.unmount();
    root = null;
    destroyBridge();
  },
  update(props) {
    initBridge(props as Record<string, unknown>);
  }
});

const isRunningUnderQiankun =
  qiankunWindow.__POWERED_BY_QIANKUN__ || window.location.pathname.startsWith("/apps/react-app-c");

if (!isRunningUnderQiankun) {
  render({ bridge: window.__SHELL_BRIDGE__ });
}
