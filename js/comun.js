// ayudas que usan varias paginas para llenar tablas, listas y formularios.
// todo se mete con textContent (nunca con innerHTML): asi lo que escribe la gente
// (nombres, comentarios...) se muestra como texto y no se interpreta como HTML

// el id que viene en la direccion, ej. en ruta.html?id=3 da 3. null si no viene
function idDeLaDireccion() {
  const id = new URLSearchParams(location.search).get("id");
  return id === null ? null : Number(id);
}

// valor de un campo numerico (input o select), o null si quedo vacio (para los campos opcionales)
function numeroONull(campo) {
  return campo.value === "" ? null : Number(campo.value);
}

// "06:00:00" -> "06:00"
function horaCorta(hora) {
  return hora ? hora.slice(0, 5) : "";
}

// arma "?campo=valor&..." con los campos del formulario de filtros que no estan vacios.
// el name de cada campo tiene que ser el nombre del filtro en la API (ej. name="desde")
function filtrosDe(form) {
  const params = new URLSearchParams();
  for (const [campo, valor] of new FormData(form)) {
    if (valor.trim() !== "") {
      params.set(campo, valor.trim());
    }
  }
  const texto = params.toString();
  return texto ? "?" + texto : "";
}

// llena el <tbody> con una fila por elemento de la lista.
// columnas(elemento) devuelve lo que va en cada celda: texto, numero, null (vacia) o un elemento (enlace, boton)
function llenarTabla(tbody, lista, columnas) {
  tbody.replaceChildren();

  if (lista.length === 0) {
    const celda = document.createElement("td");
    celda.colSpan = tbody.closest("table").querySelectorAll("th").length;
    celda.className = "vacio";
    celda.textContent = "No hay nada que mostrar.";
    const fila = document.createElement("tr");
    fila.append(celda);
    tbody.append(fila);
    return;
  }

  for (const elemento of lista) {
    const fila = document.createElement("tr");
    for (const valor of columnas(elemento)) {
      const celda = document.createElement("td");
      if (valor instanceof Node) {
        celda.append(valor);
      } else {
        celda.textContent = valor ?? "";
      }
      fila.append(celda);
    }
    tbody.append(fila);
  }
}

// agrega una <option> por elemento, despues de las que ya trae el <select> en el HTML (ej. "Todos")
function agregarOpciones(select, lista, valorDe, textoDe) {
  for (const elemento of lista) {
    select.append(new Option(textoDe(elemento), valorDe(elemento)));
  }
}

function enlace(texto, href) {
  const a = document.createElement("a");
  a.href = href;
  a.textContent = texto;
  return a;
}

// boton chiquito para las tablas
function boton(texto, alHacerClic, clase = "chico") {
  const b = document.createElement("button");
  b.type = "button";
  b.className = clase;
  b.textContent = texto;
  b.addEventListener("click", alHacerClic);
  return b;
}
