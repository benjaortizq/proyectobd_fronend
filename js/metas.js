const yo = exigirSesion().usuario.idUsuario;

const filtros = document.getElementById("form-filtros");
const formMeta = document.getElementById("form-meta");
const mensajeError = document.getElementById("mensaje-error");
const errorMeta = document.getElementById("error-meta");

// GET /api/usuarios/{yo}/metas?estado=
async function cargarMetas() {
  mensajeError.textContent = "";
  try {
    const metas = await pedir(`/usuarios/${yo}/metas` + filtrosDe(filtros));
    llenarTabla(document.getElementById("metas"), metas, (m) => [
      m.descripcion,
      `${m.valorObjetivo} ${m.unidad}`,
      m.fechaInicio,
      m.fechaFinalizacion,
      m.estado.replace("_", " "),
      m.evento,
      enlace("Ver", "meta.html?id=" + m.idMeta),
    ]);
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// los eventos para el formulario: GET /api/eventos
async function cargarEventos() {
  try {
    const eventos = await pedir("/eventos");
    agregarOpciones(formMeta.evento, eventos, (ev) => ev.idEvento, (ev) => `${ev.nombre} (${ev.fecha})`);
  } catch (err) {
    errorMeta.textContent = err.message;
  }
}

filtros.addEventListener("submit", (evento) => {
  evento.preventDefault();
  cargarMetas();
});

// POST /api/metas  (arranca en estado pendiente)
formMeta.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  errorMeta.textContent = "";
  try {
    await pedir("/metas", {
      method: "POST",
      body: {
        descripcion: formMeta.descripcion.value.trim(),
        valorObjetivo: Number(formMeta.valor.value),
        unidad: formMeta.unidad.value,
        fechaInicio: formMeta.inicio.value,
        fechaFinalizacion: formMeta.fin.value,
        idEvento: numeroONull(formMeta.evento),
      },
    });
    formMeta.reset();
    cargarMetas();
  } catch (err) {
    errorMeta.textContent = err.message;
  }
});

cargarMetas();
cargarEventos();
