import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import Checkout from "../pages/Checkout.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { ordenesApi } from "../services/api.js";

vi.mock("../context/AuthContext.jsx", () => ({ useAuth: vi.fn() }));
vi.mock("../context/CartContext.jsx", () => ({ useCart: vi.fn() }));
vi.mock("../services/api.js", () => ({ ordenesApi: { create: vi.fn() } }));

function PaginaDestino({ titulo }) {
  const location = useLocation();
  return (
    <>
      <h1>{titulo}</h1>
      <p>{location.state?.motivo}</p>
      <p>{location.state?.order?.numeroOrden}</p>
    </>
  );
}

function renderCheckout() {
  return render(
    <MemoryRouter initialEntries={["/checkout"]}>
      <Routes>
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/pago-exitoso" element={<PaginaDestino titulo="Pago exitoso" />} />
        <Route path="/pago-rechazado" element={<PaginaDestino titulo="Pago rechazado" />} />
      </Routes>
    </MemoryRouter>
  );
}

async function completarDireccion(user) {
  await user.type(screen.getByLabelText(/calle y número/i), "Av. Siempre Viva 742");
  await user.type(screen.getByLabelText(/^comuna/i), "Santiago");
}

const clearCart = vi.fn();
const items = [
  { productId: 1, nombre: "Cilindro 11 kg", precio: 21500, cantidad: 2, stock: 10 },
];

describe("Checkout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useAuth.mockReturnValue({
      user: { id: 2, nombre: "Cliente Demo", email: "cliente@gas.cl", telefono: "+56 9 2222 2222" },
    });
    useCart.mockReturnValue({ items, subtotal: 43000, clearCart });
  });

  it("precarga los datos del cliente con sesión iniciada", () => {
    renderCheckout();

    expect(screen.getByLabelText(/nombre completo/i)).toHaveValue("Cliente Demo");
    expect(screen.getByLabelText(/correo electrónico/i)).toHaveValue("cliente@gas.cl");
  });

  it("marca los campos inválidos y no llama a la API", async () => {
    const user = userEvent.setup();
    renderCheckout();

    await user.clear(screen.getByLabelText(/correo electrónico/i));
    await user.type(screen.getByLabelText(/correo electrónico/i), "correo-malo");
    await user.click(screen.getByRole("button", { name: /confirmar pedido/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/revisa los campos/i);
    expect(screen.getByLabelText(/correo electrónico/i)).toHaveClass("is-invalid");
    expect(screen.getByText(/la calle y número es obligatorio/i)).toBeInTheDocument();
    expect(ordenesApi.create).not.toHaveBeenCalled();
  });

  it("crea la orden en el backend, vacía el carrito y muestra la confirmación", async () => {
    const user = userEvent.setup();
    ordenesApi.create.mockResolvedValue({ id: 10, numeroOrden: "GAS-000010", items: [], total: 43000 });
    renderCheckout();

    await completarDireccion(user);
    await user.click(screen.getByRole("button", { name: /confirmar pedido/i }));

    expect(await screen.findByRole("heading", { name: "Pago exitoso" })).toBeInTheDocument();
    expect(screen.getByText("GAS-000010")).toBeInTheDocument();
    expect(clearCart).toHaveBeenCalled();
    expect(ordenesApi.create).toHaveBeenCalledWith(
      expect.objectContaining({
        userId: 2,
        items: [{ productId: 1, cantidad: 2 }],
        direccion: expect.objectContaining({ comuna: "Santiago" }),
      })
    );
  });

  it("redirige a pago rechazado cuando no hay stock suficiente", async () => {
    const user = userEvent.setup();
    const error = new Error("Stock insuficiente para Cilindro 11 kg");
    error.status = 409;
    ordenesApi.create.mockRejectedValue(error);
    renderCheckout();

    await completarDireccion(user);
    await user.click(screen.getByRole("button", { name: /confirmar pedido/i }));

    expect(await screen.findByRole("heading", { name: "Pago rechazado" })).toBeInTheDocument();
    expect(screen.getByText(/stock insuficiente/i)).toBeInTheDocument();
    expect(clearCart).not.toHaveBeenCalled();
  });

  it("muestra el error si el servidor no responde", async () => {
    const user = userEvent.setup();
    ordenesApi.create.mockRejectedValue(new Error("No fue posible conectar con el servidor."));
    renderCheckout();

    await completarDireccion(user);
    await user.click(screen.getByRole("button", { name: /confirmar pedido/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/no fue posible conectar/i);
  });
});
