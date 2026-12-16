import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AdminCategories from "../pages/admin/AdminCategories.jsx";
import { categoriasApi, productosApi } from "../services/api.js";

vi.mock("../services/api.js", () => ({
  categoriasApi: { list: vi.fn(), create: vi.fn(), update: vi.fn(), remove: vi.fn() },
  productosApi: { list: vi.fn() },
}));

const categorias = [
  { id: 1, nombre: "Cilindros Normales", descripcion: "Tradicionales" },
  { id: 2, nombre: "Accesorios", descripcion: "" },
];

async function renderAdmin() {
  render(<AdminCategories />);
  await waitFor(() =>
    expect(screen.queryByText("Cargando...")).not.toBeInTheDocument()
  );
}

describe("AdminCategories (CRUD contra la API)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    categoriasApi.list.mockResolvedValue(categorias);
    productosApi.list.mockResolvedValue([{ id: 1, categoriaId: 1 }]);
    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  it("lista las categorías obtenidas del backend", async () => {
    await renderAdmin();

    expect(screen.getByText("Cilindros Normales")).toBeInTheDocument();
    expect(screen.getByText("Accesorios")).toBeInTheDocument();
  });

  it("crea una categoría con POST y recarga la lista", async () => {
    const user = userEvent.setup();
    categoriasApi.create.mockResolvedValue({ id: 3, nombre: "Ofertas" });
    await renderAdmin();

    await user.type(screen.getByLabelText(/nombre/i), "Ofertas");
    await user.click(screen.getByRole("button", { name: /crear|guardar|agregar/i }));

    expect(categoriasApi.create).toHaveBeenCalledWith({ nombre: "Ofertas", descripcion: "" });
    expect(await screen.findByText(/creada correctamente/i)).toBeInTheDocument();
    expect(categoriasApi.list).toHaveBeenCalledTimes(2);
  });

  it("no permite crear una categoría con nombre duplicado", async () => {
    const user = userEvent.setup();
    await renderAdmin();

    await user.type(screen.getByLabelText(/nombre/i), "accesorios");
    await user.click(screen.getByRole("button", { name: /crear|guardar|agregar/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/ya existe/i);
    expect(categoriasApi.create).not.toHaveBeenCalled();
  });

  it("muestra el motivo cuando la categoría tiene productos asociados", async () => {
    const user = userEvent.setup();
    const error = new Error("La categoría tiene productos asociados");
    error.status = 409;
    categoriasApi.remove.mockRejectedValue(error);
    await renderAdmin();

    await user.click(screen.getByRole("button", { name: "Eliminar Cilindros Normales" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/1 productos asociados/i);
  });

  it("elimina una categoría sin productos con DELETE", async () => {
    const user = userEvent.setup();
    categoriasApi.remove.mockResolvedValue(null);
    await renderAdmin();

    await user.click(screen.getByRole("button", { name: "Eliminar Accesorios" }));

    expect(categoriasApi.remove).toHaveBeenCalledWith(2);
    expect(await screen.findByText(/eliminada correctamente/i)).toBeInTheDocument();
  });
});
