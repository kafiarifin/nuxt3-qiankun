import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBridge } from "../bridge/adapter";
import { useShellContext } from "../hooks";
export default function HomePage() {
    const context = useShellContext();
    const [data, setData] = useState(null);
    const [error, setError] = useState("");
    const hasManageUsers = context.rolePermissions.includes("manage:users");
    const featureEnabled = context.featureFlags.reactFeature === true;
    useEffect(() => {
        const bridge = getBridge();
        if (!bridge) {
            return;
        }
        bridge
            .request("/modules/react")
            .then(setData)
            .catch((err) => {
            setError(err.message);
            const message = err.message.toLowerCase();
            if (message.includes("invalid refresh token") || message.includes("missing access token")) {
                bridge.emitEvent({ type: "SESSION_EXPIRED" });
            }
        });
    }, []);
    const notifyShell = () => {
        getBridge()?.emitEvent({
            type: "NOTIFY",
            payload: {
                type: "success",
                message: "Halo dari React App C"
            }
        });
    };
    const goVue = () => {
        getBridge()?.emitEvent({
            type: "NAVIGATE_REQUEST",
            payload: { to: "/apps/vue-app-b" }
        });
    };
    const backToAppList = () => {
        getBridge()?.emitEvent({
            type: "NAVIGATE_REQUEST",
            payload: { to: "/apps" }
        });
    };
    return (_jsxs("div", { className: "wrap", "data-theme": context.theme, "data-locale": context.locale, children: [_jsxs("section", { className: "card", children: [_jsx("h3", { children: "React App C (Micro-app)" }), _jsxs("p", { children: ["Pengguna: ", context.userProfile?.name, " | Org: ", context.activeOrg?.name] }), _jsxs("p", { children: ["Tema: ", context.theme, " | Bahasa: ", context.locale] }), _jsx(Link, { to: "/internal", children: "Buka route internal" })] }), _jsxs("section", { className: "card", children: [_jsx("h4", { children: "Panel Konteks Sesi" }), _jsx("pre", { children: JSON.stringify(context, null, 2) })] }), featureEnabled ? (_jsxs("section", { className: "card", children: [_jsx("h4", { children: "Modul Fitur React (Feature Flag ON)" }), error ? _jsx("p", { style: { color: "#b91c1c" }, children: error }) : _jsx("pre", { children: JSON.stringify(data, null, 2) })] })) : (_jsx("section", { className: "card", children: _jsx("h4", { children: "Fitur React lagi dimatiin dari featureFlags.reactFeature" }) })), _jsxs("section", { className: "card", children: [_jsx("h4", { children: "Gate Izin Akses" }), _jsx("p", { children: hasManageUsers ? "Kamu boleh kelola user." : "Kamu cuma punya izin baca." }), _jsxs("div", { className: "row", children: [_jsx("button", { onClick: notifyShell, children: "Kirim Notifikasi" }), _jsx("button", { onClick: goVue, children: "Pindah ke Vue" }), _jsx("button", { onClick: backToAppList, children: "Balik ke Daftar App" })] })] })] }));
}
