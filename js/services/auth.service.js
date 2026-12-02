import { API_URL } from "../config.js";
import { obtenerToken, cerrarSesion } from "../sesion.js";

export const peticion = async (ruta, metodo = "GET", cuerpo, conToken = true) => {
    const opciones = { method: metodo, headers: {} };

    if (cuerpo instanceof FormData) {
        opciones.body = cuerpo;
    } else if (cuerpo !== undefined) {
        opciones.headers["Content-Type"] = "application/json";
        opciones.body = JSON.stringify(cuerpo);
    }

    if (conToken) {
        opciones.headers["Authorization"] = `Bearer ${obtenerToken()}`;
    }

    let respuesta;
    try {
        respuesta = await fetch(API_URL + ruta, opciones);
    } catch {
        return {
            ok: false,
            status: 0,
            datos: { error: "No se pudo conectar con la API. Revisa que el servidor esté encendido." },
        };
    }

    if (respuesta.status === 401 && conToken) {
        cerrarSesion();
        return { ok: false, status: 401, datos: { error: "Tu sesión venció. Inicia sesión de nuevo." } };
    }

    if (respuesta.status === 204) {
        return { ok: true, status: 204, datos: null };
    }

    const datos = await respuesta.json().catch(() => ({ error: "La API respondió algo inesperado." }));
    return { ok: respuesta.ok, status: respuesta.status, datos };
};

export const registrar = (email, password) => {
    return peticion("/auth/register", "POST", { email, password }, false);
};

export const iniciarSesion = (email, password) => {
    return peticion("/auth/login", "POST", { email, password }, false);
};

export const verificarSesion = () => {
    return peticion("/auth/verify");
};
