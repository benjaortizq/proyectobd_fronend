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

// GET /api/usuarios/{yo}/sesiones?tipo=&desde=&hasta=
// la duracion, el ritmo y la velocidad ya vienen calculados (salen de la vista vw_metricas_entreno)
async function cargarSesiones() {
  mensajeError.textContent = "";
  try {
    const sesiones = await pedir(`/usuarios/${yo}/sesiones` + filtrosDe(filtros));
    llenarTabla(document.getElementById("sesiones"), sesiones, (s) => [
      s.fecha,
      s.tipoActividad,
      s.esInterior ? "Interior" : s.ruta,
      s.distanciaKm,
      s.duracion,
      s.ritmoPorKm,
      s.velocidadKmh,
      s.evento,
      enlace("Ver", "sesion.html?id=" + s.idSesion),
    ]);
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

filtros.addEventListener("submit", (evento) => {
  evento.preventDefault();
  cargarSesiones();
});

cargarTipos();
cargarSesiones();
