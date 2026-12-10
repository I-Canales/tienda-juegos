# El Dardo Loco · API
Requisitos: JDK 17 o 21 (Maven Wrapper incluido). Desde la carpeta que contiene pom.xml, en PowerShell:
```powershell
$env:TIENDA_ADMIN_CLAVE = Read-Host "Elige una clave para admin"
.\mvnw.cmd spring-boot:run
```
La API escucha en localhost:8080. React usa localhost:3000 con proxy de desarrollo a http://127.0.0.1:8080. En producción, servir la API y React con el mismo origen y HTTPS. Si se omite la variable, el catálogo y los registros de clientes funcionan y el administrador queda deshabilitado. El usuario administrativo es admin. Las cuentas registradas siempre reciben el rol CLIENTE.

## Persistencia
Ejecutar desde la misma carpeta para reutilizar tienda.db. Spring inicializa el esquema al arrancar, Hibernate valida el mapeo y Spring Data JPA realiza las operaciones. La tabla inicializacion evita reinsertar juegos eliminados en arranques posteriores. Los precios son enteros positivos en pesos. Las imágenes son rutas del frontend como /Imagenes/gow.png.

## Capas
producto contiene el controlador REST, los datos de entrada validados, el servicio, la entidad y el repositorio. cuenta implementa registro y consulta de sesión. config configura Spring Security. Los datos privados y hashes BCrypt quedan fuera de las respuestas del catálogo.

## API
| Método | Ruta | Acceso / resultado |
|---|---|---|
| GET | /api/productos | Público, lista por ID |
| GET | /api/productos/{id} | Público, 404 si falta |
| POST | /api/productos | ADMIN, 201 con el nuevo juego |
| PUT | /api/productos/{id} | ADMIN, 200 con el juego actualizado |
| DELETE | /api/productos/{id} | ADMIN, 204 |
| GET | /api/csrf | Token CSRF y nombre de su encabezado |
| POST | /api/registro | Público, JSON, 201 o 409 por duplicado |
| POST | /api/login | Formulario URL-encoded: username y password, 204 o 401 |
| GET | /api/sesion | Usuario autenticado y rol, 401 sin sesión |
| POST | /api/logout | Invalida la sesión, 204 |

Cada escritura, incluido el login, requiere el encabezado devuelto por GET /api/csrf y la cookie de la misma sesión. Solicitar un token fresco tras iniciar o cerrar sesión. Sin el token válido se obtiene 403. Con token válido, un visitante recibe 401 al intentar una escritura administrativa, y un cliente autenticado recibe 403. Los campos de producto son nombre, precio e imagen. Para preparar la entrega basta comprimir los fuentes sin target, la base con cuentas reales ni credenciales.
