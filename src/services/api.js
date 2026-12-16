// src/services/api.js
// Capa de comunicación REST con el backend Spring Boot (ver Swagger en
// http://localhost:8090/swagger-ui.html). Todas las funciones devuelven
// promesas y adjuntan el token JWT cuando existe.

const API_URL = import.meta.env.VITE_API_URL || "/api";
const TOKEN_KEY = "distribuidora_gas_token";

/** Evento global que se emite cuando el backend rechaza un token vencido. */
export const SESSION_EXPIRED_EVENT = "distribuidora-gas:session-expired";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Lee el payload de un JWT sin validarlo (la validación real la hace el
 * backend). Se usa sólo para conocer la fecha de expiración en el cliente.
 */
export function decodeToken(token) {
  try {
    const payload = token.split(".")[1];
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/** Milisegundos que le quedan al token, o 0 si está vencido o es inválido. */
export function tokenRemainingMs(token, now = Date.now()) {
  const payload = token ? decodeToken(token) : null;
  if (!payload?.exp) return 0;
  return Math.max(0, payload.exp * 1000 - now);
}

export async function apiRequest(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error("No fue posible conectar con el servidor.");
  }

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    // Un 401 con token significa que la sesión ya no es válida.
    if (response.status === 401 && token && !path.startsWith("/auth/login")) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    const message =
      data?.mensaje ||
      data?.message ||
      data?.error ||
      (response.status === 401
        ? "Correo o contraseña incorrectos."
        : response.status === 403
          ? "No tienes permisos para realizar esta operación."
          : response.status === 404
            ? "El recurso solicitado no existe."
            : "No fue posible completar la solicitud.");
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

const json = (method, body) => ({ method, body: JSON.stringify(body) });

// El backend envía los montos como BigDecimal; los normalizamos a número.
const normalizeProduct = (p) => ({
  ...p,
  precio: Number(p.precio),
  stock: Number(p.stock),
  categoriaId: Number(p.categoriaId),
});

const normalizeOrder = (o) => ({
  ...o,
  total: Number(o.total),
  items: (o.items || []).map((item) => ({
    ...item,
    precioUnitario: Number(item.precioUnitario),
    subtotal: Number(item.subtotal),
  })),
});

const normalizeUser = (u) => ({ ...u, rol: String(u.rol || "").toLowerCase() });

const toProductPayload = (data) => ({
  nombre: data.nombre,
  descripcion: data.descripcion || "",
  precio: Number(data.precio),
  stock: Number(data.stock),
  imagen: data.imagen || "",
  destacado: Boolean(data.destacado),
  categoriaId: Number(data.categoriaId),
});

const toUserPayload = (data) => ({
  nombre: data.nombre,
  email: data.email,
  telefono: data.telefono,
  ...(data.password ? { password: data.password } : {}),
  rol: String(data.rol || "cliente").toUpperCase(),
});

export const authApi = {
  login: (email, password) => apiRequest("/auth/login", json("POST", { email, password })),
  register: (data) => apiRequest("/usuarios/registro", json("POST", data)),
  refresh: () => apiRequest("/auth/refresh", { method: "POST" }),
  me: () => apiRequest("/auth/me"),
};

export const categoriasApi = {
  list: () => apiRequest("/categorias"),
  get: (id) => apiRequest(`/categorias/${id}`),
  create: (data) => apiRequest("/categorias", json("POST", data)),
  update: (id, data) => apiRequest(`/categorias/${id}`, json("PUT", data)),
  remove: (id) => apiRequest(`/categorias/${id}`, { method: "DELETE" }),
};

export const productosApi = {
  list: async () => (await apiRequest("/productos")).map(normalizeProduct),
  get: async (id) => normalizeProduct(await apiRequest(`/productos/${id}`)),
  create: async (data) =>
    normalizeProduct(await apiRequest("/productos", json("POST", toProductPayload(data)))),
  update: async (id, data) =>
    normalizeProduct(await apiRequest(`/productos/${id}`, json("PUT", toProductPayload(data)))),
  remove: (id) => apiRequest(`/productos/${id}`, { method: "DELETE" }),
};

export const usuariosApi = {
  list: async () => (await apiRequest("/usuarios")).map(normalizeUser),
  create: async (data) =>
    normalizeUser(await apiRequest("/usuarios", json("POST", toUserPayload(data)))),
  update: async (id, data) =>
    normalizeUser(await apiRequest(`/usuarios/${id}`, json("PUT", toUserPayload(data)))),
  remove: (id) => apiRequest(`/usuarios/${id}`, { method: "DELETE" }),
};

export const ordenesApi = {
  list: async () => (await apiRequest("/ordenes")).map(normalizeOrder),
  get: async (id) => normalizeOrder(await apiRequest(`/ordenes/${id}`)),
  create: async (data) => normalizeOrder(await apiRequest("/ordenes", json("POST", data))),
  updateStatus: async (id, estado) =>
    normalizeOrder(await apiRequest(`/ordenes/${id}/estado`, json("PATCH", { estado }))),
  remove: (id) => apiRequest(`/ordenes/${id}`, { method: "DELETE" }),
};
