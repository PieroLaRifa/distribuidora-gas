// src/pages/Contact.jsx
import { useState } from "react";
import {
  limpiarErrores,
  validarEmail,
  validarRequerido,
} from "../utils/validaciones.js";

const formularioInicial = { nombre: "", email: "", asunto: "", mensaje: "" };
const ASUNTOS = ["Consulta sobre un pedido", "Cotización", "Reclamo", "Otro"];
const MAX_MENSAJE = 500;

function validarContacto(form) {
  return limpiarErrores({
    nombre: validarRequerido(form.nombre, "El nombre", 3),
    email: validarEmail(form.email),
    asunto: form.asunto ? "" : "Selecciona un asunto.",
    mensaje:
      validarRequerido(form.mensaje, "El mensaje", 10) ||
      (form.mensaje.length > MAX_MENSAJE
        ? `El mensaje no puede superar los ${MAX_MENSAJE} caracteres.`
        : ""),
  });
}

export default function Contact() {
  const [form, setForm] = useState(formularioInicial);
  const [errores, setErrores] = useState({});
  const [enviado, setEnviado] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: "" }));
    setEnviado(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nuevosErrores = validarContacto(form);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setEnviado(true);
    setForm(formularioInicial);
  };

  const claseCampo = (base, campo) => `${base}${errores[campo] ? " is-invalid" : ""}`;

  return (
    <section className="container py-5">
      <div className="row g-5">
        <div className="col-12 col-lg-7">
          <h1 className="fw-bold">Contáctanos</h1>
          <p className="text-muted">
            Escríbenos y te responderemos dentro de 24 horas hábiles.
          </p>

          {enviado && (
            <div className="alert alert-success" role="status">
              ¡Gracias! Recibimos tu mensaje y te contactaremos pronto.
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="contacto-nombre" className="form-label">Nombre *</label>
              <input
                id="contacto-nombre"
                name="nombre"
                className={claseCampo("form-control", "nombre")}
                autoComplete="name"
                value={form.nombre}
                onChange={handleChange}
                aria-describedby="contacto-nombre-error"
                required
              />
              {errores.nombre && (
                <div id="contacto-nombre-error" className="invalid-feedback">{errores.nombre}</div>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="contacto-email" className="form-label">Correo electrónico *</label>
              <input
                id="contacto-email"
                name="email"
                type="email"
                className={claseCampo("form-control", "email")}
                autoComplete="email"
                placeholder="nombre@correo.cl"
                value={form.email}
                onChange={handleChange}
                aria-describedby="contacto-email-error"
                required
              />
              {errores.email && (
                <div id="contacto-email-error" className="invalid-feedback">{errores.email}</div>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="contacto-asunto" className="form-label">Asunto *</label>
              <input
                id="contacto-asunto"
                name="asunto"
                list="asuntos-sugeridos"
                className={claseCampo("form-control", "asunto")}
                placeholder="Escribe o elige un asunto"
                value={form.asunto}
                onChange={handleChange}
                aria-describedby="contacto-asunto-error"
                required
              />
              <datalist id="asuntos-sugeridos">
                {ASUNTOS.map((asunto) => (
                  <option key={asunto} value={asunto} />
                ))}
              </datalist>
              {errores.asunto && (
                <div id="contacto-asunto-error" className="invalid-feedback">{errores.asunto}</div>
              )}
            </div>

            <div className="mb-3">
              <label htmlFor="contacto-mensaje" className="form-label">Mensaje *</label>
              <textarea
                id="contacto-mensaje"
                name="mensaje"
                rows="5"
                maxLength={MAX_MENSAJE}
                className={claseCampo("form-control", "mensaje")}
                value={form.mensaje}
                onChange={handleChange}
                aria-describedby="contacto-mensaje-error contacto-mensaje-ayuda"
                required
              />
              <div id="contacto-mensaje-ayuda" className="form-text">
                {form.mensaje.length}/{MAX_MENSAJE} caracteres (mínimo 10).
              </div>
              {errores.mensaje && (
                <div id="contacto-mensaje-error" className="invalid-feedback d-block">{errores.mensaje}</div>
              )}
            </div>

            <button type="submit" className="btn btn-warning">
              <i className="bi bi-send me-2" aria-hidden="true" />
              Enviar mensaje
            </button>
          </form>
        </div>

        <aside className="col-12 col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h2 className="h5 fw-bold">Otros canales</h2>
              <address className="mb-0">
                <p><i className="bi bi-telephone me-2" aria-hidden="true" />+56 9 0000 0000</p>
                <p><i className="bi bi-envelope me-2" aria-hidden="true" />
                  <a href="mailto:contacto@distribuidoragas.cl">contacto@distribuidoragas.cl</a>
                </p>
                <p className="mb-0"><i className="bi bi-clock me-2" aria-hidden="true" />Lunes a sábado, 8:00 a 20:00</p>
              </address>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
