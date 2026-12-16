// src/pages/About.jsx
import { Link } from "react-router-dom";

const valores = [
  {
    icono: "bi-shield-check",
    titulo: "Seguridad",
    texto: "Cilindros certificados y revisados antes de cada despacho.",
  },
  {
    icono: "bi-truck",
    titulo: "Despacho rápido",
    texto: "Entregamos a domicilio el mismo día dentro de la comuna.",
  },
  {
    icono: "bi-people",
    titulo: "Atención cercana",
    texto: "Un equipo local que conoce a sus clientes y sus necesidades.",
  },
];

export default function About() {
  return (
    <>
      <section className="bg-dark text-white py-5">
        <div className="container">
          <h1 className="display-6 fw-bold">Sobre nosotros</h1>
          <p className="lead mb-0">
            Distribuidora de Gas El Volcán: llevamos gas licuado a hogares y
            negocios desde hace más de 10 años.
          </p>
        </div>
      </section>

      <section className="container py-5">
        <div className="row g-5 align-items-center">
          <article className="col-12 col-lg-6">
            <h2 className="h3 fw-bold">Nuestra historia</h2>
            <p>
              Nacimos como un emprendimiento familiar con un camión y un
              teléfono. Hoy contamos con una flota propia, un catálogo de
              cilindros normales, catalíticos y accesorios, y una tienda en
              línea para que hagas tu pedido cuando quieras.
            </p>
            <p className="mb-4">
              Nuestro compromiso es que el gas llegue a tiempo y que lo uses de
              forma segura. Por eso compartimos este video con recomendaciones
              para el uso de cilindros en el hogar.
            </p>
            <Link to="/productos" className="btn btn-warning">
              Ver catálogo
            </Link>
          </article>

          <figure className="col-12 col-lg-6 mb-0">
            <div className="ratio ratio-16x9 rounded overflow-hidden shadow-sm">
              <iframe
                src="https://www.youtube-nocookie.com/embed/Y5j_dJVgDAA"
                title="Recomendaciones de seguridad para el uso de gas en cilindros"
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            </div>
            <figcaption className="small text-muted mt-2">
              Video: recomendaciones de seguridad para el uso de gas en cilindros.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="bg-light py-5">
        <div className="container">
          <h2 className="h3 fw-bold text-center mb-4">Nuestros valores</h2>
          <div className="row g-4">
            {valores.map((valor) => (
              <article className="col-12 col-md-4" key={valor.titulo}>
                <div className="card h-100 border-0 shadow-sm text-center p-4">
                  <i
                    className={`bi ${valor.icono} text-warning`}
                    style={{ fontSize: "2.5rem" }}
                    aria-hidden="true"
                  />
                  <h3 className="h5 mt-3">{valor.titulo}</h3>
                  <p className="text-muted mb-0">{valor.texto}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
