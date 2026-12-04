const yo = exigirSesion().usuario.idUsuario;
const idRuta = idDeLaDireccion();

const form = document.getElementById("form-valoracion");
const mensajeError = document.getElementById("mensaje-error");
const errorValoracion = document.getElementById("error-valoracion");
const botonBorrar = document.getElementById("borrar-valoracion");

function estrellas(n) {
  return "★".repeat(n) + "☆".repeat(5 - n);
}

// GET /api/rutas/{id}  y  GET /api/rutas/{id}/valoraciones
async function cargar() {
  try {
    const [ruta, valoraciones] = await Promise.all([
      pedir("/rutas/" + idRuta),
      pedir(`/rutas/${idRuta}/valoraciones`),
    ]);

    document.title = ruta.nombre;
    document.getElementById("nombre").textContent = ruta.nombre;
    document.getElementById("ubicacion").textContent = ruta.ubicacion;
    document.getElementById("superficie").textContent = ruta.tipoSuperficie;
    document.getElementById("distancia").textContent = ruta.distanciaKm;
    document.getElementById("desnivel").textContent = ruta.desnivel;
    document.getElementById("promedio").textContent =
      ruta.calificacionPromedio == null
        ? "Sin calificar"
        : `${ruta.calificacionPromedio} de 5 (${ruta.cantidadValoraciones} valoraciones)`;

    llenarTabla(document.getElementById("valoraciones"), valoraciones, (v) => [
      v.nombreUsuario,
      estrellas(v.calificacion),
      v.comentario,
      v.fecha,
    ]);

    // si ya la habia calificado, el formulario arranca con lo que puso
    const mia = valoraciones.find((v) => v.idUsuario === yo);
    form.calificacion.value = mia ? mia.calificacion : 5;
    form.comentario.value = mia?.comentario ?? "";
    botonBorrar.hidden = !mia;
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// PUT /api/rutas/{id}/valoraciones/{yo}  (sirve para calificar y para cambiar la calificacion)
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  errorValoracion.textContent = "";
  try {
    await pedir(`/rutas/${idRuta}/valoraciones/${yo}`, {
      method: "PUT",
      body: {
        calificacion: Number(form.calificacion.value),
        comentario: form.comentario.value.trim() || null,
      },
    });
    cargar();
  } catch (err) {
    errorValoracion.textContent = err.message;
  }
});

// DELETE /api/rutas/{id}/valoraciones/{yo}
botonBorrar.addEventListener("click", async () => {
  errorValoracion.textContent = "";
  try {
    await pedir(`/rutas/${idRuta}/valoraciones/${yo}`, { method: "DELETE" });
    cargar();
  } catch (err) {
    errorValoracion.textContent = err.message;
  }
});

cargar();
