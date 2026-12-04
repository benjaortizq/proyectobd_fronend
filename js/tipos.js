exigirSesion();

const mensajeError = document.getElementById("mensaje-error");

// GET /api/tipos-actividad
async function cargarTipos() {
  try {
    const tipos = await pedir("/tipos-actividad");
    llenarTabla(document.getElementById("tipos"), tipos, (t) => [t.idTipo, t.nombre, t.descripcion]);
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

cargarTipos();
