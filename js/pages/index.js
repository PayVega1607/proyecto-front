import { registrar, iniciarSesion } from "../services/auth.service.js";
import { guardarToken, obtenerToken } from "../sesion.js";

if (obtenerToken()) {
    window.location.href = "app.html";
}

const formLogin = document.querySelector("#form-login");
const formRegistro = document.querySelector("#form-registro");
const registroExito = document.querySelector("#registro-exito");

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

formLogin.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(formLogin);

    const respuesta = await iniciarSesion(formLogin.email.value, formLogin.password.value);

    if (respuesta.ok) {
        guardarToken(respuesta.datos.token);
        window.location.href = "app.html";
    } else {
        mostrarErrores(formLogin, respuesta.datos);
    }
});

formRegistro.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    limpiarErrores(formRegistro);
    registroExito.textContent = "";

    const respuesta = await registrar(formRegistro.email.value, formRegistro.password.value);

    if (respuesta.ok) {
        registroExito.textContent = "Cuenta creada. Ahora inicia sesión.";
        formLogin.email.value = formRegistro.email.value;
        formRegistro.reset();
    } else {
        mostrarErrores(formRegistro, respuesta.datos);
    }
});
