import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert, Button, Container, Form } from "react-bootstrap";
import { api, cerrarSesion, iniciarSesion } from "../api/tienda";

export default function Acceso() {
  const [sesion, setSesion] = useState(null);
  const [comprobando, setComprobando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");

  // Recupera la sesión si el usuario recarga la página o vuelve a Mi cuenta.
  useEffect(() => {
    const control = new AbortController();

    async function comprobarSesion() {
      try {
        const { data } = await api.get("/sesion", {
          signal: control.signal,
        });

        if (!control.signal.aborted) setSesion(data);
      } catch (err) {
        if (!control.signal.aborted && err.response?.status !== 401) {
          setError("No se pudo comprobar la sesión. Revisa que Spring esté abierto.");
        }
      } finally {
        if (!control.signal.aborted) setComprobando(false);
      }
    }

    comprobarSesion();
    return () => control.abort();
  }, []);

  async function ingresar(evento) {
    evento.preventDefault();
    const datos = new FormData(evento.currentTarget);

    setError("");
    setOcupado(true);

    try {
      await iniciarSesion(datos.get("usuario").trim(), datos.get("clave"));

      const { data } = await api.get("/sesion");
      setSesion(data);
    } catch (err) {
      if (err.response?.status === 401) {
        setError("Usuario o contraseña incorrectos.");
      } else {
        setError("No se pudo iniciar sesión. Revisa la conexión con Spring.");
      }
    } finally {
      setOcupado(false);
    }
  }

  async function salir() {
    setError("");
    setOcupado(true);

    try {
      await cerrarSesion();
      setSesion(null);
    } catch {
      setError("No se pudo cerrar la sesión. Inténtalo nuevamente.");
    } finally {
      setOcupado(false);
    }
  }

  if (comprobando) {
    return (
      <Container as="main" className="py-4">
        Comprobando sesión…
      </Container>
    );
  }

  return (
    <Container as="main" className="py-4" style={{ maxWidth: 460 }}>
      <h1>{sesion ? "Mi cuenta" : "Iniciar sesión"}</h1>

      {error && <Alert variant="danger">{error}</Alert>}

      {sesion ? (
        <>
          <Alert variant="success">
            Hola, <strong>{sesion.usuario}</strong>. Tu perfil es{" "}
            <strong>{sesion.rol}</strong>.
          </Alert>

          {sesion.rol === "ADMIN" && (
            <Button as={Link} to="/administracion" className="me-2">
              Administrar catálogo
            </Button>
          )}

          <Button
            type="button"
            variant="outline-secondary"
            onClick={salir}
            disabled={ocupado}
          >
            {ocupado ? "Cerrando sesión…" : "Cerrar sesión"}
          </Button>
        </>
      ) : (
        <Form onSubmit={ingresar}>
          <Form.Group controlId="login-usuario" className="mb-3">
            <Form.Label>Usuario</Form.Label>
            <Form.Control
              name="usuario"
              type="text"
              autoComplete="username"
              placeholder="Escribe tu usuario"
              required
            />
          </Form.Group>

          <Form.Group controlId="login-clave" className="mb-3">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control
              name="clave"
              type="password"
              autoComplete="current-password"
              required
            />
          </Form.Group>

          <Button type="submit" disabled={ocupado}>
            {ocupado ? "Ingresando…" : "Ingresar"}
          </Button>
        </Form>
      )}
    </Container>
  );
}