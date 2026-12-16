import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import { crearTokenFalso, simularFetch } from "./helpers/fakeApi.js";

const SESSION_KEY = "distribuidora_gas_session";
const TOKEN_KEY = "distribuidora_gas_token";

function renderWithAuth(initialEntry, element) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <AuthProvider>{element}</AuthProvider>
    </MemoryRouter>
  );
}

const rutaAdmin = (
  <Route
    path="/admin"
    element={
      <ProtectedRoute adminOnly>
        <h1>Panel administrativo</h1>
      </ProtectedRoute>
    }
  />
);

function completarLogin(email, password) {
  fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText(/contraseña/i), {
    target: { value: password },
  });
  fireEvent.click(screen.getByRole("button", { name: /ingresar/i }));
}

function completarRegistro(email) {
  fireEvent.change(screen.getByLabelText(/nombre completo/i), {
    target: { value: "Cliente de prueba" },
  });
  fireEvent.change(screen.getByLabelText(/correo electrónico/i), {
    target: { value: email },
  });
  fireEvent.change(screen.getByLabelText(/teléfono/i), {
    target: { value: "+56912345678" },
  });
  fireEvent.change(screen.getByLabelText(/^contraseña$/i), {
    target: { value: "cliente123" },
  });
  fireEvent.change(screen.getByLabelText(/confirmar contraseña/i), {
    target: { value: "cliente123" },
  });
  fireEvent.click(screen.getByRole("button", { name: /crear cuenta/i }));
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("Autenticación JWT y protección de rutas", () => {
  it("inicia sesión como administrador, guarda el token y entra al panel", async () => {
    const token = crearTokenFalso(3600, "admin@gas.cl");
    const fetchMock = simularFetch({
      "POST /auth/login": [
        200,
        { token, tipo: "Bearer", id: 1, nombre: "Administrador", email: "admin@gas.cl", rol: "admin" },
      ],
    });

    renderWithAuth(
      "/login",
      <Routes>
        <Route path="/login" element={<Login />} />
        {rutaAdmin}
      </Routes>
    );

    completarLogin("admin@gas.cl", "admin123");

    expect(
      await screen.findByRole("heading", { name: /panel administrativo/i })
    ).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBe(token);
    expect(JSON.parse(localStorage.getItem(SESSION_KEY)).rol).toBe("admin");

    const [, opciones] = fetchMock.mock.calls[0];
    expect(JSON.parse(opciones.body)).toEqual({
      email: "admin@gas.cl",
      password: "admin123",
    });
  });

  it("muestra el mensaje del backend cuando las credenciales son incorrectas", async () => {
    simularFetch({
      "POST /auth/login": [401, { mensaje: "Correo o contraseña incorrectos." }],
    });

    renderWithAuth("/login", <Login />);
    completarLogin("admin@gas.cl", "incorrecta");

    expect((await screen.findByRole("alert")).textContent).toMatch(/incorrectos/i);
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it("no consulta al backend si el correo no tiene un formato válido", async () => {
    const fetchMock = simularFetch({});

    renderWithAuth("/login", <Login />);
    completarLogin("correo-invalido", "admin123");

    expect(await screen.findByText(/ingresa un correo válido/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/correo electrónico/i)).toHaveClass("is-invalid");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("registra una cuenta y crea una sesión de cliente sin guardar la contraseña", async () => {
    const token = crearTokenFalso(3600, "nuevo@gas.cl");
    simularFetch({
      "POST /usuarios/registro": [201, { id: 5, nombre: "Cliente de prueba", email: "nuevo@gas.cl", rol: "CLIENTE" }],
      "POST /auth/login": [
        200,
        { token, tipo: "Bearer", id: 5, nombre: "Cliente de prueba", email: "nuevo@gas.cl", rol: "cliente" },
      ],
    });

    renderWithAuth(
      "/registro",
      <Routes>
        <Route path="/registro" element={<Register />} />
        <Route path="/" element={<h1>Inicio de la tienda</h1>} />
      </Routes>
    );

    completarRegistro("nuevo@gas.cl");

    expect(
      await screen.findByRole("heading", { name: /inicio de la tienda/i })
    ).toBeInTheDocument();

    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    expect(session.email).toBe("nuevo@gas.cl");
    expect(session.rol).toBe("cliente");
    expect(session.password).toBeUndefined();
  });

  it("muestra el error del backend cuando el correo ya existe", async () => {
    simularFetch({
      "POST /usuarios/registro": [409, { mensaje: "Ya existe un usuario con ese correo" }],
    });

    renderWithAuth("/registro", <Register />);
    completarRegistro("cliente@gas.cl");

    expect((await screen.findByRole("alert")).textContent).toMatch(/ya existe/i);
  });

  it("redirige a login si no hay sesión", () => {
    renderWithAuth(
      "/admin",
      <Routes>
        <Route path="/login" element={<h1>Iniciar sesión</h1>} />
        {rutaAdmin}
      </Routes>
    );

    expect(screen.getByRole("heading", { name: /iniciar sesión/i })).toBeInTheDocument();
  });

  it("mantiene la sesión al recargar la página si el token sigue vigente", () => {
    localStorage.setItem(TOKEN_KEY, crearTokenFalso(3600, "admin@gas.cl"));
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ id: 1, nombre: "Administrador", email: "admin@gas.cl", rol: "admin" })
    );

    renderWithAuth("/admin", <Routes>{rutaAdmin}</Routes>);

    expect(screen.getByRole("heading", { name: /panel administrativo/i })).toBeInTheDocument();
  });

  it("descarta la sesión guardada si el token ya expiró", () => {
    localStorage.setItem(TOKEN_KEY, crearTokenFalso(-60, "admin@gas.cl"));
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ id: 1, nombre: "Administrador", email: "admin@gas.cl", rol: "admin" })
    );

    renderWithAuth(
      "/admin",
      <Routes>
        <Route path="/login" element={<h1>Iniciar sesión</h1>} />
        {rutaAdmin}
      </Routes>
    );

    expect(screen.getByRole("heading", { name: /iniciar sesión/i })).toBeInTheDocument();
    expect(localStorage.getItem(TOKEN_KEY)).toBeNull();
  });

  it("impide que un cliente acceda al panel administrativo", () => {
    localStorage.setItem(TOKEN_KEY, crearTokenFalso(3600));
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ id: 2, nombre: "Cliente Demo", email: "cliente@gas.cl", rol: "cliente" })
    );

    renderWithAuth(
      "/admin",
      <Routes>
        <Route path="/" element={<h1>Inicio de la tienda</h1>} />
        {rutaAdmin}
      </Routes>
    );

    expect(screen.getByRole("heading", { name: /inicio de la tienda/i })).toBeInTheDocument();
  });

  it("renueva el token antes de que expire", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const nuevoToken = crearTokenFalso(3600, "cliente@gas.cl");
    const fetchMock = simularFetch({
      "POST /auth/refresh": [
        200,
        { token: nuevoToken, tipo: "Bearer", id: 2, nombre: "Cliente Demo", email: "cliente@gas.cl", rol: "cliente" },
      ],
    });
    // Token que expira en 6 minutos: se renueva cuando quedan 5.
    localStorage.setItem(TOKEN_KEY, crearTokenFalso(6 * 60));
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({ id: 2, nombre: "Cliente Demo", email: "cliente@gas.cl", rol: "cliente" })
    );

    renderWithAuth("/", <h1>Inicio</h1>);
    await vi.advanceTimersByTimeAsync(61 * 1000);

    expect(fetchMock).toHaveBeenCalledWith("/api/auth/refresh", expect.anything());
    expect(localStorage.getItem(TOKEN_KEY)).toBe(nuevoToken);
    vi.useRealTimers();
  });
});
