import React from "react";
import {
  render,
  screen,
  fireEvent,
  cleanup
} from "@testing-library/react";

import AppContext from "../src/context/AppContext";
import ProductCard from "../src/components/products/ProductCard";
import ProductList from "../src/components/products/ProductList";
import { reglas, aValidate } from "../src/utils/validaciones";


afterEach(cleanup);


const producto = {
  id: 77,
  nombre: "Juego de prueba",
  precio: 12000,
  imagen: "/Imagenes/thelast.png"
};


function mostrar(componente, agregar = () => {}) {
  return render(
    <AppContext.Provider value={{ agregarAlCarrito: agregar }}>
      {componente}
    </AppContext.Provider>
  );
}

describe("Componentes de la tienda", () => {
  it("1. Muestra el nombre recibido por props", () => {
    mostrar(<ProductCard producto={producto} />);

    expect(screen.getByText("Juego de prueba")).toBeTruthy();
  });

  it("2. Muestra el precio del producto", () => {
    mostrar(<ProductCard producto={producto} />);

    const precio = `$${(12000).toLocaleString("es-CL")}`;

    expect(screen.getByText(precio)).toBeTruthy();
  });

  it("3. Asigna la ruta y descripción de la imagen", () => {
    mostrar(<ProductCard producto={producto} />);

    const imagen = screen.getByRole("img");

    expect(imagen.getAttribute("src")).toBe(
      "/Imagenes/thelast.png"
    );

    expect(imagen.getAttribute("alt")).toBe(
      "Juego de prueba"
    );
  });

  it("4. Añadir llama al mock con el ID correcto", () => {
    const agregarMock = jasmine.createSpy("agregarAlCarrito");

    mostrar(
      <ProductCard producto={producto} />,
      agregarMock
    );

    fireEvent.click(
      screen.getByRole("button", {
        name: "Añadir al carrito"
      })
    );

    expect(agregarMock).toHaveBeenCalledOnceWith(77);
  });

  it("5. Muestra todos los productos recibidos", () => {
    const productos = [
      producto,
      {
        ...producto,
        id: 78,
        nombre: "Segundo juego"
      }
    ];

    mostrar(<ProductList productos={productos} />);

    expect(screen.getByText("Juego de prueba")).toBeTruthy();
    expect(screen.getByText("Segundo juego")).toBeTruthy();
    expect(screen.getAllByRole("button").length).toBe(2);
  });

  it("6. Una lista vacía no muestra productos", () => {
    mostrar(<ProductList productos={[]} />);

    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("Validaciones del formulario", () => {
  it("7. Rechaza campos vacíos y acepta texto", () => {
    expect(reglas.requerido("   ")).not.toBe("");
    expect(reglas.requerido("Nacho")).toBe("");
  });

  it("8. Acepta correos válidos y rechaza incorrectos", () => {
    expect(reglas.correo("nacho@example.com")).toBe("");
    expect(reglas.correo("nacho@")).not.toBe("");
    expect(reglas.correo("")).not.toBe("");
  });

  it("9. Exige una contraseña con longitud, letras y números", () => {
    expect(reglas.clave("Clave123")).toBe("");
    expect(reglas.clave("abc1")).not.toBe("");
    expect(reglas.clave("abcdefgh")).not.toBe("");
    expect(reglas.clave("12345678")).not.toBe("");
  });

  it("10. Adapta las reglas para React Hook Form", () => {
    const validar = aValidate(reglas.requerido);

    expect(validar("Nacho")).toBe(true);

    expect(validar("")).toBe(
      "Este campo es obligatorio"
    );

    expect(validar(undefined)).toBe(
      "Este campo es obligatorio"
    );
  });
});