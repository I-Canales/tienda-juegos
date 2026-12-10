import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { api, escribir, iniciarSesion } from "../api/tienda";
import NavBar from "../components/NavBar";
import { AppProvider } from "../context/AppContext";
import Acceso from "../pages/Acceso";
import Administracion from "../pages/Administracion";
import Contact from "../pages/Contact";
import Products from "../pages/Products";
import { reglas } from "../utils/validaciones";

// Se reemplaza la conexión con Spring para que las pruebas no dependan del backend.
jest.mock("../api/tienda", () => ({
  api: { get: jest.fn() },
  escribir: jest.fn(),
  iniciarSesion: jest.fn(),
  cerrarSesion: jest.fn(),
}));

const sinSesion = { response: { status: 401 } };

function llenarRegistro(cambios = {}) {
  const datos = {
    Nombre: "Luna Austral",
    "Correo electrónico": "luna@example.com",
    Teléfono: "9 1234 5678",
    Usuario: "luna_austral",
    Contraseña: "clave1234",
    "Confirmar contraseña": "clave1234",
    ...cambios,
  };

  Object.entries(datos).forEach(([etiqueta, valor]) => {
    fireEvent.change(screen.getByLabelText(etiqueta), {
      target: { value: valor },
    });
  });

  fireEvent.click(screen.getByLabelText("Acepto los términos y condiciones"));
}

function enviarRegistro() {
  fireEvent.click(screen.getByRole("button", { name: /registrarse/i }));
}

