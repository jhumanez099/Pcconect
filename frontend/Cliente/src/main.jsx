// src/main.jsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";

// ✅ Bootstrap CSS
import "bootstrap/dist/css/bootstrap.min.css";

// ✅ Bootstrap JS para funcionalidad (opcional)
import "bootstrap/dist/js/bootstrap.bundle.min.js";

// ✅ Bootstrap Icons (ahora correctamente instalado)
import "bootstrap-icons/font/bootstrap-icons.css";

// ✅ Sistema de diseño propio.
// Va DESPUES de Bootstrap a proposito: estas hojas redefinen sus valores por
// defecto, y con la misma especificidad gana la que se carga de ultimas.
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/componentes.css";
import "./styles/shell.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
