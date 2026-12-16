// src/pages/NotFound.jsx
import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="container py-5 text-center">
      <p className="display-1 fw-bold text-warning mb-0">404</p>
      <h1 className="h3">Página no encontrada</h1>
      <p className="text-muted">La dirección que buscas no existe o fue movida.</p>
      <Link to="/" className="btn btn-dark">Volver al inicio</Link>
    </section>
  );
}
