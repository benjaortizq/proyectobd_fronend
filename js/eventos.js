const yo = exigirSesion().usuario.idUsuario;

const filtros = document.getElementById("form-filtros");
const mensajeError = document.getElementById("mensaje-error");

// los tipos de actividad para el filtro: GET /api/tipos-actividad
async function cargarTipos() {
  try {
    const tipos = await pedir("/tipos-actividad");
    agregarOpciones(filtros.tipo, tipos, (t) => t.idTipo, (t) => t.nombre);
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// GET /api/eventos?tipo=&desde=&hasta=
async function cargarEventos() {
  mensajeError.textContent = "";
  try {
    const eventos = await pedir("/eventos" + filtrosDe(filtros));
    llenarTabla(document.getElementById("eventos"), eventos, (ev) => [
      ev.nombre,
      ev.tipoActividad,
      ev.fecha,
      horaCorta(ev.horaInicio) + " a " + horaCorta(ev.horaCierre),
      ev.ubicacion,
      ev.cantidadInscritos,
      enlace("Ver", "evento.html?id=" + ev.idEvento),
    ]);
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// GET /api/usuarios/{yo}/inscripciones
async function cargarInscripciones() {
  try {
    const inscripciones = await pedir(`/usuarios/${yo}/inscripciones`);
    llenarTabla(document.getElementById("inscripciones"), inscripciones, (i) => [
      i.nombreEvento,
      i.fechaEvento,
      i.dorsal,
      i.tiempo,
      i.posicion,
      enlace("Ver", "evento.html?id=" + i.idEvento),
    ]);
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

filtros.addEventListener("submit", (evento) => {
  evento.preventDefault();
  cargarEventos();
});

cargarTipos();
cargarEventos();
cargarInscripciones();
