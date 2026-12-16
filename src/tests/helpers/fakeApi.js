// src/tests/helpers/fakeApi.js
// Utilidades para simular el backend en las pruebas (fetch y tokens JWT).
import { vi } from "vitest";

/** Crea un JWT de prueba (firma falsa) que expira en `segundos`. */
export function crearTokenFalso(segundos = 3600, sub = "cliente@gas.cl") {
  const base64 = (obj) =>
    btoa(JSON.stringify(obj)).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  const exp = Math.floor(Date.now() / 1000) + segundos;
  return `${base64({ alg: "HS256" })}.${base64({ sub, exp })}.firma`;
}

/** Respuesta HTTP mínima compatible con lo que usa services/api.js. */
export function respuesta(status, body) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: () => (body === undefined ? "" : "application/json"),
    },
    json: async () => body,
  };
}

/**
 * Reemplaza fetch global por una función que responde según
 * "MÉTODO /ruta" → [status, body].
 */
export function simularFetch(rutas) {
  const fetchMock = vi.fn(async (url, options = {}) => {
    const metodo = options.method || "GET";
    const ruta = url.replace(/^\/api/, "");
    const clave = `${metodo} ${ruta}`;
    const definida = rutas[clave];
    if (!definida) return respuesta(404, { mensaje: `Ruta no simulada: ${clave}` });
    const [status, body] =
      typeof definida === "function" ? definida(options) : definida;
    return respuesta(status, body);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}
