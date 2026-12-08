import { useEffect, useMemo, useState } from "react";
import { PRODUCTOS } from "./data/products";

const CLAVE_CARRITO = "renuevaTuEsenciaCarrito";

function formatoCOP(valor) {
  if (valor == null || Number.isNaN(Number(valor))) {
    return "Precio pendiente";
  }
  return Number(valor).toLocaleString("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  });
}

export default function App() {
  const [vista, setVista] = useState("inicio"); // "inicio" | "catalogo" | "carrito"
  const [marcaActiva, setMarcaActiva] = useState("Todas");
  const [busqueda, setBusqueda] = useState("");
  const [orden, setOrden] = useState("defecto"); // "defecto" | "az" | "za"
  const [productoDetalle, setProductoDetalle] = useState(null);
  const [agregadoId, setAgregadoId] = useState(null);

  const [carrito, setCarrito] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    } catch {
      // Ignorar errores de almacenamiento si el navegador los bloquea
    }
  }, [carrito]);

  const totalItems = useMemo(
    () => carrito.reduce((acc, item) => acc + Number(item.cantidad || 0), 0),
    [carrito]
  );

  const totalPrecio = useMemo(
    () =>
      carrito.reduce(
        (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 0),
        0
      ),
    [carrito]
  );

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");

    let lista = PRODUCTOS.filter((prod) => {
      const coincideMarca =
        marcaActiva === "Todas" || prod.marca === marcaActiva;
      const texto = `${prod.nombre} ${prod.marca} ${prod.tipo} ${prod.descripcion}`.toLocaleLowerCase(
        "es"
      );
      const coincideTexto = !termino || texto.includes(termino);
      return coincideMarca && coincideTexto;
    });

    if (orden === "az") {
      lista = [...lista].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    } else if (orden === "za") {
      lista = [...lista].sort((a, b) => b.nombre.localeCompare(a.nombre, "es"));
    }

    return lista;
  }, [marcaActiva, busqueda, orden]);

  function agregarAlCarrito(producto) {
    setCarrito((prev) => {
      const existente = prev.find((item) => item.id === producto.id);
      if (existente) {
        return prev.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }
      return [...prev, { ...producto, cantidad: 1 }];
    });

    setAgregadoId(producto.id);
    window.setTimeout(() => {
      setAgregadoId((actual) => (actual === producto.id ? null : actual));
    }, 950);
  }

  function cambiarCantidad(id, delta) {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, cantidad: item.cantidad + delta }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  }

  function eliminarDelCarrito(id) {
    setCarrito((prev) => prev.filter((item) => item.id !== id));
  }

  function irAMarca(marca) {
    setMarcaActiva(marca);
    setVista("catalogo");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cambiarVista(nuevaVista) {
    setVista(nuevaVista);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="rte-app">
      <style>{`
        .rte-app {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
          background: #fcf9fa;
          color: #2f242a;
        }
        .rte-container {
          width: 100%;
          max-width: 1120px;
          margin: 0 auto;
          padding: 0 18px;
        }
        .rte-main {
          flex: 1;
          padding: 26px 0 48px;
          animation: rteFadeIn 0.35s ease;
        }
        @keyframes rteFadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes rteModalPop {
          from { opacity: 0; transform: scale(0.95) translateY(8px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
        .rte-header {
          position: sticky;
          top: 0;
          z-index: 20;
          background: rgba(255, 255, 255, 0.94);
          backdrop-filter: blur(8px);
          border-bottom: 1px solid #eadce2;
          box-shadow: 0 2px 12px rgba(47, 36, 42, 0.04);
        }
        .rte-header-inner {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 14px;
          padding: 14px 18px;
        }
        .rte-brand-title {
          margin: 0;
          font-size: 24px;
          color: #5c2b42;
          letter-spacing: -0.02em;
          cursor: pointer;
          transition: transform 0.2s ease, color 0.2s ease;
        }
        .rte-brand-title:hover {
          color: #8c4365;
          transform: translateX(2px);
        }
        .rte-brand-sub {
          color: #7a6770;
          font-size: 13px;
        }
        .rte-nav {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .rte-btn {
          border: 1px solid #e2cdd6;
          background: #ffffff;
          color: #4d293a;
          padding: 8px 15px;
          border-radius: 999px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: transform 0.18s ease, background-color 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .rte-btn:hover {
          transform: translateY(-2px);
          background: #faf0f4;
          border-color: #cfaec0;
          box-shadow: 0 6px 14px rgba(92, 43, 66, 0.08);
        }
        .rte-btn:active {
          transform: translateY(0) scale(0.98);
        }
        .rte-btn-primary {
          background: #7c3b59;
          color: #ffffff;
          border-color: #7c3b59;
          box-shadow: 0 5px 14px rgba(124, 59, 89, 0.18);
        }
        .rte-btn-primary:hover {
          background: #672f49;
          border-color: #672f49;
          color: #ffffff;
        }
        .rte-btn-added {
          background: #2f7a53 !important;
          border-color: #2f7a53 !important;
          color: #ffffff !important;
          transform: scale(1.03);
        }
        .rte-hero {
          padding: 32px 28px;
          border-radius: 20px;
          background: linear-gradient(135deg, #f8e8ee 0%, #fdf5f7 60%, #f4edf7 100%);
          border: 1px solid #ebd7e0;
          box-shadow: 0 10px 24px rgba(92, 43, 66, 0.05);
          margin-bottom: 30px;
          transition: transform 0.25s ease;
        }
        .rte-hero:hover {
          transform: translateY(-2px);
        }
        .rte-hero h2 {
          margin: 0 0 8px;
          font-size: 28px;
          color: #4d2438;
        }
        .rte-hero p {
          margin: 0 0 18px;
          color: #65505a;
          max-width: 640px;
          line-height: 1.55;
        }
        .rte-grid-marcas {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 18px;
        }
        .rte-card, .rte-marca-card {
          background: #ffffff;
          border: 1px solid #ece0e5;
          border-radius: 16px;
          padding: 16px;
          box-shadow: 0 6px 18px rgba(47, 36, 42, 0.04);
          transition: transform 0.24s ease, box-shadow 0.24s ease, border-color 0.24s ease;
        }
        .rte-card:hover, .rte-marca-card:hover {
          transform: translateY(-5px);
          border-color: #d6b6c5;
          box-shadow: 0 14px 26px rgba(92, 43, 66, 0.09);
        }
        .rte-grid-productos {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
          gap: 18px;
        }
        .rte-card {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 12px;
        }
        .rte-img-wrap {
          overflow: hidden;
          border-radius: 12px;
          background: #f7f1f4;
          margin-bottom: 10px;
        }
        .rte-img {
          width: 100%;
          height: 185px;
          object-fit: cover;
          display: block;
          transition: transform 0.35s ease;
        }
        .rte-card:hover .rte-img {
          transform: scale(1.05);
        }
        .rte-toolbar {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-bottom: 22px;
          align-items: center;
          background: #ffffff;
          padding: 14px;
          border-radius: 16px;
          border: 1px solid #ece0e5;
          box-shadow: 0 4px 12px rgba(47, 36, 42, 0.03);
        }
        .rte-input, .rte-select {
          border: 1px solid #dfd0d7;
          border-radius: 999px;
          padding: 8px 14px;
          font-size: 14px;
          color: #2f242a;
          background: #fcf9fa;
          outline: none;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }
        .rte-input:focus, .rte-select:focus {
          border-color: #7c3b59;
          box-shadow: 0 0 0 3px rgba(124, 59, 89, 0.12);
        }
        .rte-price {
          font-size: 16px;
          color: #6e324e;
        }
        .rte-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 40;
          background: rgba(38, 27, 33, 0.48);
          backdrop-filter: blur(3px);
          display: grid;
          place-items: center;
          padding: 16px;
          animation: rteFadeIn 0.2s ease;
        }
        .rte-modal {
          background: #ffffff;
          border-radius: 20px;
          padding: 22px;
          max-width: 430px;
          width: 100%;
          box-shadow: 0 22px 48px rgba(0, 0, 0, 0.2);
          animation: rteModalPop 0.25s ease;
        }
        .rte-footer {
          background: linear-gradient(160deg, #351526 0%, #241021 55%, #1a0d1c 100%);
          color: #f6e7ef;
          padding: 40px 0 24px;
          margin-top: auto;
          border-top: 1px solid rgba(244, 182, 214, 0.2);
        }
        .rte-footer-top {
          display: grid;
          grid-template-columns: minmax(240px, 1.4fr) repeat(3, minmax(150px, 1fr));
          gap: 28px;
          padding-bottom: 28px;
          border-bottom: 1px solid rgba(244, 182, 214, 0.16);
        }
        @media (max-width: 820px) {
          .rte-footer-top {
            grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
          }
        }
        .rte-footer-badge {
          display: inline-grid;
          place-items: center;
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: linear-gradient(135deg, #9d436c, #6e2954);
          color: #ffffff;
          font-weight: 700;
          font-size: 15px;
          margin-right: 10px;
        }
        .rte-footer-heading {
          font-size: 13px;
          font-weight: 700;
          letter-spacing: 0.04em;
          color: #f9cfe4;
          margin: 0 0 12px;
        }
        .rte-footer-links {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 8px;
        }
        .rte-footer-btn {
          background: transparent;
          border: none;
          color: #e4c5d5;
          cursor: pointer;
          font-size: 14px;
          padding: 0;
          text-align: left;
          transition: color 0.2s ease, transform 0.2s ease;
        }
        .rte-footer-btn:hover {
          color: #ffffff;
          transform: translateX(3px);
        }
        .rte-footer-text {
          font-size: 13.5px;
          line-height: 1.55;
          color: #d9b8c9;
          margin: 0;
        }
        .rte-footer-bottom {
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding-top: 18px;
          font-size: 12.5px;
          color: #c5a1b4;
        }
      `}</style>

      {/* Encabezado */}
      <header className="rte-header">
        <div className="rte-container rte-header-inner">
          <div>
            <h1 className="rte-brand-title" onClick={() => cambiarVista("inicio")}>
              Renueva tu esencia
            </h1>
            <small className="rte-brand-sub">
              Belleza, cuidado personal y bienestar
            </small>
          </div>

          <nav className="rte-nav" aria-label="Navegación principal">
            <button
              type="button"
              className={`rte-btn ${vista === "inicio" ? "rte-btn-primary" : ""}`}
              onClick={() => cambiarVista("inicio")}
            >
              Inicio
            </button>
            <button
              type="button"
              className={`rte-btn ${vista === "catalogo" ? "rte-btn-primary" : ""}`}
              onClick={() => {
                setMarcaActiva("Todas");
                cambiarVista("catalogo");
              }}
            >
              Catálogo
            </button>
            <button
              type="button"
              className={`rte-btn ${vista === "carrito" ? "rte-btn-primary" : ""}`}
              onClick={() => cambiarVista("carrito")}
            >
              Carrito ({totalItems})
            </button>
          </nav>
        </div>
      </header>

      {/* Contenido principal */}
      <main key={vista} className="rte-main">
        <div className="rte-container">
          {vista === "inicio" && (
            <section>
              <div className="rte-hero">
                <h2>Realza tu rutina diaria con cuidado y esencia</h2>
                <p>
                  Selección en cuidado facial, bienestar nutricional y tratamientos
                  capilares de las marcas Mary Kay, Nutrilite y Yavalva.
                </p>
                <button
                  type="button"
                  className="rte-btn rte-btn-primary"
                  onClick={() => {
                    setMarcaActiva("Todas");
                    cambiarVista("catalogo");
                  }}
                >
                  Explorar catálogo
                </button>
              </div>

              <h3 style={{ color: "#5c2b42", marginBottom: 14 }}>Nuestras marcas</h3>
              <div className="rte-grid-marcas">
                {[
                  {
                    nombre: "Mary Kay",
                    etiqueta: "Cuidado facial",
                    desc: "Rutinas de limpieza, hidratación y contorno para cuidar tu piel cada día.",
                  },
                  {
                    nombre: "Nutrilite",
                    etiqueta: "Bienestar y nutrición",
                    desc: "Vitaminas y suplementos pensados para acompañar tu energía y equilibrio.",
                  },
                  {
                    nombre: "Yavalva",
                    etiqueta: "Cuidado capilar",
                    desc: "Lociones, shampoos y kits completos para fortalecer y proteger el cabello.",
                  },
                ].map((marca) => (
                  <div key={marca.nombre} className="rte-marca-card">
                    <small style={{ color: "#7c3b59", fontWeight: 600 }}>
                      {marca.etiqueta}
                    </small>
                    <h4 style={{ margin: "4px 0 8px", color: "#5c2b42", fontSize: 18 }}>
                      {marca.nombre}
                    </h4>
                    <p style={{ margin: "0 0 14px", color: "#65505a", fontSize: 14, lineHeight: 1.45 }}>
                      {marca.desc}
                    </p>
                    <button
                      type="button"
                      className="rte-btn rte-btn-primary"
                      onClick={() => irAMarca(marca.nombre)}
                    >
                      Ver {marca.nombre}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          {vista === "catalogo" && (
            <section>
              <div className="rte-toolbar">
                {["Todas", "Mary Kay", "Nutrilite", "Yavalva"].map((marca) => (
                  <button
                    key={marca}
                    type="button"
                    onClick={() => setMarcaActiva(marca)}
                    className={`rte-btn ${marcaActiva === marca ? "rte-btn-primary" : ""}`}
                  >
                    {marca}
                  </button>
                ))}

                <input
                  type="search"
                  placeholder="Buscar producto..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="rte-input"
                  style={{ minWidth: 190 }}
                />

                <select
                  value={orden}
                  onChange={(e) => setOrden(e.target.value)}
                  className="rte-select"
                >
                  <option value="defecto">Ordenar por</option>
                  <option value="az">Nombre: A - Z</option>
                  <option value="za">Nombre: Z - A</option>
                </select>
              </div>

              {productosFiltrados.length === 0 ? (
                <div className="rte-card" style={{ textAlign: "center", padding: 28 }}>
                  <p style={{ margin: 0, color: "#5c2b42" }}>
                    No se encontraron productos con ese filtro.
                  </p>
                </div>
              ) : (
                <div className="rte-grid-productos">
                  {productosFiltrados.map((prod) => (
                    <article key={prod.id} className="rte-card">
                      <div>
                        <div className="rte-img-wrap">
                          <img
                            src={prod.imagen}
                            alt={prod.nombre}
                            className="rte-img"
                            loading="lazy"
                          />
                        </div>
                        <small style={{ color: "#7c3b59", fontWeight: 600 }}>
                          {prod.marca} · {prod.tipo}
                        </small>
                        <h4 style={{ margin: "6px 0", fontSize: 16, color: "#2f242a" }}>
                          {prod.nombre}
                        </h4>
                        <p style={{ margin: "0 0 10px", fontSize: 13.5, color: "#65505a", lineHeight: 1.4 }}>
                          {prod.descripcion}
                        </p>
                        <strong className="rte-price">{formatoCOP(prod.precio)}</strong>
                      </div>

                      <div style={{ display: "flex", gap: 8 }}>
                        <button
                          type="button"
                          className="rte-btn"
                          style={{ flex: 1 }}
                          onClick={() => setProductoDetalle(prod)}
                        >
                          Detalle
                        </button>
                        <button
                          type="button"
                          onClick={() => agregarAlCarrito(prod)}
                          className={`rte-btn rte-btn-primary ${
                            agregadoId === prod.id ? "rte-btn-added" : ""
                          }`}
                          style={{ flex: 1 }}
                        >
                          {agregadoId === prod.id ? "¡Agregado!" : "Añadir"}
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {vista === "carrito" && (
            <section className="rte-card" style={{ padding: 22 }}>
              <h2 style={{ marginTop: 0, color: "#5c2b42" }}>Tu carrito</h2>
              {carrito.length === 0 ? (
                <p style={{ color: "#65505a" }}>Tu carrito está vacío por ahora.</p>
              ) : (
                <div>
                  {carrito.map((item) => (
                    <div
                      key={item.id}
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: 12,
                        borderBottom: "1px solid #ece0e5",
                        padding: "14px 0",
                      }}
                    >
                      <div>
                        <strong style={{ color: "#2f242a" }}>{item.nombre}</strong>
                        <div style={{ fontSize: 13, color: "#7a6770" }}>
                          {item.marca} · {formatoCOP(item.precio)} c/u
                        </div>
                      </div>

                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <button
                          type="button"
                          className="rte-btn"
                          onClick={() => cambiarCantidad(item.id, -1)}
                        >
                          -
                        </button>
                        <span style={{ minWidth: 20, textAlign: "center", fontWeight: 600 }}>
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          className="rte-btn"
                          onClick={() => cambiarCantidad(item.id, 1)}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          className="rte-btn"
                          onClick={() => eliminarDelCarrito(item.id)}
                        >
                          Quitar
                        </button>
                      </div>
                    </div>
                  ))}

                  <div
                    style={{
                      marginTop: 20,
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    <strong style={{ fontSize: 20, color: "#5c2b42" }}>
                      Total: {formatoCOP(totalPrecio)}
                    </strong>
                    <button
                      type="button"
                      className="rte-btn"
                      onClick={() => {
                        setMarcaActiva("Todas");
                        cambiarVista("catalogo");
                      }}
                    >
                      Seguir comprando
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Pie de página */}
      <footer className="rte-footer">
        <div className="rte-container">
          <div className="rte-footer-top">
            <div>
              <div style={{ display: "flex", alignItems: "center", marginBottom: 10 }}>
                <span className="rte-footer-badge">R</span>
                <div>
                  <strong style={{ fontSize: 17, color: "#ffffff", display: "block" }}>
                    Renueva tu esencia
                  </strong>
                  <small style={{ color: "#e5b8d0", fontSize: 11.5, letterSpacing: "0.06em" }}>
                    BELLEZA Y BIENESTAR
                  </small>
                </div>
              </div>
              <p className="rte-footer-text">
                Cuidado facial, bienestar y rutina capilar. Productos que te acompañan
                para que siempre renueves tu esencia.
              </p>
            </div>

            <div>
              <h4 className="rte-footer-heading">Explorar</h4>
              <div className="rte-footer-links">
                <button type="button" className="rte-footer-btn" onClick={() => cambiarVista("inicio")}>
                  Inicio
                </button>
                <button
                  type="button"
                  className="rte-footer-btn"
                  onClick={() => {
                    setMarcaActiva("Todas");
                    cambiarVista("catalogo");
                  }}
                >
                  Catálogo
                </button>
                <button type="button" className="rte-footer-btn" onClick={() => cambiarVista("carrito")}>
                  Carrito ({totalItems})
                </button>
              </div>
            </div>

            <div>
              <h4 className="rte-footer-heading">Marcas</h4>
              <div className="rte-footer-links">
                <button type="button" className="rte-footer-btn" onClick={() => irAMarca("Mary Kay")}>
                  Mary Kay
                </button>
                <button type="button" className="rte-footer-btn" onClick={() => irAMarca("Nutrilite")}>
                  Nutrilite
                </button>
                <button type="button" className="rte-footer-btn" onClick={() => irAMarca("Yavalva")}>
                  Yavalva
                </button>
              </div>
            </div>

            <div>
              <h4 className="rte-footer-heading">Referencia</h4>
              <p className="rte-footer-text">
                Catálogo demostrativo con fines educativos; los nombres y referencias
                de producto pertenecen a sus respectivas marcas.
              </p>
            </div>
          </div>

          <div className="rte-footer-bottom">
            <span>© 2026 Renueva tu esencia</span>
            <span>Desarrollo Web · ESUMER</span>
          </div>
        </div>
      </footer>

      {/* Modal de detalle */}
      {productoDetalle && (
        <div className="rte-modal-backdrop" onClick={() => setProductoDetalle(null)}>
          <div className="rte-modal" onClick={(e) => e.stopPropagation()}>
            <div className="rte-img-wrap">
              <img
                src={productoDetalle.imagen}
                alt={productoDetalle.nombre}
                style={{ width: "100%", height: 210, objectFit: "cover", display: "block" }}
              />
            </div>
            <small style={{ color: "#7c3b59", fontWeight: 600 }}>
              {productoDetalle.marca} · {productoDetalle.tipo}
            </small>
            <h3 style={{ margin: "6px 0 8px", color: "#5c2b42" }}>{productoDetalle.nombre}</h3>
            <p style={{ margin: "0 0 12px", color: "#65505a", lineHeight: 1.5 }}>
              {productoDetalle.descripcion}
            </p>
            <p style={{ margin: "0 0 16px" }}>
              <strong className="rte-price">Precio: {formatoCOP(productoDetalle.precio)}</strong>
            </p>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                onClick={() => agregarAlCarrito(productoDetalle)}
                className={`rte-btn rte-btn-primary ${
                  agregadoId === productoDetalle.id ? "rte-btn-added" : ""
                }`}
              >
                {agregadoId === productoDetalle.id ? "¡Agregado!" : "Añadir al carrito"}
              </button>
              <button
                type="button"
                className="rte-btn"
                onClick={() => setProductoDetalle(null)}
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}