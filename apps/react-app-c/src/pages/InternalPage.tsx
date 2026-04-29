export default function InternalPage() {
  return (
    <div className="wrap">
      <section className="card">
        <h4>Route Internal React App C</h4>
        <p>Halaman ini bukti route internal micro-app tetap terisolasi.</p>
        <div className="row">
          <a href="/apps/react-app-c">Balik ke root app</a>
          <a href="/apps">Balik ke daftar app</a>
        </div>
      </section>
    </div>
  );
}
