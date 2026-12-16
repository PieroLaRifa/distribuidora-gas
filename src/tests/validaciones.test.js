import { describe, expect, it } from "vitest";
import {
  limpiarErrores,
  validarEmail,
  validarRequerido,
  validarTelefono,
} from "../utils/validaciones.js";

describe("Validaciones de formularios", () => {
  it("valida el formato del correo", () => {
    expect(validarEmail("")).toMatch(/obligatorio/);
    expect(validarEmail("sin-arroba.cl")).toMatch(/correo válido/);
    expect(validarEmail("a@b")).toMatch(/correo válido/);
    expect(validarEmail(" cliente@gas.cl ")).toBe("");
  });

  it("valida teléfonos chilenos", () => {
    expect(validarTelefono("")).toMatch(/obligatorio/);
    expect(validarTelefono("123")).toMatch(/teléfono válido/);
    expect(validarTelefono("abc12345678")).toMatch(/teléfono válido/);
    expect(validarTelefono("+56 9 1234 5678")).toBe("");
    expect(validarTelefono("912345678")).toBe("");
  });

  it("valida campos obligatorios y su largo mínimo", () => {
    expect(validarRequerido("   ", "El nombre")).toBe("El nombre es obligatorio.");
    expect(validarRequerido("Al", "El nombre", 3)).toBe(
      "El nombre debe tener al menos 3 caracteres."
    );
    expect(validarRequerido("Ana", "El nombre", 3)).toBe("");
  });

  it("elimina los campos sin error", () => {
    expect(limpiarErrores({ a: "", b: "Error", c: "" })).toEqual({ b: "Error" });
  });
});
