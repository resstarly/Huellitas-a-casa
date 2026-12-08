const $ = id => document.getElementById(id);
const listaMascotas = $("listaMascotas");
const buscador = $("buscador");
const categoria = $("categoria");
const filtroTamano = $("filtroTamano");
const panelFavoritos = $("panelFavoritos");
const overlay = $("overlay");
const itemsFavoritos = $("itemsFavoritos");
const contadorFavoritos = $("contadorFavoritos");
let seleccionadas = [];

try {
    const guardadas = JSON.parse(localStorage.getItem("huellitasLista") || "[]");
    if (Array.isArray(guardadas)) seleccionadas = guardadas.filter(id => mascotas.some(m => m.id === id));
} catch (error) { seleccionadas = []; }

function guardarLista() {
    try { localStorage.setItem("huellitasLista", JSON.stringify(seleccionadas)); }
    catch (error) { console.warn("No se pudo guardar la lista."); }
}

let temporizadorNotificacion;
function mostrarNotificacion(mensaje) {
    clearTimeout(temporizadorNotificacion);
    const n = $("notificacion");
    n.textContent = mensaje;
    n.classList.add("visible");
    temporizadorNotificacion = setTimeout(() => {
        n.classList.remove("visible");
    }, 2500);
}

function actualizarContador() {
    contadorFavoritos.textContent = seleccionadas.length;
    $("totalSeleccionadas").textContent = seleccionadas.length;
}

function alternarSeleccion(id) {
    if (seleccionadas.includes(id)) {
        seleccionadas = seleccionadas.filter(item => item !== id);
        mostrarNotificacion("Mascota retirada de tu lista.");
    } else {
        seleccionadas.push(id);
        mostrarNotificacion("Mascota agregada a tu lista.");
    }
    guardarLista();
    actualizarContador();
    filtrarMascotas();
    if (panelFavoritos.classList.contains("activo")) mostrarLista();
}

function ordenarMascotas(lista) {
    const copia = [...lista];
    const orden = $("ordenar").value;
    if (orden === "nombre-asc") copia.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    if (orden === "edad-asc") copia.sort((a, b) => a.edad - b.edad);
    if (orden === "edad-desc") copia.sort((a, b) => b.edad - a.edad);
    return copia;
}

function crearTarjeta(mascota) {
    const estaSeleccionada = seleccionadas.includes(mascota.id);
    const tarjeta = document.createElement("article");
    tarjeta.className = "mascota-card";
    tarjeta.innerHTML = `
        <div class="mascota-imagen">
            <img src="${mascota.imagen}" alt="${mascota.nombre}, ${mascota.especie.toLowerCase()} en adopción" loading="lazy">
            <span class="etiqueta-especie">${mascota.especie}</span>
        </div>
        <div class="mascota-info">
            <div class="mascota-titulo"><h3>${mascota.nombre}</h3><span class="estado-mascota">${estaSeleccionada ? "En mi lista" : "Disponible"}</span></div>
            <p class="dato-mascota">${mascota.genero} · ${mascota.edadTexto} · ${mascota.tamano}</p>
            <p class="descripcion-mascota">${mascota.descripcion}</p>
            <button class="btn-adoptar ${estaSeleccionada ? "seleccionado" : ""}" type="button" data-seleccionar="${mascota.id}">${estaSeleccionada ? "Quitar de mi lista" : "Agregar a mi lista"}</button>
        </div>`;
    return tarjeta;
}

function mostrarMascotas(lista) {
    listaMascotas.innerHTML = "";
    $("resultadoBusqueda").textContent = `${lista.length} resultado${lista.length === 1 ? "" : "s"}`;
    if (!lista.length) {
        listaMascotas.innerHTML = '<p class="sin-resultados">No encontramos mascotas con esos criterios. Prueba con otra búsqueda.</p>';
        return;
    }
    lista.forEach((mascota, indice) => {
        const tarjeta = crearTarjeta(mascota);
        tarjeta.style.animationDelay = `${indice * 60}ms`;
        listaMascotas.appendChild(tarjeta);
    });
}

function filtrarMascotas() {
    const texto = buscador.value.toLowerCase().trim();
    const especie = categoria.value;
    const tamano = filtroTamano.value;
    const filtradas = mascotas.filter(m =>
        m.nombre.toLowerCase().includes(texto) &&
        (especie === "todos" || m.especie === especie) &&
        (tamano === "todos" || m.tamano === tamano)
    );
    mostrarMascotas(ordenarMascotas(filtradas));
}

function mostrarLista() {
    itemsFavoritos.innerHTML = "";
    const guardadas = mascotas.filter(m => seleccionadas.includes(m.id));
    if (!guardadas.length) {
        itemsFavoritos.innerHTML = '<p class="favoritos-vacio">Tu lista está vacía. Explora el catálogo y agrega las mascotas que te gustaría adoptar.</p>';
        return;
    }
    guardadas.forEach(m => {
        const item = document.createElement("article");
        item.className = "favorito-item";
        item.innerHTML = `<img src="${m.imagen}" alt="${m.nombre}"><div class="favorito-info"><h3>${m.nombre}</h3><p>${m.especie} · ${m.edadTexto}</p><button type="button" class="quitar-favorito" data-quitar="${m.id}">Quitar de la lista</button></div>`;
        itemsFavoritos.appendChild(item);
    });
}

function abrirLista() {
    panelFavoritos.inert = false;
    panelFavoritos.classList.add("activo");
    overlay.classList.add("activo");
    mostrarLista();
    $("cerrarFavoritos").focus();
}
function cerrarLista() {
    panelFavoritos.classList.remove("activo");
    overlay.classList.remove("activo");
    panelFavoritos.inert = true;
    $("btnFavoritos").focus();
}

buscador.addEventListener("input", filtrarMascotas);
categoria.addEventListener("change", filtrarMascotas);
filtroTamano.addEventListener("change", filtrarMascotas);
$("ordenar").addEventListener("change", filtrarMascotas);
listaMascotas.addEventListener("click", evento => {
    const boton = evento.target.closest("button[data-seleccionar]");
    if (boton) alternarSeleccion(Number(boton.dataset.seleccionar));
});
itemsFavoritos.addEventListener("click", evento => {
    const boton = evento.target.closest("button[data-quitar]");
    if (boton) alternarSeleccion(Number(boton.dataset.quitar));
});
$("btnFavoritos").addEventListener("click", abrirLista);
$("cerrarFavoritos").addEventListener("click", cerrarLista);
overlay.addEventListener("click", cerrarLista);
document.addEventListener("keydown", evento => {
    if (evento.key === "Escape" && panelFavoritos.classList.contains("activo")) cerrarLista();
});
$("irAdopcion").addEventListener("click", cerrarLista);
$("vaciarLista").addEventListener("click", () => {
    seleccionadas = []; guardarLista(); actualizarContador(); filtrarMascotas(); mostrarLista();
    mostrarNotificacion("Tu lista fue vaciada.");
});

filtrarMascotas();
actualizarContador();
const formulario = $("form-contacto");
if (formulario) {
    formulario.addEventListener("submit", evento => {
        evento.preventDefault();
        if (!formulario.checkValidity()) { formulario.reportValidity(); return; }
        mostrarNotificacion("¡Mensaje enviado correctamente!");
        formulario.reset();
    });
}
