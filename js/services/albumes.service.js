import { peticion } from "./auth.service.js";

export const listarAlbumes = (artista = "") => {
    return peticion(`/albumes?artista=${encodeURIComponent(artista)}`);
};

export const obtenerAlbum = (id) => {
    return peticion(`/albumes/${id}`);
};

export const crearAlbum = (album) => {
    return peticion("/albumes", "POST", album);
};

export const editarAlbum = (id, album) => {
    return peticion(`/albumes/${id}`, "PUT", album);
};

export const cambiarGenero = (id, genero) => {
    return peticion(`/albumes/${id}`, "PATCH", { genero });
};

export const subirPortada = (id, archivo) => {
    const formulario = new FormData();
    formulario.append("portada", archivo);
    return peticion(`/albumes/${id}/portada`, "PUT", formulario);
};

export const agregarCancion = (albumId, cancion) => {
    return peticion(`/albumes/${albumId}/canciones`, "POST", cancion);
};

export const editarCancion = (albumId, cancionId, cancion) => {
    return peticion(`/albumes/${albumId}/canciones/${cancionId}`, "PUT", cancion);
};

export const eliminarCancion = (albumId, cancionId) => {
    return peticion(`/albumes/${albumId}/canciones/${cancionId}`, "DELETE");
};

export const eliminarAlbum = (id) => {
    return peticion(`/albumes/${id}`, "DELETE");
};
