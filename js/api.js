// direccion del backend (Spring Boot)
const API = "http://localhost:8080/api";

// la sesion (token + datos del usuario) se guarda en el navegador.
// ojo: el backend guarda los tokens en memoria, si se reinicia hay que volver a hacer login
const CLAVE_SESION = "sesion";

function guardarSesion(token, usuario) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify({ token, usuario }));
}

function leerSesion() {
  const guardada = localStorage.getItem(CLAVE_SESION);
  return guardada ? JSON.parse(guardada) : null;
}

function borrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
}

// las paginas que piden login la llaman de primero.
// si no hay sesion manda al login y corta el resto del script de la pagina
function exigirSesion() {
  const sesion = leerSesion();
  if (!sesion) {
    location.replace("index.html");
    throw new Error("Hay que iniciar sesión");
  }
  return sesion;
}

// hace una peticion a la API y devuelve el JSON de la respuesta.
// - si hay sesion manda el header  Authorization: Bearer <token>
// - si la API responde con error, tira un Error con el mensaje del backend (campo "detail")
//   y el codigo en err.status (401 sin login, 403 no es suyo, 404 no existe...)
async function pedir(ruta, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const sesion = leerSesion();
  if (sesion) {
    headers["Authorization"] = "Bearer " + sesion.token;
  }

  let respuesta;
  try {
    respuesta = await fetch(API + ruta, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("No se pudo conectar con la API. ¿Está corriendo el backend?");
  }

  if (!respuesta.ok) {
    // 401 teniendo sesion = el token ya no sirve (ej. se reinicio el backend): de vuelta al login
    if (respuesta.status === 401 && sesion) {
      borrarSesion();
      location.replace("index.html");
    }

    let mensaje = "Error " + respuesta.status;
    try {
      const problema = await respuesta.json();
      if (problema.detail) {
        mensaje = problema.detail;
      }
    } catch {
      // la respuesta no traia JSON, se queda el mensaje generico
    }
    const error = new Error(mensaje);
    error.status = respuesta.status;
    throw error;
  }

  // 204 (ej. logout) no trae cuerpo
  return respuesta.status === 204 ? null : respuesta.json();
}
