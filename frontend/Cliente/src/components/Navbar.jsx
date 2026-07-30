import { useContext, useEffect, useRef, useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

/**
 * Shell de la aplicacion: barra lateral fija + barra superior.
 *
 * Se sigue exportando como NavBar porque las 22 paginas ya lo importan asi;
 * cambiarlo obligaria a editarlas una por una.
 *
 * El desplazamiento del contenido se hace agregando la clase `con-shell` al
 * <body> (ver base.css) en vez de envolver a las paginas, porque cada una
 * tiene un markup distinto: main.container, div.container, div.d-flex...
 */

const GRUPOS = [
  {
    titulo: "General",
    enlaces: [
      { nombre: "Inicio", ruta: "/MenuPrincipal", icono: "bi-grid-1x2" },
      { nombre: "Clientes", ruta: "/MenuCliente", icono: "bi-people" },
      { nombre: "Usuarios", ruta: "/MenuUsuario", icono: "bi-person-badge" },
    ],
  },
  {
    titulo: "Operacion",
    enlaces: [
      { nombre: "Pedidos", ruta: "/MenuPedido", icono: "bi-bag-check" },
      { nombre: "Equipos", ruta: "/MenuEquipo", icono: "bi-hdd-network" },
    ],
  },
  {
    titulo: "Configuracion",
    enlaces: [
      { nombre: "Tipos de pedido", ruta: "/MenuTipoPedido", icono: "bi-clipboard-check" },
      { nombre: "Tipos de equipo", ruta: "/MenuTipoEquipo", icono: "bi-gear" },
      { nombre: "Tipos de usuario", ruta: "/MenuTipoUsuario", icono: "bi-person-gear" },
    ],
  },
];

// Rutas de detalle que deben marcar activo su modulo en la barra lateral
const PERTENECE_A = {
  "/MenuCliente": ["/CrearCliente", "/ConsultarCliente"],
  "/MenuUsuario": ["/CrearUsuario", "/ConsultarUsuario"],
  "/MenuPedido": ["/CrearPedido", "/ConsultarPedido"],
  "/MenuEquipo": ["/CrearEquipo", "/ConsultarEquipo"],
  "/MenuTipoPedido": ["/CrearTipoPedido", "/ConsultarTipoPedido"],
  "/MenuTipoEquipo": ["/CrearTipoEquipo", "/ConsultarTipoEquipo"],
  "/MenuTipoUsuario": ["/CrearTipoUsuario", "/ConsultarTipoUsuario"],
};

export default function NavBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useContext(AuthContext);

  const [menuAbierto, setMenuAbierto] = useState(false);   // menu de usuario
  const [barraAbierta, setBarraAbierta] = useState(false); // barra lateral en movil
  const menuRef = useRef(null);

  // Reserva el espacio del shell mientras esta montado
  useEffect(() => {
    document.body.classList.add("con-shell");
    return () => document.body.classList.remove("con-shell");
  }, []);

  // Cierra la barra lateral al navegar (relevante en movil)
  useEffect(() => {
    setBarraAbierta(false);
  }, [location.pathname]);

  // Cierra el menu de usuario al hacer clic fuera o pulsar Escape
  useEffect(() => {
    if (!menuAbierto) return;

    const alHacerClic = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuAbierto(false);
      }
    };
    const alPulsar = (e) => {
      if (e.key === "Escape") setMenuAbierto(false);
    };

    document.addEventListener("mousedown", alHacerClic);
    document.addEventListener("keydown", alPulsar);
    return () => {
      document.removeEventListener("mousedown", alHacerClic);
      document.removeEventListener("keydown", alPulsar);
    };
  }, [menuAbierto]);

  const esActivo = (ruta) =>
    location.pathname === ruta || (PERTENECE_A[ruta] || []).includes(location.pathname);

  const cerrarSesion = async () => {
    try {
      const respuesta = await fetch("http://localhost:3001/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (respuesta.ok) {
        setUser(null);
        navigate("/");
      } else {
        console.error("Error al cerrar sesión");
      }
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
    }
  };

  const nombre = user?.nombre || user?.nombre_usuario || "Usuario";
  const iniciales = nombre
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <>
      <aside className={`sidebar ${barraAbierta ? "abierta" : ""}`}>
        <Link to="/MenuPrincipal" className="sidebar-marca">
          <span className="sidebar-logo">
            <i className="bi bi-pc-display" aria-hidden="true"></i>
          </span>
          <span>
            <span className="nombre d-block">PCCONECT</span>
            <span className="lema">Gestión de pedidos</span>
          </span>
        </Link>

        <nav className="sidebar-nav" aria-label="Navegación principal">
          {GRUPOS.map((grupo) => (
            <div className="sidebar-grupo" key={grupo.titulo}>
              <p className="sidebar-grupo-titulo">{grupo.titulo}</p>
              {grupo.enlaces.map((enlace) => (
                <Link
                  key={enlace.ruta}
                  to={enlace.ruta}
                  className={`sidebar-enlace ${esActivo(enlace.ruta) ? "activo" : ""}`}
                  aria-current={esActivo(enlace.ruta) ? "page" : undefined}
                >
                  <i className={`bi ${enlace.icono}`} aria-hidden="true"></i>
                  {enlace.nombre}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-pie">
          <span>PCCONECT</span>
          <span>v1.0</span>
        </div>
      </aside>

      {barraAbierta && (
        <div className="sidebar-velo" onClick={() => setBarraAbierta(false)} aria-hidden="true" />
      )}

      <header className="topbar">
        <button
          type="button"
          className="topbar-boton-menu d-lg-none"
          onClick={() => setBarraAbierta((v) => !v)}
          aria-label="Abrir menú"
        >
          <i className="bi bi-list" aria-hidden="true"></i>
        </button>

        <div className="topbar-derecha">
          {user && (
            <div className="usuario-menu" ref={menuRef}>
              <button
                type="button"
                className="usuario-boton"
                onClick={() => setMenuAbierto((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={menuAbierto}
              >
                <span className="avatar">{iniciales || "U"}</span>
                <span className="d-none d-sm-inline">{nombre}</span>
                <i className="bi bi-chevron-down" style={{ fontSize: ".7rem" }} aria-hidden="true"></i>
              </button>

              {menuAbierto && (
                <div className="usuario-panel" role="menu">
                  <div className="cabecera">
                    <div className="nombre">{nombre}</div>
                    {user?.correo_usuario && (
                      <div className="correo">{user.correo_usuario}</div>
                    )}
                  </div>
                  <button type="button" onClick={cerrarSesion} role="menuitem">
                    <i className="bi bi-box-arrow-right" aria-hidden="true"></i>
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </header>
    </>
  );
}