function mostrarConRutas(rutaInicial, pagina) {
  render(
    <MemoryRouter initialEntries={[rutaInicial]}>
      <Routes>
        <Route path={rutaInicial} element={pagina} />
        <Route path="/acceso" element={<p>Página de acceso</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Reglas de validación", () => {
  test("11. El correo debe tener formato válido", () => {
    expect(reglas.correo("luna.example.com")).not.toBe("");
    expect(reglas.correo("luna@example.com")).toBe("");
  });

  test("12. La contraseña exige 8 caracteres, una letra y un número", () => {
    expect(reglas.clave("abc12")).toBe("Debe tener al menos 8 caracteres.");
    expect(reglas.clave("abcdefgh")).toBe("Debe incluir al menos una letra y un numero.");
    expect(reglas.clave("clave1234")).toBe("");
  });

  test("13. El apodo es opcional pero no acepta espacios", () => {
    expect(reglas.apodo("")).toBe("");
    expect(reglas.apodo("mi apodo")).not.toBe("");
  });
});

describe("Formulario de registro", () => {
  test("14. Los campos tienen etiqueta asociada y autocompletado", () => {
    render(<Contact />);

    expect(screen.getByLabelText("Correo electrónico"))
      .toHaveAttribute("autocomplete", "email");
    expect(screen.getByLabelText("Usuario"))
      .toHaveAttribute("placeholder", "Ej. luna_austral");
  });

  test("15. Un formulario vacío muestra errores y no llama a Spring", async () => {
    render(<Contact />);

    enviarRegistro();

    expect(
      await screen.findByText("Debes aceptar los términos y condiciones.")
    ).toBeInTheDocument();
    expect(escribir).not.toHaveBeenCalled();
  });

  test("16. Avisa cuando las contraseñas no coinciden", async () => {
    render(<Contact />);

    llenarRegistro({ "Confirmar contraseña": "otraClave99" });
    enviarRegistro();

    expect(
      await screen.findByText("Las contraseñas no coinciden.")
    ).toBeInTheDocument();
    expect(escribir).not.toHaveBeenCalled();
  });

  test("17. Un registro exitoso envía los datos a Spring y confirma la cuenta", async () => {
    escribir.mockResolvedValue({ usuario: "luna_austral" });
    render(<Contact />);

    llenarRegistro();
    enviarRegistro();

    expect(
      await screen.findByText(/cuenta creada/i)
    ).toBeInTheDocument();
    expect(escribir).toHaveBeenCalledWith("post", "/registro", {
      nombre: "Luna Austral",
      correo: "luna@example.com",
      telefono: "912345678",
      apodo: "",
      usuario: "luna_austral",
      clave: "clave1234",
      terminos: true,
    });
  });

  test("18. Un usuario duplicado muestra el error y no confirma la cuenta", async () => {
    escribir.mockRejectedValue({ response: { status: 409 } });
    render(<Contact />);

    llenarRegistro();
    enviarRegistro();

    expect(
      await screen.findByText("El usuario o el correo ya está registrado.")
    ).toBeInTheDocument();
    expect(screen.queryByText(/cuenta creada/i)).not.toBeInTheDocument();
  });
});

describe("Inicio de sesión", () => {
  test("19. Sin sesión activa se muestra el formulario de ingreso", async () => {
    api.get.mockRejectedValue(sinSesion);
    render(<MemoryRouter><Acceso /></MemoryRouter>);

    expect(
      await screen.findByRole("heading", { name: "Iniciar sesión" })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Contraseña")).toHaveAttribute("type", "password");
  });

  test("20. El administrador inicia sesión y ve el acceso al catálogo", async () => {
    api.get
      .mockRejectedValueOnce(sinSesion)
      .mockResolvedValueOnce({ data: { usuario: "admin", rol: "ADMIN" } });
    iniciarSesion.mockResolvedValue({});
    render(<MemoryRouter><Acceso /></MemoryRouter>);

    fireEvent.change(await screen.findByLabelText("Usuario"), {
      target: { value: "  admin  " },
    });
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "admin1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    // React-Bootstrap marca este enlace con role="button".
    expect(
      await screen.findByRole("button", { name: "Administrar catálogo" })
    ).toHaveAttribute("href", "/administracion");
    expect(iniciarSesion).toHaveBeenCalledWith("admin", "admin1234");
  });

  test("21. Credenciales incorrectas muestran un mensaje de error", async () => {
    api.get.mockRejectedValue(sinSesion);
    iniciarSesion.mockRejectedValue({ response: { status: 401 } });
    render(<MemoryRouter><Acceso /></MemoryRouter>);

    fireEvent.change(await screen.findByLabelText("Usuario"), {
      target: { value: "intruso" },
    });
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "malaClave1" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

    expect(
      await screen.findByText("Usuario o contraseña incorrectos.")
    ).toBeInTheDocument();
  });
});

describe("Rutas protegidas y catálogo", () => {
  test("22. Entrar a /administracion sin sesión redirige a /acceso", async () => {
    api.get.mockRejectedValue(sinSesion);
    mostrarConRutas("/administracion", <Administracion />);

    expect(await screen.findByText("Página de acceso")).toBeInTheDocument();
  });

  test("23. Un CLIENTE ve el aviso de acceso restringido", async () => {
    api.get.mockResolvedValue({ data: { usuario: "luna", rol: "CLIENTE" } });
    mostrarConRutas("/administracion", <Administracion />);

    expect(
      await screen.findByText(/requiere perfil de administrador/i)
    ).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  test("24. Un ADMIN ve la tabla con los juegos del catálogo", async () => {
    api.get
      .mockResolvedValueOnce({ data: { usuario: "admin", rol: "ADMIN" } })
      .mockResolvedValueOnce({
        data: [{ id: 1, nombre: "God of War", precio: 29990, imagen: "/Imagenes/gow.png" }],
      });
    mostrarConRutas("/administracion", <Administracion />);

    expect(await screen.findByRole("table")).toBeInTheDocument();
    expect(screen.getByText("God of War")).toBeInTheDocument();
    expect(screen.getByText("$29.990")).toBeInTheDocument();
  });

  test("25. La página Productos muestra los juegos que entrega la API", async () => {
    api.get.mockResolvedValue({
      data: [{ id: 11, nombre: "Juego Nuevo", precio: 12990, imagen: "/Imagenes/logo.png" }],
    });
    render(<AppProvider><Products /></AppProvider>);

    expect(await screen.findByText("Juego Nuevo")).toBeInTheDocument();
    expect(screen.getByText("$12.990")).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.queryByText("Cargando catálogo…")).not.toBeInTheDocument()
    );
  });

  test("26. El menú ofrece el enlace Mi cuenta hacia /acceso", () => {
    render(<MemoryRouter><NavBar /></MemoryRouter>);

    expect(screen.getByRole("link", { name: "Mi cuenta" }))
      .toHaveAttribute("href", "/acceso");
  });
});