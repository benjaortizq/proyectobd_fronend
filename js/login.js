// si ya hay sesion iniciada, directo a la pagina de inicio
if (leerSesion()) {
  location.replace("inicio.html");
}

const form = document.getElementById("form-login");
const mensajeError = document.getElementById("mensaje-error");
const boton = form.querySelector("button");

form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeError.textContent = "";
  boton.disabled = true;
  boton.textContent = "Entrando...";

  try {
    // POST /api/auth/login  ->  { token, usuario }
    const sesion = await pedir("/auth/login", {
      method: "POST",
      body: {
        correo: form.correo.value.trim(),
        contrasena: form.contrasena.value,
      },
    });
    guardarSesion(sesion.token, sesion.usuario);
    location.href = "inicio.html";
  } catch (err) {
    mensajeError.textContent = err.message;
    boton.disabled = false;
    boton.textContent = "Entrar";
  }
});
