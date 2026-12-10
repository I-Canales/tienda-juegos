import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Alert, Button, Container, Form, Table } from "react-bootstrap";
import { api, cerrarSesion, escribir } from "../api/tienda";

const juegoVacio = {
  nombre: "",
  precio: "",
  imagen: "/Imagenes/logo.png",
};

export default function Administracion() {
  const navegar = useNavigate();
  const [cuenta, setCuenta] = useState(null);
  const [juegos, setJuegos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [form, setForm] = useState(juegoVacio);
  const [idEdicion, setIdEdicion] = useState(null);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const control = new AbortController();

    async function cargarPanel() {
      try {
        const opciones = { signal: control.signal };
        const { data: sesion } = await api.get("/sesion", opciones);
        if (control.signal.aborted) return;

        setCuenta(sesion);

        if (sesion.rol === "ADMIN") {
          const { data } = await api.get("/productos", opciones);
          if (!control.signal.aborted) setJuegos(data);
        }
      } catch (err) {
        if (control.signal.aborted) return;

        if (err.response?.status === 401) {
          navegar("/acceso", { replace: true });
        } else {
          setError("No se pudo cargar el panel. Revisa que Spring esté abierto.");
        }
      } finally {
        if (!control.signal.aborted) setCargando(false);
      }
    }

    cargarPanel();
    return () => control.abort();
  }, [navegar]);

  function limpiarFormulario() {
    setIdEdicion(null);
    setForm(juegoVacio);
  }

  function cambiarCampo(evento) {
    const { name, value } = evento.target;
    setForm((actual) => ({ ...actual, [name]: value }));
  }

  async function ejecutar(accion) {
    setOcupado(true);
    setError("");
    setMensaje("");

    try {
      await accion();
    } catch (err) {
      const estado = err.response?.status;

      if (estado === 401) {
        navegar("/acceso", { replace: true });
      } else if (estado === 403) {
        setError("Spring rechazó la operación. Vuelve a iniciar sesión como administrador.");
      } else if (estado === 400) {
        setError("Revisa el nombre, el precio y la ruta de la imagen.");
      } else if (estado === 404) {
        setError("Ese juego ya no existe. Actualiza la página para ver el catálogo.");
      } else {
        setError("No se pudo completar la operación. Revisa la conexión con Spring.");
      }
    } finally {
      setOcupado(false);
    }
  }

  function guardar(evento) {
    evento.preventDefault();

    const datos = {
      nombre: form.nombre.trim(),
      precio: Number(form.precio),
      imagen: form.imagen.trim(),
    };

    ejecutar(async () => {
      if (idEdicion === null) {
        const creado = await escribir("post", "/productos", datos);
        setJuegos((lista) => [...lista, creado]);
        setMensaje(`Se creó el juego ${creado.nombre}.`);
      } else {
        const editado = await escribir("put", `/productos/${idEdicion}`, datos);
        setJuegos((lista) =>
          lista.map((juego) => juego.id === editado.id ? editado : juego)
        );
        setMensaje(`Se actualizaron los datos de ${editado.nombre}.`);
      }

      limpiarFormulario();
    });
  }

  function editar(juego) {
    setError("");
    setMensaje("");
    setIdEdicion(juego.id);
    setForm({
      nombre: juego.nombre,
      precio: juego.precio,
      imagen: juego.imagen,
    });
  }

  function eliminar(juego) {
    if (!window.confirm(`¿Eliminar "${juego.nombre}" del catálogo?`)) return;

    ejecutar(async () => {
      await escribir("delete", `/productos/${juego.id}`);
      setJuegos((lista) => lista.filter((item) => item.id !== juego.id));
      if (idEdicion === juego.id) limpiarFormulario();
      setMensaje(`Se eliminó el juego ${juego.nombre}.`);
    });
  }

  function salir() {
    ejecutar(async () => {
      await cerrarSesion();
      navegar("/acceso", { replace: true });
    });
  }

  if (cargando) {
    return <Container className="py-4">Comprobando sesión…</Container>;
  }

  if (!cuenta) {
    return (
      <Container className="py-4">
        <Alert variant="danger">{error || "No se pudo comprobar la sesión."}</Alert>
        <Link to="/acceso">Volver al acceso</Link>
      </Container>
    );
  }

  return (
    <Container as="main" className="py-4">
      <h1>Administración del catálogo</h1>
      <p>Usuario: {cuenta.usuario} · Perfil: {cuenta.rol}</p>

      <Button variant="outline-secondary" onClick={salir} disabled={ocupado}>
        Cerrar sesión
      </Button>

      {error && <Alert variant="danger" className="mt-3">{error}</Alert>}
      {mensaje && <Alert variant="success" className="mt-3">{mensaje}</Alert>}

      {cuenta.rol !== "ADMIN" ? (
        <Alert variant="warning" className="mt-3">
          Esta sección requiere perfil de administrador.{" "}
          <Link to="/productos">Volver a productos</Link>
        </Alert>
      ) : (
        <>
          <h2 className="mt-4">
            {idEdicion === null ? "Crear juego" : "Editar juego"}
          </h2>

          <Form onSubmit={guardar} className="mb-4">
            <Form.Group controlId="juego-nombre" className="mb-2">
              <Form.Label>Nombre del juego</Form.Label>
              <Form.Control
                name="nombre"
                value={form.nombre}
                onChange={cambiarCampo}
                maxLength={100}
                required
              />
            </Form.Group>

            <Form.Group controlId="juego-precio" className="mb-2">
              <Form.Label>Precio en pesos</Form.Label>
              <Form.Control
                name="precio"
                type="number"
                min="1"
                max="2147483647"
                step="1"
                value={form.precio}
                onChange={cambiarCampo}
                required
              />
            </Form.Group>

            <Form.Group controlId="juego-imagen" className="mb-3">
              <Form.Label>Ruta de la imagen</Form.Label>
              <Form.Control
                name="imagen"
                value={form.imagen}
                onChange={cambiarCampo}
                maxLength={160}
                placeholder="/Imagenes/gow.png"
                required
              />
              <Form.Text>Usa un archivo que exista en public/Imagenes.</Form.Text>
            </Form.Group>

            <Button type="submit" disabled={ocupado}>
              {idEdicion === null ? "Crear juego" : "Guardar cambios"}
            </Button>{" "}
            {idEdicion !== null && (
              <Button
                variant="secondary"
                onClick={limpiarFormulario}
                disabled={ocupado}
              >
                Cancelar edición
              </Button>
            )}
          </Form>

          <h2>Juegos del catálogo</h2>
          <Table striped responsive>
            <thead>
              <tr>
                <th>Juego</th>
                <th>Precio</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {juegos.map((juego) => (
                <tr key={juego.id}>
                  <td>{juego.nombre}</td>
                  <td>${juego.precio.toLocaleString("es-CL")}</td>
                  <td>
                    <Button size="sm" onClick={() => editar(juego)} disabled={ocupado}>
                      Editar
                    </Button>{" "}
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => eliminar(juego)}
                      disabled={ocupado}
                    >
                      Eliminar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </>
      )}
    </Container>
  );
}