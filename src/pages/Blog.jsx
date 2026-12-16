// src/pages/Blog.jsx
import { Link } from "react-router-dom";

const articulos = [
  {
    id: 1,
    titulo: "Cómo saber si tu cilindro tiene una fuga",
    fecha: "2026-11-20",
    resumen:
      "Aplica agua con jabón en las uniones del regulador: si aparecen burbujas, cierra la llave, ventila el lugar y llámanos.",
    imagen: "https://placehold.co/600x350?text=Fugas+de+gas",
  },
  {
    id: 2,
    titulo: "Cilindro normal o catalítico: ¿cuál elegir?",
    fecha: "2026-11-05",
    resumen:
      "Los catalíticos están pensados para estufas sin llama y tienen una combustión más limpia. Para cocina y calefón, el normal es suficiente.",
    imagen: "https://placehold.co/600x350?text=Normal+vs+Catalitico",
  },
  {
    id: 3,
    titulo: "Cada cuánto cambiar el regulador y la manguera",
    fecha: "2026-10-18",
    resumen:
      "Revisa la manguera cada año y cámbiala si está reseca o agrietada. El regulador debe reemplazarse cada cinco años como máximo.",
    imagen: "https://placehold.co/600x350?text=Regulador",
  },
];

const formatoFecha = (fecha) =>
  new Date(`${fecha}T12:00:00`).toLocaleDateString("es-CL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export default function Blog() {
  return (
    <section className="container py-5">
      <header className="mb-4">
        <h1 className="fw-bold">Blog de seguridad</h1>
        <p className="text-muted mb-0">
          Consejos para usar el gas de forma segura en tu hogar.
        </p>
      </header>

      <div className="row g-4">
        {articulos.map((articulo) => (
          <div className="col-12 col-md-6 col-lg-4" key={articulo.id}>
            <article className="card h-100 shadow-sm">
              <img
                src={articulo.imagen}
                alt={articulo.titulo}
                className="card-img-top"
                loading="lazy"
              />
              <div className="card-body d-flex flex-column">
                <time className="small text-muted" dateTime={articulo.fecha}>
                  {formatoFecha(articulo.fecha)}
                </time>
                <h2 className="h5 mt-2">{articulo.titulo}</h2>
                <p className="text-muted flex-grow-1">{articulo.resumen}</p>
                <Link to="/contacto" className="btn btn-outline-dark mt-2">
                  ¿Dudas? Escríbenos
                </Link>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
