import { fireEvent, render, screen } from "@testing-library/react";
import ProductCard, {
  formatearPrecio,
} from "../components/products/ProductCard";
import ProductList from "../components/products/ProductList";
import AppContext, { AppProvider, useApp } from "../context/AppContext";

const juego = {
  id: 47,
  nombre: "Expedición Coihue",
  precio: 15990,
  imagen: "/Imagenes/logo.png",
};

const segundoJuego = {
  id: 48,
  nombre: "Bosque Austral",
  precio: 8500,
  imagen: "/Imagenes/gow.png",
};

function mostrarConContexto(componente, agregarAlCarrito = jest.fn()) {
  return render(
    <AppContext.Provider value={{ agregarAlCarrito }}>
      {componente}
    </AppContext.Provider>
  );
}

// Permite observar el carrito real del AppProvider desde las pruebas.
function CarritoDePrueba() {
  const { carrito, agregarAlCarrito, vaciarCarrito } = useApp();
  const total = carrito.reduce((suma, producto) => suma + producto.precio, 0);

  return (
    <>
      <p>Unidades: {carrito.length}</p>
      <p>Total: {total}</p>
      <button onClick={() => agregarAlCarrito(juego)}>Agregar juego</button>
      <button onClick={vaciarCarrito}>Vaciar carrito</button>
    </>
  );
}

function mostrarCarrito() {
  render(
    <AppProvider>
      <CarritoDePrueba />
    </AppProvider>
  );
}

describe("Tarjeta y catálogo", () => {
  test("1. Muestra el nombre del videojuego", () => {
    mostrarConContexto(<ProductCard producto={juego} />);

    expect(
      screen.getByRole("heading", { name: "Expedición Coihue" })
    ).toBeInTheDocument();
  });

  test("2. Muestra el precio formateado en pesos", () => {
    mostrarConContexto(<ProductCard producto={juego} />);

    expect(screen.getByText("$15.990")).toBeInTheDocument();
  });

  test("3. Muestra la imagen con la ruta y descripción del juego", () => {
    mostrarConContexto(<ProductCard producto={juego} />);

    const imagen = screen.getByRole("img", { name: juego.nombre });
    expect(imagen).toHaveAttribute("src", juego.imagen);
  });

  test("4. Al pulsar Añadir entrega el producto completo al carrito", () => {
    const agregar = jest.fn();
    mostrarConContexto(<ProductCard producto={juego} />, agregar);

    fireEvent.click(screen.getByRole("button", { name: /añadir al carrito/i }));

    expect(agregar).toHaveBeenCalledTimes(1);
    expect(agregar).toHaveBeenCalledWith(juego);
  });

  test("5. El catálogo muestra los dos juegos recibidos", () => {
    mostrarConContexto(<ProductList productos={[juego, segundoJuego]} />);

    expect(screen.getByText(juego.nombre)).toBeInTheDocument();
    expect(screen.getByText(segundoJuego.nombre)).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /añadir al carrito/i }))
      .toHaveLength(2);
  });

  test("6. Un catálogo vacío no ofrece juegos para añadir", () => {
    mostrarConContexto(<ProductList productos={[]} />);

    expect(screen.queryByRole("button", { name: /añadir al carrito/i }))
      .not.toBeInTheDocument();
  });

  test("7. Formatea un precio menor a mil pesos", () => {
    expect(formatearPrecio(990)).toBe("$990");
  });
});

describe("Estado del carrito", () => {
  test("8. El carrito comienza vacío", () => {
    mostrarCarrito();

    expect(screen.getByText("Unidades: 0")).toBeInTheDocument();
    expect(screen.getByText("Total: 0")).toBeInTheDocument();
  });

  test("9. Agregar dos veces el mismo juego conserva ambas unidades", () => {
    mostrarCarrito();
    const boton = screen.getByRole("button", { name: "Agregar juego" });

    fireEvent.click(boton);
    fireEvent.click(boton);

    expect(screen.getByText("Unidades: 2")).toBeInTheDocument();
    expect(screen.getByText("Total: 31980")).toBeInTheDocument();
  });

  test("10. Vaciar el carrito elimina los juegos agregados", () => {
    mostrarCarrito();

    fireEvent.click(screen.getByRole("button", { name: "Agregar juego" }));
    expect(screen.getByText("Unidades: 1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Vaciar carrito" }));
    expect(screen.getByText("Unidades: 0")).toBeInTheDocument();
    expect(screen.getByText("Total: 0")).toBeInTheDocument();
  });
});