# Frontend proyecto BD

HTML + CSS + JavaScript, sin instalar nada.

## Cómo correrlo

1. Levantar el backend (`proyectodb_backend`), que queda en `http://localhost:8080`.
2. Abrir `index.html` en el navegador (doble clic o "Open with Live Server" en VS Code).

No hay contraseña: se entra solo con el correo. Usuario de prueba (de `datos.sql`): `mariajose.vargas@correo.com`

## Archivos

Cada página es un `.html` con su `.js` del mismo nombre en `js/`.

- `index.html`: login (`POST /api/auth/login`)
- `registro.html`: crear cuenta (`POST /api/usuarios`) y entrar de una vez
- `inicio.html`: datos del usuario, menú y cerrar sesión (`POST /api/auth/logout`)
- `perfil.html`: editar o borrar la cuenta (`PUT` / `DELETE /api/usuarios/{id}`)
- `sesiones.html`: mis sesiones con filtros (`GET /api/usuarios/{id}/sesiones`)
- `sesion.html`: registrar una sesión nueva; con `?id=` ver, editar o borrar una, y agregarle o quitarle dispositivos (`/api/sesiones/...`)
- `metas.html`: mis metas y crear una (`/api/usuarios/{id}/metas`, `POST /api/metas`)
- `meta.html?id=`: progreso de la meta, editarla (incluido el estado) o borrarla (`/api/metas/{id}`)
- `dispositivos.html`: mis dispositivos: agregar, editar y borrar (`/api/dispositivos`)
- `eventos.html`: eventos con filtros y mis inscripciones (`/api/eventos`, `/api/usuarios/{id}/inscripciones`)
- `evento.html?id=`: detalle del evento, inscritos y resultados; inscribirse, cargar mi resultado o desinscribirse
- `rutas.html`: rutas con filtros y agregar una (`/api/rutas`)
- `ruta.html?id=`: detalle de la ruta, sus valoraciones y calificarla (`/api/rutas/{id}/valoraciones`)
- `tipos.html`: tipos de actividad (`GET /api/tipos-actividad`)

Compartidos:

- `js/api.js`: dirección de la API, la sesión guardada y la función `pedir(...)`, que manda el token en cada petición
- `js/comun.js`: ayudas para llenar tablas, listas y filtros
- `css/estilos.css`: estilos

Todas las páginas menos el login y el registro piden haber iniciado sesión.

Si se reinicia el backend los tokens se pierden y la página manda de vuelta al login.
