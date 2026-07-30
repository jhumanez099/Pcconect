-- =====================================================================
-- pcconect_db - Sistema de gestion de pedidos
--
-- ESQUEMA RECONSTRUIDO a partir de las consultas de backend/src/models.
-- El repositorio nunca incluyo un dump (revisado en todo el historial de
-- git), asi que los nombres de tablas y columnas salen de los INSERT /
-- SELECT / UPDATE reales, pero los TIPOS de dato son una estimacion.
-- =====================================================================

DROP DATABASE IF EXISTS pcconect_db;
CREATE DATABASE pcconect_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE pcconect_db;

-- ---------------------------------------------------------------------
-- Catalogos
-- ---------------------------------------------------------------------

CREATE TABLE tipo_usuario (
  id_tipo_usuario INT AUTO_INCREMENT PRIMARY KEY,
  nombre_tipo_usuario VARCHAR(100) NOT NULL
);

CREATE TABLE tipo_equipo (
  id_tipo_equipo INT AUTO_INCREMENT PRIMARY KEY,
  nombre_tipo_equipo VARCHAR(100) NOT NULL
);

CREATE TABLE tipo_pedido (
  id_tipo_pedido INT AUTO_INCREMENT PRIMARY KEY,
  nombre_tipo_pedido VARCHAR(100) NOT NULL
);

-- ---------------------------------------------------------------------
-- Entidades principales
-- ---------------------------------------------------------------------

CREATE TABLE clientes (
  id_cliente INT AUTO_INCREMENT PRIMARY KEY,
  nombre_cliente VARCHAR(150) NOT NULL,
  direccion_cliente VARCHAR(200),
  telefono_cliente VARCHAR(30),
  correo_cliente VARCHAR(150),
  encargado_cliente VARCHAR(150),
  estado_cliente VARCHAR(20) DEFAULT 'activo'
);

-- El login busca por correo_usuario (models/User.js:38), de ahi el UNIQUE.
-- La contrasena se guarda hasheada con bcrypt (auth.controller.js:28).
CREATE TABLE usuarios (
  id_usuario INT AUTO_INCREMENT PRIMARY KEY,
  id_tipo_usuario INT,
  nombre_usuario VARCHAR(150) NOT NULL,
  correo_usuario VARCHAR(150) NOT NULL UNIQUE,
  contraseña_usuario VARCHAR(255) NOT NULL,
  telefono_usuario VARCHAR(30),
  cargo_usuario VARCHAR(100),
  estado_usuario VARCHAR(20) DEFAULT 'activo',
  FOREIGN KEY (id_tipo_usuario) REFERENCES tipo_usuario(id_tipo_usuario)
);

CREATE TABLE equipos (
  id_equipo INT AUTO_INCREMENT PRIMARY KEY,
  id_tipo_equipo INT,
  modelo_equipo VARCHAR(150) NOT NULL,
  marca_equipo VARCHAR(100),
  especificaciones_equipo TEXT,
  fecha_compra_equipo DATE,
  estado_equipo VARCHAR(20) DEFAULT 'disponible',
  FOREIGN KEY (id_tipo_equipo) REFERENCES tipo_equipo(id_tipo_equipo)
);

CREATE TABLE pedidos (
  id_pedido INT AUTO_INCREMENT PRIMARY KEY,
  fecha_inicio_pedido DATE,
  fecha_fin_pedido DATE,
  precio_total_pedido DECIMAL(12,2) DEFAULT 0,
  estado_pedido VARCHAR(30) DEFAULT 'pendiente',
  id_cliente INT,
  id_usuario INT,
  id_tipo_pedido INT,
  motivo_pedido TEXT,
  FOREIGN KEY (id_cliente)    REFERENCES clientes(id_cliente),
  FOREIGN KEY (id_usuario)    REFERENCES usuarios(id_usuario),
  FOREIGN KEY (id_tipo_pedido) REFERENCES tipo_pedido(id_tipo_pedido)
);

-- Lineas de cada pedido (models/Order.js:88)
CREATE TABLE detalle_pedido (
  id_detalle_pedido INT AUTO_INCREMENT PRIMARY KEY,
  id_pedido INT,
  id_equipo INT,
  cantidad_detalle_pedido INT DEFAULT 1,
  precio_unitario_detalle_pedido DECIMAL(12,2) DEFAULT 0,
  subtotal_detalle_pedido DECIMAL(12,2) DEFAULT 0,
  fecha_inicio_detalle_pedido DATE,
  fecha_fin_detalle_pedido DATE,
  FOREIGN KEY (id_pedido) REFERENCES pedidos(id_pedido),
  FOREIGN KEY (id_equipo) REFERENCES equipos(id_equipo)
);

