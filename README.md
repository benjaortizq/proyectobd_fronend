# Frontend proyecto BD

HTML + CSS + JavaScript, sin instalar nada.

## Cómo correrlo

1. Levantar el backend (`proyectodb_backend`), que queda en `http://localhost:8080`.
2. Abrir `index.html` en el navegador (doble clic o "Open with Live Server" en VS Code).

Usuario de prueba (de `datos.sql`): `mariajose.vargas@correo.com` / `clave123`

## Archivos

- `index.html` + `js/login.js`: login (`POST /api/auth/login`)
- `inicio.html` + `js/inicio.js`: datos del usuario (`GET /api/usuarios/{id}`) y cerrar sesión (`POST /api/auth/logout`)
- `js/api.js`: dirección de la API y la función `pedir(...)`, que manda el token en cada petición
- `css/estilos.css`: estilos

Si se reinicia el backend los tokens se pierden y la página manda de vuelta al login.
