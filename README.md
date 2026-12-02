# Catálogo de Música: página web

Frontend en HTML, CSS y JavaScript puro para el catálogo de álbumes. Consume la API del repositorio `proyecto-api`.

## Estructura

```
proyecto-front/
├── index.html
├── app.html
├── css/
│   └── estilos.css
└── js/
    ├── config.js
    ├── sesion.js
    ├── pages/
    │   ├── index.js
    │   └── app.js
    └── services/
        ├── auth.service.js
        └── albumes.service.js
```

- `index.html` / `js/pages/index.js`: formularios de inicio de sesión y registro.
- `app.html` / `js/pages/app.js`: catálogo, filtro por artista, detalle, formularios y cierre de sesión.
- `js/config.js`: URL de la API.
- `js/sesion.js`: guarda, lee y borra el token en `localStorage`.
- `js/services/`: todas las peticiones `fetch`.
  - `auth.service.js` tiene la función `peticion`. Esta función agrega `Authorization: Bearer <token>`, cierra la sesión ante un `401` y no lee JSON cuando la respuesta es `204`. Si recibe un `FormData`, por ejemplo una portada, lo envía tal cual, sin convertirlo a JSON.

## Qué puede hacer cada rol

| Acción | Endpoint | Usuario | Admin |
|---|---|---|---|
| Ver catálogo y buscar por artista | GET `/albumes` | ✔ | ✔ |
| Ver portadas en las tarjetas | GET `/uploads/...` | ✔ | ✔ |
| Ver detalle con portada y canciones (feat.) | GET `/albumes/:id` | ✔ | ✔ |
| Agregar álbum | POST `/albumes` | — | ✔ |
| Editar álbum | PUT `/albumes/:id` | — | ✔ |
| Subir o cambiar la portada (desde el formulario) | PUT `/albumes/:id/portada` | — | ✔ |
| Agregar canción (desde el detalle) | POST `/albumes/:id/canciones` | — | ✔ |
| Editar canción: nombre, número y featuring | PUT `/albumes/:id/canciones/:cancionId` | — | ✔ |
| Eliminar canción (pide confirmación) | DELETE `/albumes/:id/canciones/:cancionId` | — | ✔ |
| Cambiar género (solo envía `genero`) | PATCH `/albumes/:id` | — | ✔ |
| Eliminar (pide confirmación) | DELETE `/albumes/:id` | — | ✔ |

La página sabe el rol con `GET /auth/verify`. Los botones de administrador solo se muestran al admin, y el backend también bloquea esas operaciones con `403`.

**Cómo se sube la portada:** en «Agregar álbum» o «Editar álbum», el admin elige una imagen de su PC.
1. Al guardar, primero se envían los datos del álbum en JSON (POST o PUT).
2. Si hay imagen, se envía aparte con `FormData` a `PUT /albumes/:id/portada`.
3. Si la imagen no es válida, el error sale debajo del campo Portada. El álbum ya quedó guardado, así que el formulario pasa a «Editar álbum» para que elijas otra imagen sin duplicarlo.
4. Los álbumes sin portada muestran un ♪.

**Cómo se gestionan las canciones:** en «Ver detalle», el admin ve el botón «+ Agregar canción» y, en cada canción, los botones «Editar» y «Eliminar».
- El formulario pide número, nombre y featuring (opcional). Al agregar, el número viene sugerido con el siguiente disponible.
- Si hay errores, salen todos juntos debajo de cada campo, sin borrar lo escrito.
- Al guardar o eliminar, la lista del detalle se actualiza sin cerrarlo.
- El usuario normal ve las canciones, pero no ve esos botones.

## Cómo iniciarla

1. Enciende primero la API (`npm start` en `proyecto-api`).
2. Revisa que `js/config.js` apunte a la API:
   ```js
   export const API_URL = "http://localhost:3002";
   ```
3. Sirve la página en el puerto 5500. Los scripts son módulos y no funcionan abriendo el archivo con doble clic.

   **Opción A: Git Bash**, en la carpeta `proyecto-front`:
   ```bash
   npx http-server -p 5500 -c-1
   ```
   La primera vez pregunta si instala `http-server`: responde `y`. Luego abre http://127.0.0.1:5500.

   **Opción B: VS Code.** Instala la extensión **Live Server**, clic derecho en `index.html` → **Open with Live Server**. Usa el mismo puerto 5500.

Si cambias el puerto, agrégalo a `FRONTEND_URL` en el `.env` de la API. Si no, el navegador bloquea las peticiones por CORS.

## Prueba rápida

1. Crea una cuenta en «Crear cuenta». Si envías un correo inválido y una contraseña corta, salen los dos errores a la vez.
2. Inicia sesión con esa cuenta: ves el catálogo sin botones de edición.
3. Cierra sesión y entra con el admin que creaste con `npm run crear-admin`.
4. Agrega, mira el detalle, edita, cambia el género y elimina un álbum.

## Subir a GitHub

```bash
git init
git add .
git commit -m "Página del catálogo de música"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/proyecto-front.git
git push -u origin main
```
