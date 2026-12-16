import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Contact from "../pages/Contact.jsx";

describe("Formulario de contacto", () => {
  it("muestra los errores de cada campo al enviar vacío", async () => {
    const user = userEvent.setup();
    render(<Contact />);

    await user.click(screen.getByRole("button", { name: /enviar mensaje/i }));

    expect(screen.getByText("El nombre es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("El correo es obligatorio.")).toBeInTheDocument();
    expect(screen.getByText("Selecciona un asunto.")).toBeInTheDocument();
    expect(screen.getByText("El mensaje es obligatorio.")).toBeInTheDocument();
  });

  it("ofrece sugerencias de asunto y cuenta los caracteres", async () => {
    const user = userEvent.setup();
    const { container } = render(<Contact />);

    expect(container.querySelectorAll("#asuntos-sugeridos option")).toHaveLength(4);
    await user.type(screen.getByLabelText(/mensaje/i), "Hola");
    expect(screen.getByText(/4\/500 caracteres/)).toBeInTheDocument();
  });

  it("confirma el envío y limpia el formulario cuando los datos son válidos", async () => {
    const user = userEvent.setup();
    render(<Contact />);

    await user.type(screen.getByLabelText(/^nombre/i), "Ana Pérez");
    await user.type(screen.getByLabelText(/correo/i), "ana@correo.cl");
    await user.type(screen.getByLabelText(/asunto/i), "Cotización");
    await user.type(screen.getByLabelText(/mensaje/i), "Necesito 3 cilindros de 45 kg.");
    await user.click(screen.getByRole("button", { name: /enviar mensaje/i }));

    expect(screen.getByRole("status")).toHaveTextContent(/recibimos tu mensaje/i);
    expect(screen.getByLabelText(/^nombre/i)).toHaveValue("");
  });
});
