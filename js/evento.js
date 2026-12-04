const yo = exigirSesion().usuario.idUsuario;
const idEvento = idDeLaDireccion();

const formInscribirse = document.getElementById("form-inscribirse");
const formResultado = document.getElementById("form-resultado");
const orden = document.getElementById("orden");
const mensajeError = document.getElementById("mensaje-error");

// GET /api/eventos/{id}  y  GET /api/eventos/{id}/inscripciones (?orden=posicion para los resultados)
async function cargar() {
  try {
    const [datos, inscritos] = await Promise.all([
      pedir("/eventos/" + idEvento),
      pedir(`/eventos/${idEvento}/inscripciones` + (orden.value ? "?orden=" + orden.value : "")),
    ]);

    document.title = datos.nombre;
    document.getElementById("nombre").textContent = datos.nombre;
    document.getElementById("tipo").textContent = datos.tipoActividad;
    document.getElementById("fecha").textContent = datos.fecha;
    document.getElementById("horario").textContent =
      horaCorta(datos.horaInicio) + " a " + horaCorta(datos.horaCierre);
    document.getElementById("ubicacion").textContent = datos.ubicacion;
    document.getElementById("cantidad").textContent = datos.cantidadInscritos;

    llenarTabla(document.getElementById("inscritos"), inscritos, (i) => [
      i.dorsal,
      i.nombreUsuario,
      i.tiempo,
      i.posicion,
    ]);

    // si ya estoy inscrito se muestra mi inscripcion, si no el formulario para inscribirme
    const mia = inscritos.find((i) => i.idUsuario === yo);
    document.getElementById("inscribirse").hidden = Boolean(mia);
    document.getElementById("mi-inscripcion").hidden = !mia;
    if (mia) {
      document.getElementById("mi-dorsal").textContent = mia.dorsal;
      formResultado.tiempo.value = mia.tiempo ?? "";
      formResultado.posicion.value = mia.posicion ?? "";
    }
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// POST /api/eventos/{id}/inscripciones  body: { dorsal }  (409 si el dorsal ya lo tiene otro)
formInscribirse.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeError.textContent = "";
  try {
    await pedir(`/eventos/${idEvento}/inscripciones`, {
      method: "POST",
      body: { dorsal: Number(formInscribirse.dorsal.value) },
    });
    formInscribirse.reset();
    cargar();
  } catch (err) {
    mensajeError.textContent = err.message;
  }
});

// PATCH /api/eventos/{id}/inscripciones/{yo}  body: { tiempo, posicion }
// el que vaya vacio se queda como estaba
formResultado.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeError.textContent = "";
  try {
    await pedir(`/eventos/${idEvento}/inscripciones/${yo}`, {
      method: "PATCH",
      body: {
        tiempo: formResultado.tiempo.value.trim() || null,
        posicion: numeroONull(formResultado.posicion),
      },
    });
    cargar();
  } catch (err) {
    mensajeError.textContent = err.message;
  }
});

// DELETE /api/eventos/{id}/inscripciones/{yo}
document.getElementById("desinscribirme").addEventListener("click", async () => {
  if (!confirm("¿Seguro que quiere desinscribirse de este evento?")) {
    return;
  }
  mensajeError.textContent = "";
  try {
    await pedir(`/eventos/${idEvento}/inscripciones/${yo}`, { method: "DELETE" });
    cargar();
  } catch (err) {
    mensajeError.textContent = err.message;
  }
});

orden.addEventListener("change", cargar);

cargar();
