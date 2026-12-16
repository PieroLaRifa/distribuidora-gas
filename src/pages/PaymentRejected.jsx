// src/pages/PaymentRejected.jsx
import { Link, useLocation } from "react-router-dom";

export default function PaymentRejected() {
  const location = useLocation();
  const motivo = location.state?.motivo;

  return (
    <section className="container py-5">
      <div className="mx-auto text-center" style={{ maxWidth: "640px" }}>
        <i
          className="bi bi-x-circle-fill text-danger"
          style={{ fontSize: "5rem" }}
          aria-hidden="true"
        />
        <h1 className="display-6 fw-bold mt-3">No pudimos registrar tu pedido</h1>
        <p className="lead">
          {motivo || "La compra fue rechazada. Revisa tu carrito e inténtalo nuevamente."}
        </p>
        <p className="text-muted">
          Tu carrito se mantiene guardado. No se realizó ningún cobro.
        </p>
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <Link to="/carrito" className="btn btn-warning">
            Volver al carrito
          </Link>
          <Link to="/contacto" className="btn btn-outline-dark">
            Contactar a soporte
          </Link>
        </div>
      </div>
    </section>
  );
}
