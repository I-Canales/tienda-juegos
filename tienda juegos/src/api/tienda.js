import axios from "axios";

export const api = axios.create({ baseURL: "/api" });

export async function escribir(method, url, data) {
  const { data: csrf } = await api.get("/csrf");

  const respuesta = await api.request({
    method,
    url,
    data,
    headers: { [csrf.headerName]: csrf.token },
  });

  return respuesta.data;
}

export function iniciarSesion(usuario, clave) {
  const datos = new URLSearchParams({
    username: usuario,
    password: clave,
  });

  return escribir("post", "/login", datos);
}

export function cerrarSesion() {
  return escribir("post", "/logout");
}