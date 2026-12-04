const sesion = leerSesion();
const mensajeError = document.getElementById("mensaje-error");

// sin sesion no se puede estar aqui
if (!sesion) {
  location.replace("index.html");
} else {
  cargarPerfil();
}

// pide el perfil a la API: asi se revisa que el token siga sirviendo
// (si se reinicio el backend el token ya no existe y responde 401)
async function cargarPerfil() {
  try {
    const usuario = await pedir("/usuarios/" + sesion.usuario.idUsuario);
    document.getElementById("nombre").textContent = usuario.nombreCompleto;
    document.getElementById("correo").textContent = usuario.correo;
    document.getElementById("nacimiento").textContent = usuario.fechaNacimiento;
    document.getElementById("registro").textContent = usuario.fechaRegistro;
  } catch (err) {
    if (err.status === 401) {
      borrarSesion();
      location.replace("index.html");
      return;
    }
    mensajeError.textContent = err.message;
  }
}

document.getElementById("salir").addEventListener("click", async () => {
  try {
    await pedir("/auth/logout", { method: "POST" });
  } catch {
    // aunque falle (ej. el backend esta apagado) se cierra la sesion en el navegador igual
  }
  borrarSesion();
  location.replace("index.html");
});
