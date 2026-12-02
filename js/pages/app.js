import { verificarSesion } from "../services/auth.service.js";
import {
    listarAlbumes,
    obtenerAlbum,
    crearAlbum,
    editarAlbum,
    cambiarGenero,
    subirPortada,
    agregarCancion,
    editarCancion,
    eliminarCancion,
    eliminarAlbum,
} from "../services/albumes.service.js";
import { obtenerToken, cerrarSesion } from "../sesion.js";
import { API_URL } from "../config.js";

const rolUsuario = document.querySelector("#rol-usuario");
const btnSalir = document.querySelector("#btn-salir");
const btnAgregar = document.querySelector("#btn-agregar");
const formFiltro = document.querySelector("#form-filtro");
const filtroArtista = document.querySelector("#filtro-artista");
const btnVerTodos = document.querySelector("#btn-ver-todos");
const mensaje = document.querySelector("#mensaje");
const lista = document.querySelector("#lista-albumes");
const plantilla = document.querySelector("#plantilla-album");

const dialogoAlbum = document.querySelector("#dialogo-album");
const formAlbum = document.querySelector("#form-album");
const tituloFormAlbum = document.querySelector("#titulo-form-album");

const dialogoGenero = document.querySelector("#dialogo-genero");
const formGenero = document.querySelector("#form-genero");
const generoAlbumNombre = document.querySelector("#genero-album-nombre");

const dialogoDetalle = document.querySelector("#dialogo-detalle");
const btnAgregarCancion = document.querySelector("#btn-agregar-cancion");

const dialogoCancion = document.querySelector("#dialogo-cancion");
const formCancion = document.querySelector("#form-cancion");
const tituloFormCancion = document.querySelector("#titulo-form-cancion");
const cancionAlbumNombre = document.querySelector("#cancion-album-nombre");

let esAdmin = false;
let albumes = [];
let idEditando = null;
let idCambiandoGenero = null;
let albumDetalle = null;
let idCancionEditando = null;

const mostrarMensaje = (texto, tipo = "exito") => {
    mensaje.textContent = texto;
    mensaje.className = `mensaje ${tipo}`;
};

const limpiarErrores = (form) => {
    form.querySelectorAll("[data-error]").forEach((elemento) => {
        elemento.textContent = "";
    });
};

const mostrarErrores = (form, datos) => {
    const errores = datos.errores || { general: datos.error };
    for (const campo in errores) {
        const elemento = form.querySelector(`[data-error="${campo}"]`) || form.querySelector('[data-error="general"]');
        elemento.textContent = errores[campo];
    }
};

const mostrarPortada = (imagen, album) => {
    if (album.portada) {
        imagen.src = `${API_URL}/${album.portada}`;
        imagen.alt = `Portada de ${album.titulo}`;
        imagen.hidden = false;
    } else {
        imagen.removeAttribute("src");
        imagen.hidden = true;
    }
};

const pintarAlbumes = () => {
    lista.innerHTML = "";

    if (albumes.length === 0) {
        lista.textContent = "No hay álbumes para mostrar.";
        return;
    }

    albumes.forEach((album) => {
        const tarjeta = plantilla.content.cloneNode(true);
        mostrarPortada(tarjeta.querySelector(".album-portada"), album);
        tarjeta.querySelector(".album-titulo").textContent = album.titulo;
        tarjeta.querySelector(".album-artista").textContent = album.artista;
        tarjeta.querySelector(".album-genero").textContent = album.genero;
        tarjeta.querySelector(".album-anio").textContent = album.anio;

        tarjeta.querySelector(".btn-detalle").addEventListener("click", () => verDetalle(album.id));

        if (esAdmin) {
            tarjeta.querySelector(".btn-editar").addEventListener("click", () => abrirFormularioAlbum(album));
            tarjeta.querySelector(".btn-genero").addEventListener("click", () => abrirFormularioGenero(album));
            tarjeta.querySelector(".btn-eliminar").addEventListener("click", () => borrarAlbum(album));
        } else {
            tarjeta.querySelectorAll(".solo-admin").forEach((boton) => boton.remove());
        }

        lista.append(tarjeta);
    });
};

