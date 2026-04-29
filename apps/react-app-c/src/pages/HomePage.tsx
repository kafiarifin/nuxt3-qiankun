import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getBridge } from "../bridge/adapter";
import { useShellContext } from "../hooks";

interface ReactModuleData {
  source: string;
  users: Array<{ id: string; name: string; role: string }>;
}

export default function HomePage() {
  const context = useShellContext();
  const [data, setData] = useState<ReactModuleData | null>(null);
  const [error, setError] = useState("");

  const hasManageUsers = context.rolePermissions.includes("manage:users");
  const featureEnabled = context.featureFlags.reactFeature === true;

  useEffect(() => {
    const bridge = getBridge();
    if (!bridge) {
      return;
    }

    bridge
      .request<ReactModuleData>("/modules/react")
      .then(setData)
      .catch((err: Error) => {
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

  return (
    <div className="wrap" data-theme={context.theme} data-locale={context.locale}>
      <section className="card">
        <h3>React App C (Micro-app)</h3>
        <p>
          Pengguna: {context.userProfile?.name} | Org: {context.activeOrg?.name}
        </p>
        <p>
          Tema: {context.theme} | Bahasa: {context.locale}
        </p>
        <Link to="/internal">Buka route internal</Link>
      </section>

      <section className="card">
        <h4>Panel Konteks Sesi</h4>
        <pre>{JSON.stringify(context, null, 2)}</pre>
      </section>

      {featureEnabled ? (
        <section className="card">
          <h4>Modul Fitur React (Feature Flag ON)</h4>
          {error ? <p style={{ color: "#b91c1c" }}>{error}</p> : <pre>{JSON.stringify(data, null, 2)}</pre>}
        </section>
      ) : (
        <section className="card">
          <h4>Fitur React lagi dimatiin dari featureFlags.reactFeature</h4>
        </section>
      )}

      <section className="card">
        <h4>Gate Izin Akses</h4>
        <p>{hasManageUsers ? "Kamu boleh kelola user." : "Kamu cuma punya izin baca."}</p>
        <div className="row">
          <button onClick={notifyShell}>Kirim Notifikasi</button>
          <button onClick={goVue}>Pindah ke Vue</button>
          <button onClick={backToAppList}>Balik ke Daftar App</button>
        </div>
      </section>
    </div>
  );
}
