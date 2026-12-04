exigirSesion();

const filtros = document.getElementById("form-filtros");
const formRuta = document.getElementById("form-ruta");
const mensajeError = document.getElementById("mensaje-error");
const errorRuta = document.getElementById("error-ruta");

// GET /api/rutas?superficie=&ubicacion=  (ya trae el promedio de calificacion)
async function cargarRutas() {
  mensajeError.textContent = "";
  try {
    const rutas = await pedir("/rutas" + filtrosDe(filtros));
    llenarTabla(document.getElementById("rutas"), rutas, (r) => [
      r.nombre,
      r.ubicacion,
      r.tipoSuperficie,
      r.distanciaKm,
      r.desnivel,
      r.calificacionPromedio == null
        ? "Sin calificar"
        : `${r.calificacionPromedio} ★ (${r.cantidadValoraciones})`,
      enlace("Ver", "ruta.html?id=" + r.idRuta),
    ]);
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

filtros.addEventListener("submit", (evento) => {
  evento.preventDefault();
  cargarRutas();
});

// POST /api/rutas  (409 si ya hay una ruta con ese nombre)
formRuta.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  errorRuta.textContent = "";
  try {
    await pedir("/rutas", {
      method: "POST",
      body: {
        nombre: formRuta.nombre.value.trim(),
        ubicacion: formRuta.ubicacion.value.trim(),
        tipoSuperficie: formRuta.superficie.value,
        distanciaKm: Number(formRuta.distancia.value),
        desnivel: numeroONull(formRuta.desnivel),
      },
    });
    formRuta.reset();
    cargarRutas();
  } catch (err) {
    errorRuta.textContent = err.message;
  }
});

cargarRutas();