const cargarAlbumes = async () => {
    const respuesta = await listarAlbumes(filtroArtista.value.trim());
    if (!respuesta.ok) {
        mostrarMensaje(respuesta.datos.error, "error");
        return;
    }
    albumes = respuesta.datos;
    pintarAlbumes();
};

const verDetalle = async (id) => {
    const respuesta = await obtenerAlbum(id);
    if (!respuesta.ok) {
        mostrarMensaje(respuesta.datos.error, "error");
        return;
    }
    const album = respuesta.datos;
    document.querySelector("#detalle-id").textContent = album.id;
    document.querySelector("#detalle-titulo").textContent = album.titulo;
    document.querySelector("#detalle-artista").textContent = album.artista;
    document.querySelector("#detalle-genero").textContent = album.genero;
    document.querySelector("#detalle-anio").textContent = album.anio;
    mostrarPortada(document.querySelector("#detalle-portada"), album);

    const listaCanciones = document.querySelector("#detalle-canciones");
    listaCanciones.innerHTML = "";

    if (album.canciones.length === 0) {
        listaCanciones.textContent = "Este álbum aún no tiene canciones registradas.";
    }

    album.canciones.forEach((cancion) => {
        const item = document.createElement("li");
        item.value = cancion.numero;

        const nombre = document.createElement("span");
        nombre.textContent = cancion.titulo;
        if (cancion.featuring) {
            const invitado = document.createElement("span");
            invitado.className = "featuring";
            invitado.textContent = ` (feat. ${cancion.featuring})`;
            nombre.append(invitado);
        }
        item.append(nombre);

        if (esAdmin) {
            const acciones = document.createElement("span");
            acciones.className = "acciones-cancion";

            const btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.className = "secundario btn-editar-cancion";
            btnEditar.textContent = "Editar";
            btnEditar.addEventListener("click", () => abrirFormularioCancion(cancion));

            const btnEliminar = document.createElement("button");
            btnEliminar.type = "button";
            btnEliminar.className = "peligro btn-eliminar-cancion";
            btnEliminar.textContent = "Eliminar";
            btnEliminar.addEventListener("click", () => borrarCancion(cancion));

            acciones.append(btnEditar, btnEliminar);
            item.append(acciones);
        }

        listaCanciones.append(item);
    });

    albumDetalle = album;
    btnAgregarCancion.hidden = !esAdmin;

    if (!dialogoDetalle.open) {
        dialogoDetalle.showModal();
    }
};

const abrirFormularioCancion = (cancion) => {
    limpiarErrores(formCancion);
    formCancion.reset();
    idCancionEditando = cancion ? cancion.id : null;
    tituloFormCancion.textContent = cancion ? "Editar canción" : "Agregar canción";
    cancionAlbumNombre.textContent = `${albumDetalle.titulo} — ${albumDetalle.artista}`;

    if (cancion) {
        formCancion.numero.value = cancion.numero;
        formCancion.titulo.value = cancion.titulo;
        formCancion.featuring.value = cancion.featuring || "";
    } else {
        const numeros = albumDetalle.canciones.map((c) => c.numero);
        formCancion.numero.value = numeros.length > 0 ? Math.max(...numeros) + 1 : 1;
    }

    dialogoCancion.showModal();
};

const borrarCancion = async (cancion) => {
    if (!confirm(`¿Seguro que quieres eliminar la canción "${cancion.titulo}"?`)) {
        return;
    }
    const respuesta = await eliminarCancion(albumDetalle.id, cancion.id);
    if (!respuesta.ok) {
        mostrarMensaje(respuesta.datos.error, "error");
        return;
    }
    mostrarMensaje(`Se eliminó la canción "${cancion.titulo}".`);
    await verDetalle(albumDetalle.id);
};

const abrirFormularioAlbum = (album) => {
    limpiarErrores(formAlbum);
    formAlbum.reset();
    idEditando = album ? album.id : null;
    tituloFormAlbum.textContent = album ? "Editar álbum" : "Agregar álbum";

    if (album) {
        formAlbum.titulo.value = album.titulo;
        formAlbum.artista.value = album.artista;
        formAlbum.genero.value = album.genero;
        formAlbum.anio.value = album.anio;
    }

    dialogoAlbum.showModal();
};

