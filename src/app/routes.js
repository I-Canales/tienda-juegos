import Home from "../pages/Home";
import Products from "../pages/Products";
import Contact from "../pages/Contact";
import Acceso from "../pages/Acceso.jsx";
import Administracion from "../pages/Administracion.jsx";

const routes = [
  { path: "/", element: <Home /> },
  { path: "/productos", element: <Products /> },
  { path: "/contacto", element: <Contact /> },
  { path: "/acceso", element: <Acceso /> },
  { path: "/administracion", element: <Administracion /> },
];

export default routes;