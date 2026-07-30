import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './styles.css';

// Nota: el formulario de registro que vivia aqui comentado se retiro para
// dejar el archivo legible. Sigue disponible en el historial de git.

export default function LoginRegister() {
    const navigate = useNavigate();
    const { setUser } = useContext(AuthContext);

    const [verClave, setVerClave] = useState(false);
    const [correo, setCorreo] = useState("");
    const [clave, setClave] = useState("");
    const [error, setError] = useState("");
    const [enviando, setEnviando] = useState(false);

    // El shell agrega `con-shell` al body; el login no lleva shell.
    useEffect(() => {
        document.body.classList.remove("con-shell");
    }, []);

    const iniciarSesion = async (e) => {
        e.preventDefault();
        setError("");

        if (!correo || !clave) {
            setError("Ingresa tu correo y tu contraseña.");
            return;
        }

        setEnviando(true);

        try {
            const res = await fetch("http://localhost:3001/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    correo_usuario: correo,
                    contraseña_usuario: clave,
                }),
            });

            if (res.ok) {
                const perfil = await fetch("http://localhost:3001/api/auth/profile", {
                    credentials: "include",
                });
                const data = await perfil.json();
                setUser(data.user);
                navigate("/MenuPrincipal");
            } else {
                const data = await res.json();
                setError(data.message || "Credenciales inválidas.");
            }
        } catch (error) {
            console.error("Error en login:", error);
            setError("No se pudo conectar con el servidor. Verifica que el backend esté activo.");
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="acceso">
            {/* Panel de marca */}
            <aside className="acceso-marca">
                <div className="acceso-logo">
                    <span className="marca-icono">
                        <i className="bi bi-pc-display" aria-hidden="true"></i>
                    </span>
                    <span className="marca-texto">PCCONECT</span>
                </div>

                <div className="acceso-titular">
                    <h2>Gestiona pedidos, equipos y clientes desde un solo lugar.</h2>
                    <p>
                        Centraliza el alquiler y mantenimiento de equipos, controla el estado
                        de cada pedido y mantén tu inventario al día.
                    </p>

                    <ul className="acceso-puntos">
                        <li>
                            <i className="bi bi-bag-check" aria-hidden="true"></i>
                            Seguimiento de pedidos en tiempo real
                        </li>
                        <li>
                            <i className="bi bi-hdd-network" aria-hidden="true"></i>
                            Inventario de equipos y tipos
                        </li>
                        <li>
                            <i className="bi bi-shield-lock" aria-hidden="true"></i>
                            Acceso protegido con JWT
                        </li>
                    </ul>
                </div>

                <p className="acceso-pie">© {new Date().getFullYear()} PCCONECT · Sistema de gestión de pedidos</p>
            </aside>

            {/* Formulario */}
            <main className="acceso-form">
                <div className="acceso-caja aparecer">
                    <h1>Iniciar sesión</h1>
                    <p className="intro">Ingresa tus credenciales para continuar.</p>

                    {error && (
                        <div className="alert alert-danger mb-4" role="alert">
                            <i className="bi bi-exclamation-circle me-2" aria-hidden="true"></i>
                            {error}
                        </div>
                    )}

                    <form onSubmit={iniciarSesion} noValidate>
                        <div className="campo">
                            <label className="form-label" htmlFor="correo">Correo electrónico</label>
                            <input
                                id="correo"
                                type="email"
                                className="form-control"
                                placeholder="tucorreo@empresa.com"
                                autoComplete="username"
                                value={correo}
                                onChange={(e) => setCorreo(e.target.value)}
                            />
                        </div>

                        <div className="campo">
                            <label className="form-label" htmlFor="clave">Contraseña</label>
                            <div className="campo-clave">
                                <input
                                    id="clave"
                                    type={verClave ? "text" : "password"}
                                    className="form-control"
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                    value={clave}
                                    onChange={(e) => setClave(e.target.value)}
                                />
                                <button
                                    type="button"
                                    className="ojo"
                                    onClick={() => setVerClave((v) => !v)}
                                    aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                                >
                                    <i className={`bi ${verClave ? "bi-eye-slash" : "bi-eye"}`} aria-hidden="true"></i>
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary btn-lg w-100"
                            disabled={enviando}
                        >
                            {enviando ? (
                                <>
                                    <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                                    Entrando…
                                </>
                            ) : (
                                <>
                                    Entrar
                                    <i className="bi bi-arrow-right" aria-hidden="true"></i>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="acceso-demo">
                        <strong>Cuenta de demostración</strong><br />
                        Correo: admin@pcconect.com<br />
                        Contraseña: admin123
                    </div>
                </div>
            </main>
        </div>
    );
}