const abrirFormularioGenero = (album) => {
    limpiarErrores(formGenero);
    idCambiandoGenero = album.id;
    generoAlbumNombre.textContent = `${album.titulo} — ${album.artista}`;
    formGenero.genero.value = album.genero;
    dialogoGenero.showModal();
};

const borrarAlbum = async (album) => {
    if (!confirm(`¿Seguro que quieres eliminar "${album.titulo}" de ${album.artista}?`)) {
        return;
    }
    const respuesta = await eliminarAlbum(album.id);
    if (!respuesta.ok) {
        mostrarMensaje(respuesta.datos.error, "error");
        return;
    }
    mostrarMensaje(`Se eliminó "${album.titulo}".`);
    await cargarAlbumes();
};

formAlbum.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(formAlbum);

    const album = {
        titulo: formAlbum.titulo.value,
        artista: formAlbum.artista.value,
        genero: formAlbum.genero.value,
        anio: formAlbum.anio.value === "" ? null : Number(formAlbum.anio.value),
    };

    const respuesta = idEditando
        ? await editarAlbum(idEditando, album)
        : await crearAlbum(album);

    if (!respuesta.ok) {
        mostrarErrores(formAlbum, respuesta.datos);
        return;
    }

    const textoExito = idEditando ? `Se actualizó "${respuesta.datos.titulo}".` : `Se agregó "${respuesta.datos.titulo}".`;
    idEditando = respuesta.datos.id;

    const archivo = formAlbum.portada.files[0];
    if (archivo) {
        const subida = await subirPortada(idEditando, archivo);
        if (!subida.ok) {
            tituloFormAlbum.textContent = "Editar álbum";
            mostrarErrores(formAlbum, subida.datos);
            await cargarAlbumes();
            return;
        }
    }

    dialogoAlbum.close();
    mostrarMensaje(textoExito);
    await cargarAlbumes();
});

formCancion.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(formCancion);

    const cancion = {
        numero: formCancion.numero.value === "" ? null : Number(formCancion.numero.value),
        titulo: formCancion.titulo.value,
        featuring: formCancion.featuring.value,
    };

    const respuesta = idCancionEditando
        ? await editarCancion(albumDetalle.id, idCancionEditando, cancion)
        : await agregarCancion(albumDetalle.id, cancion);

    if (!respuesta.ok) {
        mostrarErrores(formCancion, respuesta.datos);
        return;
    }

    dialogoCancion.close();
    mostrarMensaje(idCancionEditando ? `Se actualizó la canción "${respuesta.datos.titulo}".` : `Se agregó la canción "${respuesta.datos.titulo}".`);
    await verDetalle(albumDetalle.id);
});

btnAgregarCancion.addEventListener("click", () => abrirFormularioCancion(null));

formGenero.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(formGenero);

    const respuesta = await cambiarGenero(idCambiandoGenero, formGenero.genero.value);

    if (!respuesta.ok) {
        mostrarErrores(formGenero, respuesta.datos);
        return;
    }

    dialogoGenero.close();
    mostrarMensaje(`Ahora "${respuesta.datos.titulo}" es de género ${respuesta.datos.genero}.`);
    await cargarAlbumes();
});

formFiltro.addEventListener("submit", (evento) => {
    evento.preventDefault();
    cargarAlbumes();
});

btnVerTodos.addEventListener("click", () => {
    filtroArtista.value = "";
    cargarAlbumes();
});

btnAgregar.addEventListener("click", () => abrirFormularioAlbum(null));
btnSalir.addEventListener("click", cerrarSesion);

document.querySelectorAll("[data-cerrar]").forEach((boton) => {
    boton.addEventListener("click", () => boton.closest("dialog").close());
});

const iniciar = async () => {
    if (!obtenerToken()) {
        cerrarSesion();
        return;
    }

    const sesion = await verificarSesion();
    if (!sesion.ok) {
        mostrarMensaje(sesion.datos.error, "error");
        return;
    }

    esAdmin = sesion.datos.rol === "admin";
    rolUsuario.textContent = esAdmin ? "Sesión de administrador" : "Sesión de usuario";
    btnAgregar.hidden = !esAdmin;
    await cargarAlbumes();
};

iniciar();
