// src/utils/validaciones.js
// Reglas de validación compartidas por los formularios del sitio.

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
// Acepta formatos chilenos como +56 9 1234 5678, 912345678 o 22 123 4567.
export const TELEFONO_REGEX = /^\+?[\d\s-]{8,15}$/;

export function validarEmail(valor) {
  const email = String(valor || "").trim();
  if (!email) return "El correo es obligatorio.";
  if (!EMAIL_REGEX.test(email)) return "Ingresa un correo válido, por ejemplo nombre@correo.cl.";
  return "";
}

export function validarTelefono(valor) {
  const telefono = String(valor || "").trim();
  if (!telefono) return "El teléfono es obligatorio.";
  if (!TELEFONO_REGEX.test(telefono)) return "Ingresa un teléfono válido, por ejemplo +56 9 1234 5678.";
  return "";
}

export function validarRequerido(valor, campo, minimo = 1) {
  const texto = String(valor || "").trim();
  if (!texto) return `${campo} es obligatorio.`;
  if (texto.length < minimo) return `${campo} debe tener al menos ${minimo} caracteres.`;
  return "";
}

/** Elimina las claves sin mensaje para saber si el formulario es válido. */
export function limpiarErrores(errores) {
  return Object.fromEntries(Object.entries(errores).filter(([, msg]) => msg));
}
