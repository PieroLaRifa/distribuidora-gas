-- ============================================================================
-- Distribuidora de Gas El Volcán - Script de base de datos (MySQL 8)
-- ----------------------------------------------------------------------------
-- 1. Crea la base de datos y el usuario que usa el backend.
-- 2. Crea las tablas (equivalentes a las entidades JPA).
--
-- Los datos iniciales (admin, cliente demo, categorías y productos) los carga
-- automáticamente el backend al iniciar (clase DataInitializer), porque las
-- contraseñas se guardan cifradas con BCrypt. Si prefieres cargarlos a mano,
-- ejecuta además 02_datos_iniciales.sql.
--
-- Uso:  mysql -u root -p < database/01_crear_base_datos.sql
-- (Si usas docker-compose, la base y el usuario ya se crean solos.)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS elvolcan
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE USER IF NOT EXISTS 'elvolcan_user'@'%' IDENTIFIED BY 'elvolcan_dev_2026';
GRANT ALL PRIVILEGES ON elvolcan.* TO 'elvolcan_user'@'%';
FLUSH PRIVILEGES;

USE elvolcan;

CREATE TABLE IF NOT EXISTS usuarios (
  id              BIGINT       NOT NULL AUTO_INCREMENT,
  nombre          VARCHAR(100) NOT NULL,
  email           VARCHAR(150) NOT NULL,
  password        VARCHAR(255) NOT NULL,
  telefono        VARCHAR(30)  NOT NULL,
  rol             VARCHAR(20)  NOT NULL,
  fecha_registro  DATETIME(6)  NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uk_usuarios_email UNIQUE (email),
  CONSTRAINT ck_usuarios_rol CHECK (rol IN ('ADMIN', 'CLIENTE'))
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categorias (
  id           BIGINT       NOT NULL AUTO_INCREMENT,
  nombre       VARCHAR(100) NOT NULL,
  descripcion  VARCHAR(255),
  PRIMARY KEY (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS productos (
  id            BIGINT         NOT NULL AUTO_INCREMENT,
  nombre        VARCHAR(150)   NOT NULL,
  descripcion   VARCHAR(500),
  precio        DECIMAL(12,2)  NOT NULL,
  stock         INT            NOT NULL,
  imagen        VARCHAR(500),
  destacado     BIT            NOT NULL,
  categoria_id  BIGINT         NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_productos_categoria FOREIGN KEY (categoria_id) REFERENCES categorias (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ordenes (
  id                      BIGINT         NOT NULL AUTO_INCREMENT,
  numero_orden            VARCHAR(20)    NOT NULL,
  usuario_id              BIGINT,
  cliente_nombre          VARCHAR(100)   NOT NULL,
  cliente_email           VARCHAR(150)   NOT NULL,
  cliente_telefono        VARCHAR(30),
  direccion_calle         VARCHAR(150)   NOT NULL,
  direccion_depto         VARCHAR(50),
  direccion_comuna        VARCHAR(100)   NOT NULL,
  direccion_indicaciones  VARCHAR(255),
  total                   DECIMAL(12,2)  NOT NULL,
  estado                  VARCHAR(30)    NOT NULL,
  fecha                   DATETIME(6)    NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT uk_ordenes_numero UNIQUE (numero_orden),
  CONSTRAINT fk_ordenes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS detalles_orden (
  id               BIGINT         NOT NULL AUTO_INCREMENT,
  orden_id         BIGINT         NOT NULL,
  producto_id      BIGINT         NOT NULL,
  nombre_producto  VARCHAR(150)   NOT NULL,
  precio_unitario  DECIMAL(12,2)  NOT NULL,
  cantidad         INT            NOT NULL,
  subtotal         DECIMAL(12,2)  NOT NULL,
  PRIMARY KEY (id),
  CONSTRAINT fk_detalle_orden FOREIGN KEY (orden_id) REFERENCES ordenes (id),
  CONSTRAINT fk_detalle_producto FOREIGN KEY (producto_id) REFERENCES productos (id)
) ENGINE=InnoDB;