-- =====================================================================
-- DATOS DE PRUEBA
-- =====================================================================

INSERT INTO tipo_usuario (id_tipo_usuario, nombre_tipo_usuario) VALUES
  (1, 'Administrador'),
  (2, 'Tecnico'),
  (3, 'Vendedor'),
  (4, 'Supervisor'),
  -- OJO: el id 12 existe a proposito. auth.controller.js:32 tiene quemado
  -- `id_tipo_usuario: 12` al registrar, asi que sin esta fila el endpoint
  -- POST /api/auth/register falla por violacion de llave foranea.
  (12, 'Usuario registrado');

INSERT INTO tipo_equipo (nombre_tipo_equipo) VALUES
  ('Portatil'),
  ('Computador de escritorio'),
  ('Impresora'),
  ('Monitor'),
  ('Servidor');

INSERT INTO tipo_pedido (nombre_tipo_pedido) VALUES
  ('Alquiler'),
  ('Mantenimiento'),
  ('Reparacion'),
  ('Venta');

-- Usuario de prueba. Correo: admin@pcconect.com  Contrasena: admin123
-- El hash corresponde a "admin123" generado con bcryptjs (10 rondas).
INSERT INTO usuarios (id_tipo_usuario, nombre_usuario, correo_usuario, contraseña_usuario, telefono_usuario, cargo_usuario, estado_usuario) VALUES
  (1, 'Kevin Ospinal', 'admin@pcconect.com', '$2a$10$5GrQS9fIZMFExV5FxpoQruP7eERuXb9E.cODQBaM9O6eUzrKMCIcW', '3001234567', 'Administrador', 'activo');

INSERT INTO clientes (nombre_cliente, direccion_cliente, telefono_cliente, correo_cliente, encargado_cliente, estado_cliente) VALUES
  ('Comercializadora Andina', 'Calle 15 # 30-45', '6042223344', 'contacto@andina.com', 'Laura Gomez', 'activo'),
  ('Inversiones del Valle', 'Carrera 80 # 12-10', '6045556677', 'compras@delvalle.com', 'Carlos Ramirez', 'activo'),
  ('Distribuidora Pacifico', 'Avenida 6 # 22-18', '6048889900', 'info@pacifico.com', 'Marta Jimenez', 'activo');

INSERT INTO equipos (id_tipo_equipo, modelo_equipo, marca_equipo, especificaciones_equipo, fecha_compra_equipo, estado_equipo) VALUES
  (1, 'ThinkPad T14', 'Lenovo', 'Ryzen 7, 16GB RAM, 512GB SSD', '2025-03-10', 'disponible'),
  (1, 'Latitude 5440', 'Dell', 'Core i5, 8GB RAM, 256GB SSD', '2025-05-22', 'disponible'),
  (2, 'OptiPlex 7010', 'Dell', 'Core i7, 32GB RAM, 1TB SSD', '2024-11-05', 'disponible'),
  (3, 'LaserJet Pro M404', 'HP', 'Monocromatica, red y USB', '2025-01-18', 'disponible'),
  (4, 'ProArt PA248', 'Asus', '24 pulgadas, 1920x1200, IPS', '2025-02-27', 'disponible');

INSERT INTO pedidos (fecha_inicio_pedido, fecha_fin_pedido, precio_total_pedido, estado_pedido, id_cliente, id_usuario, id_tipo_pedido, motivo_pedido) VALUES
  ('2026-07-01', '2026-07-31', 1500000.00, 'activo', 1, 1, 1, 'Alquiler mensual de equipos para oficina'),
  ('2026-07-15', '2026-07-20', 350000.00, 'pendiente', 2, 1, 2, 'Mantenimiento preventivo de impresoras');

INSERT INTO detalle_pedido (id_pedido, id_equipo, cantidad_detalle_pedido, precio_unitario_detalle_pedido, subtotal_detalle_pedido, fecha_inicio_detalle_pedido, fecha_fin_detalle_pedido) VALUES
  (1, 1, 2, 500000.00, 1000000.00, '2026-07-01', '2026-07-31'),
  (1, 3, 1, 500000.00,  500000.00, '2026-07-01', '2026-07-31'),
  (2, 4, 1, 350000.00,  350000.00, '2026-07-15', '2026-07-20');
