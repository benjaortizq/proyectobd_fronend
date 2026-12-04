exigirSesion();
const idMeta = idDeLaDireccion();

const form = document.getElementById("form-meta");
const mensajeError = document.getElementById("mensaje-error");
const mensajeOk = document.getElementById("mensaje-ok");

// los eventos para el formulario: GET /api/eventos
async function cargarEventos() {
  try {
    const eventos = await pedir("/eventos");
    agregarOpciones(form.evento, eventos, (ev) => ev.idEvento, (ev) => `${ev.nombre} (${ev.fecha})`);
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// GET /api/metas/{id}  y  GET /api/metas/{id}/progreso
// (el progreso suma las sesiones entre la fecha de inicio y la de fin, en la unidad de la meta)
async function cargar() {
  try {
    const [meta, progreso] = await Promise.all([
      pedir("/metas/" + idMeta),
      pedir(`/metas/${idMeta}/progreso`),
    ]);

    document.title = meta.descripcion;
    document.getElementById("titulo").textContent = meta.descripcion;

    document.getElementById("barra").value = Number(progreso.porcentaje);
    document.getElementById("progreso").textContent =
      `Lleva ${progreso.logrado} de ${progreso.valorObjetivo} ${progreso.unidad} ` +
      `(${progreso.porcentaje} %), con ${progreso.sesionesEnElPeriodo} sesiones ` +
      `entre ${meta.fechaInicio} y ${meta.fechaFinalizacion}.`;

    form.descripcion.value = meta.descripcion;
    form.valor.value = meta.valorObjetivo;
    form.unidad.value = meta.unidad;
    form.inicio.value = meta.fechaInicio;
    form.fin.value = meta.fechaFinalizacion;
    form.estado.value = meta.estado;
    form.evento.value = meta.idEvento ?? "";
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// PUT /api/metas/{id}  (tambien cambia el estado)
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeError.textContent = "";
  mensajeOk.textContent = "";
  try {
    await pedir("/metas/" + idMeta, {
      method: "PUT",
      body: {
        descripcion: form.descripcion.value.trim(),
        valorObjetivo: Number(form.valor.value),
        unidad: form.unidad.value,
        fechaInicio: form.inicio.value,
        fechaFinalizacion: form.fin.value,
        estado: form.estado.value,
        idEvento: numeroONull(form.evento),
      },
    });
    mensajeOk.textContent = "Cambios guardados.";
    cargar(); // el progreso puede cambiar si se cambiaron las fechas o la unidad
  } catch (err) {
    mensajeError.textContent = err.message;
  }
});

// DELETE /api/metas/{id}
document.getElementById("borrar").addEventListener("click", async () => {
  if (!confirm("¿Seguro que quiere borrar esta meta?")) {
    return;
  }
  try {
    await pedir("/metas/" + idMeta, { method: "DELETE" });
    location.replace("metas.html");
  } catch (err) {
    mensajeError.textContent = err.message;
  }
});

// primero los eventos, para que la lista ya los tenga cuando se cargue la meta
cargarEventos().then(cargar);
