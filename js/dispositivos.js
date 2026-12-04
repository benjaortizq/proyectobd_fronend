const yo = exigirSesion().usuario.idUsuario;

const form = document.getElementById("form-dispositivo");
const titulo = document.getElementById("titulo-form");
const botonCancelar = document.getElementById("cancelar");
const mensajeError = document.getElementById("mensaje-error");
const errorForm = document.getElementById("error-form");

// id del dispositivo que se esta editando, null si el formulario es para uno nuevo
let editando = null;

// GET /api/usuarios/{yo}/dispositivos
async function cargarDispositivos() {
  try {
    const dispositivos = await pedir(`/usuarios/${yo}/dispositivos`);
    llenarTabla(document.getElementById("dispositivos"), dispositivos, (d) => [
      d.tipo,
      d.marca,
      d.modelo,
      d.anio,
      boton("Editar", () => editar(d)),
      boton("Borrar", () => borrar(d), "chico peligro"),
    ]);
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// pasa los datos del dispositivo al formulario para cambiarlos
function editar(d) {
  editando = d.idDispositivo;
  form.tipo.value = d.tipo;
  form.marca.value = d.marca;
  form.modelo.value = d.modelo;
  form.anio.value = d.anio;
  titulo.textContent = "Editar dispositivo";
  botonCancelar.hidden = false;
  errorForm.textContent = "";
}

// el formulario vuelve a ser para agregar uno nuevo
function dejarDeEditar() {
  editando = null;
  form.reset();
  titulo.textContent = "Agregar dispositivo";
  botonCancelar.hidden = true;
  errorForm.textContent = "";
}

botonCancelar.addEventListener("click", dejarDeEditar);

// POST /api/dispositivos (nuevo)  o  PUT /api/dispositivos/{id} (cambiar)
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  errorForm.textContent = "";

  const datos = {
    tipo: form.tipo.value,
    marca: form.marca.value.trim(),
    modelo: form.modelo.value.trim(),
    anio: Number(form.anio.value),
  };

  try {
    if (editando === null) {
      await pedir("/dispositivos", { method: "POST", body: datos });
    } else {
      await pedir("/dispositivos/" + editando, { method: "PUT", body: datos });
    }
    dejarDeEditar();
    cargarDispositivos();
  } catch (err) {
    errorForm.textContent = err.message;
  }
});

// DELETE /api/dispositivos/{id}  (se quita de las sesiones donde se uso, las sesiones quedan)
async function borrar(d) {
  if (!confirm(`¿Borrar ${d.marca} ${d.modelo}? Se quita también de las sesiones donde se usó.`)) {
    return;
  }
  mensajeError.textContent = "";
  try {
    await pedir("/dispositivos/" + d.idDispositivo, { method: "DELETE" });
    if (editando === d.idDispositivo) {
      dejarDeEditar();
    }
    cargarDispositivos();
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

cargarDispositivos();
