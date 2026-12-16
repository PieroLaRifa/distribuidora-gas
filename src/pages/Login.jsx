import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { limpiarErrores, validarEmail } from "../utils/validaciones.js";

export default function Login() {
  const { login, sessionExpired, dismissSessionExpired } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: "", password: "" });
  const [errores, setErrores] = useState({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errores[name]) setErrores((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    const nuevosErrores = limpiarErrores({
      email: validarEmail(form.email),
      password: form.password ? "" : "La contraseña es obligatoria.",
    });
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setLoading(true);
    const result = await login(form.email.trim(), form.password);
    setLoading(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }

    dismissSessionExpired?.();

    // Si venía desde una ruta protegida, se vuelve a ella cuando el rol lo permite.
    const destino = location.state?.from;
    const puedeVolver =
      destino && (!destino.startsWith("/admin") || result.user.rol === "admin");

    navigate(puedeVolver ? destino : result.user.rol === "admin" ? "/admin" : "/", {
      replace: true,
    });
  };

  const claseCampo = (campo) => `form-control${errores[campo] ? " is-invalid" : ""}`;

  return (
    <section className="container py-5">
      <div className="mx-auto" style={{ maxWidth: "480px" }}>
        <div className="card shadow-sm">
          <div className="card-body p-4 p-md-5">
            <div className="text-center mb-4">
              <i className="bi bi-person-circle text-warning" style={{ fontSize: "3rem" }} aria-hidden="true" />
              <h1 className="h3 fw-bold mt-2">Iniciar sesión</h1>
              <p className="text-muted">Ingresa con tu cuenta para continuar.</p>
            </div>

            {sessionExpired && (
              <div className="alert alert-warning" role="status">
                Tu sesión expiró. Vuelve a ingresar para continuar.
              </div>
            )}

            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">Correo electrónico</label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  className={claseCampo("email")}
                  autoComplete="email"
                  placeholder="nombre@correo.cl"
                  aria-describedby="email-error"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
                {errores.email && (
                  <div id="email-error" className="invalid-feedback">{errores.email}</div>
                )}
              </div>

              <div className="mb-4">
                <label htmlFor="password" className="form-label">Contraseña</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  className={claseCampo("password")}
                  autoComplete="current-password"
                  aria-describedby="password-error"
                  value={form.password}
                  onChange={handleChange}
                  required
                />
                {errores.password && (
                  <div id="password-error" className="invalid-feedback">{errores.password}</div>
                )}
              </div>

              <button type="submit" className="btn btn-warning w-100" disabled={loading}>
                {loading ? "Ingresando..." : "Ingresar"}
              </button>
            </form>

            <hr />
            <p className="text-center mb-0">¿No tienes una cuenta? <Link to="/registro">Regístrate aquí</Link></p>
          </div>
        </div>
      </div>
    </section>
  );
}
