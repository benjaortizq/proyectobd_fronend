const sesion = exigirSesion();
const yo = sesion.usuario.idUsuario;

const form = document.getElementById("form-perfil");
const mensajeError = document.getElementById("mensaje-error");
const mensajeOk = document.getElementById("mensaje-ok");

// GET /api/usuarios/{id}
async function cargarPerfil() {
  try {
    const usuario = await pedir("/usuarios/" + yo);
    form.nombre.value = usuario.nombreCompleto;
    form.correo.value = usuario.correo;
    form.nacimiento.value = usuario.fechaNacimiento;
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// PUT /api/usuarios/{id}
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeError.textContent = "";
  mensajeOk.textContent = "";
  try {
    const usuario = await pedir("/usuarios/" + yo, {
      method: "PUT",
      body: {
        nombreCompleto: form.nombre.value.trim(),
        correo: form.correo.value.trim(),
        fechaNacimiento: form.nacimiento.value,
      },
    });
    // la sesion guardada en el navegador tambien queda con los datos nuevos
    guardarSesion(sesion.token, usuario);
    mensajeOk.textContent = "Cambios guardados.";
  } catch (err) {
    mensajeError.textContent = err.message;
  }
});

// DELETE /api/usuarios/{id}: se borra todo lo del usuario y se cierra su sesion
document.getElementById("borrar-cuenta").addEventListener("click", async () => {
  const seguro = confirm(
    "¿Seguro que quiere borrar su cuenta? Se borran también todas sus sesiones, metas, " +
      "dispositivos, inscripciones y valoraciones."
  );
  if (!seguro) {
    return;
  }
  try {
    await pedir("/usuarios/" + yo, { method: "DELETE" });
    borrarSesion();
    location.replace("index.html");
  } catch (err) {
    mensajeError.textContent = err.message;
  }
});

cargarPerfil();
