import { useEffect, useState } from "react";
import { Alert, Container } from "react-bootstrap";
import ProductList from "../components/products/ProductList";
import { api } from "../api/tienda";

export default function Products() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const control = new AbortController();

    async function cargarProductos() {
      try {
        const { data } = await api.get("/productos", {
          signal: control.signal,
        });

        if (!control.signal.aborted) setProductos(data);
      } catch {
        if (!control.signal.aborted) {
          setError("No se pudo cargar el catálogo. Revisa que Spring esté abierto.");
        }
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }

    cargarProductos();
    return () => control.abort();
  }, []);

  return (
    <Container as="main" className="mt-4">
      <h1>Nuestros Videojuegos</h1>

      {cargando && <p>Cargando catálogo…</p>}
      {error && <Alert variant="danger">{error}</Alert>}
      {!cargando && !error && productos.length === 0 && (
        <p>Todavía no hay juegos en el catálogo.</p>
      )}

      <ProductList productos={productos} />
    </Container>
  );
}