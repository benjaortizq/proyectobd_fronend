const yo = exigirSesion().usuario.idUsuario;
const idSesion = idDeLaDireccion(); // null = sesion nueva

const form = document.getElementById("form-sesion");
const formDispositivo = document.getElementById("form-dispositivo");
const mensajeError = document.getElementById("mensaje-error");
const mensajeOk = document.getElementById("mensaje-ok");
const errorDispositivo = document.getElementById("error-dispositivo");

let misDispositivos = [];

// si es en interior no lleva ruta (asi lo pide el check de la BD)
function actualizarRuta() {
  form.ruta.disabled = form.interior.checked;
  if (form.interior.checked) {
    form.ruta.value = "";
  }
}

form.interior.addEventListener("change", actualizarRuta);

// llena las listas del formulario (tipos, rutas, mis eventos y mis dispositivos)
// y si la sesion ya existe, la carga
async function cargar() {
  try {
    const [tipos, rutas, inscripciones, dispositivos] = await Promise.all([
      pedir("/tipos-actividad"),
      pedir("/rutas"),
      pedir(`/usuarios/${yo}/inscripciones`),
      pedir(`/usuarios/${yo}/dispositivos`),
    ]);
    agregarOpciones(form.tipo, tipos, (t) => t.idTipo, (t) => t.nombre);
    agregarOpciones(form.ruta, rutas, (r) => r.idRuta, (r) => `${r.nombre} (${r.distanciaKm} km)`);
    // solo los eventos en los que estoy inscrito (la API no deja poner otros)
    agregarOpciones(form.evento, inscripciones, (i) => i.idEvento, (i) => `${i.nombreEvento} (${i.fechaEvento})`);
    misDispositivos = dispositivos;

    if (idSesion !== null) {
      await cargarSesion();
    }
  } catch (err) {
    mensajeError.textContent = err.message;
  }
}

// GET /api/sesiones/{id}  (trae tambien los dispositivos que se usaron)
async function cargarSesion() {
  const s = await pedir("/sesiones/" + idSesion);

  document.title = "Sesión del " + s.fecha;
  document.getElementById("titulo").textContent = "Sesión del " + s.fecha;
  form.tipo.value = s.idTipo;
  form.fecha.value = s.fecha;
  form.inicio.value = s.horaInicio;
  form.fin.value = s.horaFinalizacion;
  form.interior.checked = s.esInterior;
  form.ruta.value = s.idRuta ?? "";
  form.evento.value = s.idEvento ?? "";
  form.distancia.value = s.distanciaKm;
  form.bpm.value = s.bpmPromedio ?? "";
  form.calorias.value = s.calorias ?? "";
  actualizarRuta();

  mostrarDispositivos(s.dispositivos);
  document.getElementById("dispositivos").hidden = false;
}

// la tabla con los dispositivos de la sesion. en la lista para agregar quedan solo los que faltan
function mostrarDispositivos(usados) {
  llenarTabla(document.getElementById("lista-dispositivos"), usados, (d) => [
    d.tipo,
    d.marca,
    d.modelo,
    boton("Quitar", () => quitarDispositivo(d.idDispositivo), "chico peligro"),
  ]);

  const idsUsados = usados.map((d) => d.idDispositivo);
  const faltan = misDispositivos.filter((d) => !idsUsados.includes(d.idDispositivo));
  formDispositivo.dispositivo.length = 1; // deja solo "Elija uno de sus dispositivos"
  agregarOpciones(formDispositivo.dispositivo, faltan, (d) => d.idDispositivo, (d) => `${d.marca} ${d.modelo} (${d.tipo})`);
}

// POST /api/sesiones (nueva)  o  PUT /api/sesiones/{id} (cambiar)
form.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  mensajeError.textContent = "";
  mensajeOk.textContent = "";

  const datos = {
    idTipo: Number(form.tipo.value),
    fecha: form.fecha.value,
    horaInicio: form.inicio.value,
    horaFinalizacion: form.fin.value,
    esInterior: form.interior.checked,
    idRuta: form.interior.checked ? null : Number(form.ruta.value),
    idEvento: numeroONull(form.evento),
    distanciaKm: Number(form.distancia.value),
    bpmPromedio: numeroONull(form.bpm),
    calorias: numeroONull(form.calorias),
  };

  try {
    if (idSesion === null) {
      const nueva = await pedir("/sesiones", { method: "POST", body: datos });
      // ya guardada se abre otra vez, ahora con la parte para agregarle dispositivos
      location.replace("sesion.html?id=" + nueva.idSesion);
    } else {
      await pedir("/sesiones/" + idSesion, { method: "PUT", body: datos });
      mensajeOk.textContent = "Cambios guardados.";
    }
  } catch (err) {
    mensajeError.textContent = err.message;
  }
});

// POST /api/sesiones/{id}/dispositivos  body: { idDispositivo }  (responde la lista nueva)
formDispositivo.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  errorDispositivo.textContent = "";
  try {
    const usados = await pedir(`/sesiones/${idSesion}/dispositivos`, {
      method: "POST",
      body: { idDispositivo: Number(formDispositivo.dispositivo.value) },
    });
    mostrarDispositivos(usados);
  } catch (err) {
    errorDispositivo.textContent = err.message;
  }
});

// DELETE /api/sesiones/{id}/dispositivos/{idDispositivo}  (el dispositivo sigue existiendo)
async function quitarDispositivo(idDispositivo) {
  errorDispositivo.textContent = "";
  try {
    await pedir(`/sesiones/${idSesion}/dispositivos/${idDispositivo}`, { method: "DELETE" });
    mostrarDispositivos(await pedir(`/sesiones/${idSesion}/dispositivos`));
  } catch (err) {
    errorDispositivo.textContent = err.message;
  }
}

// DELETE /api/sesiones/{id}
document.getElementById("borrar").addEventListener("click", async () => {
  if (!confirm("¿Seguro que quiere borrar esta sesión?")) {
    return;
  }
  errorDispositivo.textContent = "";
  try {
    await pedir("/sesiones/" + idSesion, { method: "DELETE" });
    location.replace("sesiones.html");
  } catch (err) {
    errorDispositivo.textContent = err.message;
  }
});

cargar();
