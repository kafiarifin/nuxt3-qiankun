import { BrowserRouter, Routes, Route } from "react-router-dom";
import HomePage from "./pages/HomePage";
import InternalPage from "./pages/InternalPage";

const resolveBaseName = () => {
  if (window.location.pathname.startsWith("/apps/react-app-c")) {
    return "/apps/react-app-c";
  }

  if (window.__POWERED_BY_QIANKUN__) {
    return "/apps/react-app-c";
  }

  return "/";
};

export default function App() {
  return (
    <BrowserRouter basename={resolveBaseName()}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/internal" element={<InternalPage />} />
      </Routes>
    </BrowserRouter>
  );
}
