const CLAVE_TOKEN = "token";

export const guardarToken = (token) => {
    localStorage.setItem(CLAVE_TOKEN, token);
};

export const obtenerToken = () => {
    return localStorage.getItem(CLAVE_TOKEN);
};

export const cerrarSesion = () => {
    localStorage.removeItem(CLAVE_TOKEN);
    window.location.href = "index.html";
};
