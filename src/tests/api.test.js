import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  SESSION_EXPIRED_EVENT,
  apiRequest,
  ordenesApi,
  productosApi,
  saveToken,
  tokenRemainingMs,
  usuariosApi,
} from "../services/api.js";
import { crearTokenFalso, simularFetch } from "./helpers/fakeApi.js";

beforeEach(() => localStorage.clear());
afterEach(() => vi.unstubAllGlobals());

describe("Servicio REST (api.js)", () => {
  it("adjunta el token JWT en la cabecera Authorization", async () => {
    const fetchMock = simularFetch({ "GET /usuarios": [200, []] });
    saveToken("abc.def.ghi");

    await usuariosApi.list();

    const [url, opciones] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/usuarios");
    expect(opciones.headers.Authorization).toBe("Bearer abc.def.ghi");
  });

  it("convierte los montos BigDecimal del backend a números", async () => {
    simularFetch({
      "GET /productos": [200, [{ id: 1, nombre: "Gas 11 kg", precio: "21500.00", stock: 3, categoriaId: 1 }]],
    });

    const [producto] = await productosApi.list();

    expect(producto.precio).toBe(21500);
    expect(producto.stock).toBe(3);
  });

  it("envía el producto con el formato que espera el backend", async () => {
    const fetchMock = simularFetch({
      "POST /productos": [201, { id: 9, nombre: "Nuevo", precio: 100, stock: 1, categoriaId: 2 }],
    });

    await productosApi.create({
      nombre: "Nuevo",
      precio: "100",
      stock: "1",
      categoriaId: "2",
      destacado: 1,
    });

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      nombre: "Nuevo",
      descripcion: "",
      precio: 100,
      stock: 1,
      imagen: "",
      destacado: true,
      categoriaId: 2,
    });
  });

  it("usa PATCH para cambiar el estado de una orden", async () => {
    const fetchMock = simularFetch({
      "PATCH /ordenes/3/estado": [200, { id: 3, total: "5000", estado: "Entregada", items: [] }],
    });

    const orden = await ordenesApi.updateStatus(3, "Entregada");

    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({ estado: "Entregada" });
    expect(orden.total).toBe(5000);
  });

  it("propaga el mensaje de error del backend y el código HTTP", async () => {
    simularFetch({ "DELETE /categorias/1": [409, { mensaje: "La categoría tiene productos asociados" }] });

    await expect(apiRequest("/categorias/1", { method: "DELETE" })).rejects.toMatchObject({
      message: "La categoría tiene productos asociados",
      status: 409,
    });
  });

  it("avisa que la sesión expiró cuando el backend responde 401 con token", async () => {
    simularFetch({ "GET /ordenes": [401, undefined] });
    saveToken("token.vencido.x");
    const listener = vi.fn();
    window.addEventListener(SESSION_EXPIRED_EVENT, listener);

    await expect(ordenesApi.list()).rejects.toThrow();

    expect(listener).toHaveBeenCalledTimes(1);
    window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
  });

  it("muestra un mensaje claro si el servidor no está disponible", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(productosApi.list()).rejects.toThrow("No fue posible conectar con el servidor.");
  });

  it("calcula el tiempo restante de un token JWT", () => {
    expect(tokenRemainingMs(crearTokenFalso(120))).toBeGreaterThan(100 * 1000);
    expect(tokenRemainingMs(crearTokenFalso(-10))).toBe(0);
    expect(tokenRemainingMs("no-es-un-jwt")).toBe(0);
    expect(tokenRemainingMs(null)).toBe(0);
  });
});
