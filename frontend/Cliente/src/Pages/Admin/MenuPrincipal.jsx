import { useEffect, useMemo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Axios from "axios";

import NavBar from "../../components/Navbar";
import "../../styles/dashboard.css";

const API = "http://localhost:3001/api";

const MODULOS = [
  { nombre: "Clientes", ruta: "/MenuCliente", icono: "bi-people" },
  { nombre: "Usuarios", ruta: "/MenuUsuario", icono: "bi-person-badge" },
  { nombre: "Pedidos", ruta: "/MenuPedido", icono: "bi-bag-check" },
  { nombre: "Equipos", ruta: "/MenuEquipo", icono: "bi-hdd-network" },
  { nombre: "Tipos de pedido", ruta: "/MenuTipoPedido", icono: "bi-clipboard-check" },
  { nombre: "Tipos de equipo", ruta: "/MenuTipoEquipo", icono: "bi-gear" },
  { nombre: "Tipos de usuario", ruta: "/MenuTipoUsuario", icono: "bi-person-gear" },
];

const moneda = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const fechaCorta = (valor) =>
  valor
    ? new Date(valor).toLocaleDateString("es-CO", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

// Traduce el estado libre de la base a uno de los colores del sistema
const claseEstado = (estado = "") => {
  const e = estado.toLowerCase();
  if (["activo", "completado", "entregado", "finalizado"].includes(e)) return "pastilla-exito";
  if (["pendiente", "en proceso", "proceso"].includes(e)) return "pastilla-alerta";
  if (["cancelado", "rechazado"].includes(e)) return "pastilla-peligro";
  return "pastilla-info";
};

export default function MenuPrincipal() {
  const navigate = useNavigate();

  const [datos, setDatos] = useState({ pedidos: [], clientes: [], equipos: [], usuarios: [] });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let vigente = true;

    const cargar = async () => {
      try {
        const peticion = (ruta) => Axios.get(`${API}/${ruta}`, { withCredentials: true });
        const [pedidos, clientes, equipos, usuarios] = await Promise.all([
          peticion("pedidos"),
          peticion("clientes"),
          peticion("equipos"),
          peticion("usuarios"),
        ]);

        if (!vigente) return;
        setDatos({
          pedidos: pedidos.data || [],
          clientes: clientes.data || [],
          equipos: equipos.data || [],
          usuarios: usuarios.data || [],
        });
      } catch (e) {
        console.error(e);
        if (vigente) setError("No se pudieron cargar los indicadores.");
      } finally {
        if (vigente) setCargando(false);
      }
    };

    cargar();
    return () => {
      vigente = false;
    };
  }, []);

  const resumen = useMemo(() => {
    const activos = datos.pedidos.filter(
      (p) => (p.estado_pedido || "").toLowerCase() === "activo"
    );
    const facturado = datos.pedidos.reduce(
      (suma, p) => suma + Number(p.precio_total_pedido || 0),
      0
    );

    return {
      pedidosActivos: activos.length,
      totalPedidos: datos.pedidos.length,
      clientes: datos.clientes.length,
      equipos: datos.equipos.length,
      usuarios: datos.usuarios.length,
      facturado,
    };
  }, [datos]);

  const recientes = useMemo(() => datos.pedidos.slice(0, 5), [datos.pedidos]);

  // Solo la primera letra en mayuscula. Con text-transform:capitalize el CSS
  // tambien capitaliza los "de" ("Jueves, 30 De Julio De 2026").
  const fechaLarga = new Date().toLocaleDateString("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const hoy = fechaLarga.charAt(0).toUpperCase() + fechaLarga.slice(1);

  const kpis = [
    {
      etiqueta: "Pedidos activos",
      valor: resumen.pedidosActivos,
      nota: `${resumen.totalPedidos} pedidos en total`,
      icono: "bi-bag-check",
      color: "icono-marca",
    },
    {
      etiqueta: "Clientes",
      valor: resumen.clientes,
      nota: "Registrados en el sistema",
      icono: "bi-people",
      color: "icono-info",
    },
    {
      etiqueta: "Equipos",
      valor: resumen.equipos,
      nota: "En inventario",
      icono: "bi-hdd-network",
      color: "icono-alerta",
    },
    {
      etiqueta: "Valor facturado",
      valor: moneda.format(resumen.facturado),
      nota: "Suma de todos los pedidos",
      icono: "bi-graph-up-arrow",
      color: "icono-exito",
    },
  ];

  return (
    <>
      <NavBar />

      <main className="container-fluid px-4 py-4 aparecer">
        <div className="pagina-encabezado">
          <div>
            <h1>Panel de control</h1>
            <p className="subtitulo mb-0">{hoy}</p>
          </div>
          <Link to="/CrearPedido" className="btn btn-primary">
            <i className="bi bi-plus-lg" aria-hidden="true"></i>
            Nuevo pedido
          </Link>
        </div>

        {error && (
          <div className="alert alert-danger mb-4">
            <i className="bi bi-exclamation-triangle me-2" aria-hidden="true"></i>
            {error}
          </div>
        )}

        {/* Indicadores */}
        <div className="kpi-rejilla">
          {cargando
            ? Array.from({ length: 4 }).map((_, i) => (
                <div className="kpi" key={i}>
                  <div style={{ flex: 1 }}>
                    <div className="esqueleto" style={{ height: 10, width: "55%", marginBottom: 12 }} />
                    <div className="esqueleto" style={{ height: 26, width: "40%" }} />
                  </div>
                  <div className="esqueleto" style={{ width: 42, height: 42, borderRadius: 10 }} />
                </div>
              ))
            : kpis.map((k) => (
                <div className="kpi" key={k.etiqueta}>
                  <div>
                    <p className="etiqueta mb-0">{k.etiqueta}</p>
                    <p className="valor cifras mb-0">{k.valor}</p>
                    <p className="nota mb-0">{k.nota}</p>
                  </div>
                  <span className={`icono ${k.color}`} aria-hidden="true">
                    <i className={`bi ${k.icono}`}></i>
                  </span>
                </div>
              ))}
        </div>

        <div className="panel-columnas">
          {/* Pedidos recientes */}
          <section className="card">
            <div className="card-header d-flex align-items-center justify-content-between">
              <span>Pedidos recientes</span>
              <Link to="/ConsultarPedido" className="btn btn-outline-primary btn-sm">
                Ver todos
              </Link>
            </div>

            {cargando ? (
              <div className="card-body pila-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div className="esqueleto" style={{ height: 38 }} key={i} />
                ))}
              </div>
            ) : recientes.length === 0 ? (
              <div className="estado-vacio">
                <i className="bi bi-inbox" aria-hidden="true"></i>
                <h3>Aún no hay pedidos</h3>
                <p>Cuando registres el primer pedido aparecerá aquí.</p>
              </div>
            ) : (
              <div className="tabla-envoltura">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Pedido</th>
                      <th>Cliente</th>
                      <th>Tipo</th>
                      <th>Inicio</th>
                      <th className="text-end">Total</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recientes.map((p) => (
                      <tr key={p.id_pedido}>
                        <td className="cifras fw-semibold">#{p.id_pedido}</td>
                        <td>{p.nombre_cliente}</td>
                        <td className="texto-suave">{p.nombre_tipo_pedido}</td>
                        <td className="texto-suave cifras">{fechaCorta(p.fecha_inicio_pedido)}</td>
                        <td className="text-end cifras fw-semibold">
                          {moneda.format(Number(p.precio_total_pedido || 0))}
                        </td>
                        <td>
                          <span className={`pastilla ${claseEstado(p.estado_pedido)}`}>
                            {p.estado_pedido}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Accesos rapidos */}
          <section className="card">
            <div className="card-header">Accesos rápidos</div>
            <div className="card-body pila-1">
              {MODULOS.map((m) => (
                <button
                  type="button"
                  className="acceso-rapido"
                  key={m.ruta}
                  onClick={() => navigate(m.ruta)}
                >
                  <span className="icono" aria-hidden="true">
                    <i className={`bi ${m.icono}`}></i>
                  </span>
                  <span className="nombre">{m.nombre}</span>
                  <i className="bi bi-chevron-right flecha" aria-hidden="true"></i>
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
