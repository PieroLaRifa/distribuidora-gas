# Distribuidora de Gas El Volcán

Tienda online fullstack para una distribuidora de gas licuado (DSY1104 – Desarrollo Fullstack II).

| Capa | Tecnología |
| --- | --- |
| Frontend | React 19 + Vite + React Router + Bootstrap 5 (responsivo) |
| Backend | Spring Boot 4 (Java 21) + Spring Security + JWT + Spring Data JPA |
| Base de datos | MySQL 8 (persistente) |
| Documentación API | Swagger / OpenAPI (springdoc) |
| Pruebas | Vitest + React Testing Library (front) · JUnit 5 + MockMvc + H2 (back) |

## Estructura del repositorio

```
.
├── src/                  # Frontend React
│   ├── components/       # Header, Footer, ProtectedRoute, LoadingState…
│   ├── context/          # AuthContext (sesión JWT) y CartContext (carrito)
│   ├── hooks/            # useApiData: carga de datos desde la API
│   ├── pages/            # Páginas públicas y panel admin (pages/admin)
│   ├── services/api.js   # Cliente REST: auth, productos, categorías, usuarios, órdenes
│   ├── utils/            # Validaciones de formularios
│   └── tests/            # Pruebas unitarias del frontend
├── backend/              # API REST Spring Boot
│   ├── database/         # Scripts SQL (creación de BD y datos iniciales)
│   └── src/main/java/cl/elvolcan/backend/
│       ├── controller/   # Endpoints REST documentados con Swagger
│       ├── service/      # Lógica de negocio + JWT
│       ├── entity/ dto/ mapper/ repository/ exception/ config/
├── docs/postman/         # Colección Postman de la API
└── docker-compose.yml    # MySQL 8 listo para usar
```

## Requisitos

- Node.js 20 o superior y npm
- Java 21 (el proyecto incluye Maven Wrapper, no hace falta instalar Maven)
- MySQL 8, **o** Docker para levantarlo con `docker-compose`

## Cómo ejecutar el proyecto

### 1. Base de datos

**Opción A – Docker (recomendada)**

```bash
docker compose up -d
```

Crea la base `elvolcan` y el usuario `elvolcan_user` en el puerto **3307**.

**Opción B – MySQL instalado localmente**

```bash
mysql -u root -p < backend/database/01_crear_base_datos.sql
```

Luego ajusta el puerto en `backend/src/main/resources/application.properties`
(`spring.datasource.url`) si tu MySQL usa el 3306.

### 2. Backend (puerto 8090)

```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

Al iniciar por primera vez, el backend crea las tablas y carga los datos iniciales
(clase `DataInitializer`): 3 categorías, 10 productos y los usuarios de prueba.

- Swagger UI: <http://localhost:8090/swagger-ui.html>
- OpenAPI JSON: <http://localhost:8090/v3/api-docs>

### 3. Frontend (puerto 5173)

```bash
npm install
npm run dev
```

Abre <http://localhost:5173>. Vite redirige las llamadas `/api` al backend
(ver `vite.config.js`). Para apuntar a otro servidor, define `VITE_API_URL`
(por ejemplo `VITE_API_URL=http://localhost:8090/api`).

## Usuarios de prueba

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@gas.cl` | `admin123` |
| Cliente | `cliente@gas.cl` | `cliente123` |

## Funcionalidades

**Público / cliente**
- Inicio con productos destacados, catálogo con búsqueda y filtro por categoría, detalle de producto.
- Carrito persistente y checkout con validación de campos; la orden se guarda en MySQL y descuenta stock.
- Página de pago exitoso / pago rechazado (por ejemplo, si no hay stock).
- Registro e inicio de sesión con validaciones (formato de correo, teléfono, contraseña).
- Páginas Nosotros (con video embebido), Blog y Contacto (formulario validado con sugerencias de asunto).

**Administrador** (`/admin`, sólo rol ADMIN)
- Dashboard con indicadores reales (productos, usuarios, órdenes, ventas, bajo stock).
- CRUD de productos, categorías y usuarios; gestión de estados y eliminación de órdenes.

## Seguridad (JWT y roles)

- `POST /api/auth/login` entrega un token JWT firmado (HS256) con el rol del usuario; expira en 1 hora.
- `POST /api/auth/refresh` renueva el token; el frontend lo hace automáticamente 5 minutos antes de que expire.
- `GET /api/auth/me` devuelve el usuario dueño del token.
- Contraseñas cifradas con BCrypt. Sesión *stateless*.
- Lectura de productos y categorías y creación de órdenes son públicas; el resto requiere rol `ADMIN`.
- Sin token o con token inválido la API responde **401**; con rol insuficiente, **403**.
- En el frontend la sesión se guarda en `localStorage` y se mantiene al recargar mientras el token esté vigente;
  `ProtectedRoute` restringe `/admin` al rol administrador y, si el backend responde 401, se cierra la sesión.

## Endpoints principales

| Recurso | Endpoints |
| --- | --- |
| Auth | `POST /api/auth/login`, `POST /api/auth/refresh`, `GET /api/auth/me` |
| Usuarios | `POST /api/usuarios/registro`, `GET/POST /api/usuarios`, `GET/PUT/DELETE /api/usuarios/{id}` |
| Categorías | `GET/POST /api/categorias`, `GET/PUT/DELETE /api/categorias/{id}` |
| Productos | `GET/POST /api/productos`, `GET/PUT/DELETE /api/productos/{id}` |
| Órdenes | `GET/POST /api/ordenes`, `GET/DELETE /api/ordenes/{id}`, `GET /api/ordenes/numero/{numero}`, `PATCH /api/ordenes/{id}/estado` |

El detalle de cada endpoint (cuerpos, respuestas y códigos) está en Swagger.

## Pruebas

```bash
# Frontend
npm test                 # modo watch
npm run test:coverage    # una pasada con reporte de cobertura

# Backend (usa H2 en memoria, no necesita MySQL)
cd backend && ./mvnw test
```

## Comandos útiles

```bash
npm run lint
npm run build
```
