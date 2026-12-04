// si ya hay sesion iniciada, directo a la pagina de inicio
if (leerSesion()) {
  location.replace("inicio.html");
}

const form = document.getElementById("form-registro");
const mensajeError = document.getElementById("mensaje-error");
const botonCrear = form.querySelector("button");

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeError.textContent = "";
  botonCrear.disabled = true;
  botonCrear.textContent = "Creando...";

  const correo = form.correo.value.trim();
  try {
    // POST /api/usuarios  (409 si el correo ya existe, 400 si la fecha no es antes de hoy)
    await pedir("/usuarios", {
      method: "POST",
      body: {
        nombreCompleto: form.nombre.value.trim(),
        correo,
        fechaNacimiento: form.nacimiento.value,
      },
    });

    // con la cuenta creada se entra de una vez (el login es solo con el correo)
    const sesion = await pedir("/auth/login", { method: "POST", body: { correo } });
    guardarSesion(sesion.token, sesion.usuario);
    location.href = "inicio.html";
  } catch (err) {
    mensajeError.textContent = err.message;
    botonCrear.disabled = false;
    botonCrear.textContent = "Crear cuenta";
  }
});
