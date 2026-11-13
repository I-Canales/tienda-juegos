import { useState } from "react";
import {
  Button,
  Card,
  Col,
  Container,
  ListGroup,
  Modal,
  Row,
} from "react-bootstrap";
import { useApp } from "../context/AppContext";
import { destacados } from "../data/juegos.mock";

function Home() {
  const { carrito } = useApp();
  const [mostrarCarrito, setMostrarCarrito] = useState(false);

  const total = carrito.reduce(
    (suma, producto) => suma + producto.precio,
    0
  );

  const formatearPrecio = (precio) =>
    `$${precio.toLocaleString("es-CL")}`;

  return (
    <Container className="mt-4">
      <h1>Bienvenido a nuestra tienda de Juegos</h1>

      <Button
        className="my-3"
        onClick={() => setMostrarCarrito(true)}
      >
        Carrito de compras ({carrito.length})
      </Button>

      <Modal
        show={mostrarCarrito}
        onHide={() => setMostrarCarrito(false)}
        aria-labelledby="titulo-carrito"
        centered
        scrollable
      >
        <Modal.Header closeButton>
          <Modal.Title id="titulo-carrito">
            Carrito de compras
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {carrito.length === 0 ? (
            <p className="mb-0">Tu carrito está vacío.</p>
          ) : (
            <>
              <ListGroup variant="flush">
                {carrito.map((producto, indice) => (
                  <ListGroup.Item
                    key={`${producto.id}-${indice}`}
                    className="d-flex align-items-center gap-3"
                  >
                    <img
                      src={producto.imagen}
                      alt={producto.nombre}
                      style={{
                        width: 60,
                        height: 60,
                        objectFit: "cover",
                        borderRadius: 6,
                      }}
                    />

                    <div>
                      <p className="fw-bold mb-1">
                        {producto.nombre}
                      </p>
                      <p className="mb-0">
                        {formatearPrecio(producto.precio)}
                      </p>
                    </div>
                  </ListGroup.Item>
                ))}
              </ListGroup>

              <p className="text-end fw-bold mt-3 mb-0">
                Total: {formatearPrecio(total)}
              </p>
            </>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button
            variant="secondary"
            onClick={() => setMostrarCarrito(false)}
          >
            Cerrar
          </Button>
        </Modal.Footer>
      </Modal>

      <h2>Nuestra historia</h2>
      <p>
        En 1987, José Antonio decidió comenzar un emprendimiento personal
        llamado "El Dardo Loco", con la idea de brindarle risas y diversión
        a las personas de su pueblo en Barcelona. Hoy día, 40 años después
        es el fundador de más de 100 tiendas a nivel mundial y uno de los
        proveedores más importantes del mundo cuando se trata de videojuegos.
      </p>

      <img
        src={`${process.env.PUBLIC_URL}/Imagenes/fundador.png`}
        alt="Fundador de la empresa"
        style={{ width: 200, height: "auto" }}
      />

      <p className="mt-3">
        <em>Navega por nuestros catálogos para encontrar tu juego ideal</em>
      </p>

      <h3>Productos destacados (los más vendidos de la semana)</h3>

      <Row xs={1} md={3} className="g-3">
        {destacados.map((juego) => (
          <Col key={juego.id}>
            <Card className="h-100 text-center">
              <Card.Img
                variant="top"
                src={juego.imagen}
                alt={juego.nombre}
                style={{ height: 160, objectFit: "cover" }}
              />
              <Card.Body>
                <Card.Title as="h4" className="h6">
                  {juego.nombre}
                </Card.Title>
                <Card.Text className="text-success fw-bold">
                  Precio anterior: <strong>{juego.precioAnterior}</strong>
                  {" "}- Precio actual:{" "}
                  <strong>{juego.precioActual}</strong>
                </Card.Text>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
    </Container>
  );
}

export default Home;