import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import InternalPage from "./pages/InternalPage";
const basename = window.__POWERED_BY_QIANKUN__ ? "/apps/react-app-c" : "/";
export default function App() {
    return (_jsx(BrowserRouter, { basename: basename, children: _jsxs(Routes, { children: [_jsx(Route, { path: "/", element: _jsx(HomePage, {}) }), _jsx(Route, { path: "/internal", element: _jsx(InternalPage, {}) })] }) }));
}
