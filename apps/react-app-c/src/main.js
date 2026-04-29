import { jsx as _jsx } from "react/jsx-runtime";
import React from "react";
import ReactDOM from "react-dom/client";
import { renderWithQiankun, qiankunWindow } from "vite-plugin-qiankun/dist/helper";
import App from "./App";
import "./style.css";
import { destroyBridge, initBridge } from "./bridge/adapter";
let root = null;
const render = (props) => {
    initBridge(props);
    const container = document.getElementById("root");
    root = ReactDOM.createRoot(container);
    root.render(_jsx(React.StrictMode, { children: _jsx(App, {}) }));
};
renderWithQiankun({
    mount(props) {
        render(props);
    },
    bootstrap() { },
    unmount() {
        root?.unmount();
        root = null;
        destroyBridge();
    },
    update(props) {
        initBridge(props);
    }
});
if (!qiankunWindow.__POWERED_BY_QIANKUN__) {
    render({ bridge: window.__SHELL_BRIDGE__ });
}
