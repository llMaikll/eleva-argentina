# ELEVA Argentina · Inscripción para ganar la entrada

Página de inscripción (HTML, CSS y JavaScript, sin dependencias) que guarda cada registro en una hoja de Google Sheets. Todo gratis: GitHub, Netlify y Google.

- Diseño y documentación: [Figma](https://www.figma.com/design/kXlLQ9CbA1ZhWtnOh6Wg1T/Formulario-eleva-ARGENTINA)
- **Guía completa hasta pruebas de usabilidad y salida en línea:** [`docs/GUIA-PASO-A-PASO.md`](docs/GUIA-PASO-A-PASO.md)

**No necesitas una base de datos aparte.** La hoja de Google Sheets es la base de datos del evento y se descarga como Excel cuando quieras (Archivo > Descargar > Microsoft Excel .xlsx).

```
eleva-argentina/
├── index.html        Página
├── styles.css        Estilos y animaciones
├── script.js         Cuenta regresiva, validación y envío
├── config.js         ← aquí pegas la URL de Google (paso 1)
├── netlify.toml      Seguridad (CSP) y caché para Netlify
├── apps-script/
│   └── Code.gs       Código que recibe las inscripciones en Google Sheets
├── docs/
│   └── GUIA-PASO-A-PASO.md   De VS Code a las pruebas de usabilidad y la salida en línea
└── assets/           Logo, favicons, imagen para redes y fuentes (sin Google Fonts)
```

---

## Paso 1 · Conectar con Google Sheets (5 minutos)

1. Entra a [sheets.new](https://sheets.new) con la cuenta de Google que será dueña de la base de datos. Ponle nombre, por ejemplo **ELEVA Argentina · Inscritos**.
2. Menú **Extensiones > Apps Script**.
3. Borra lo que haya y pega todo el contenido de `apps-script/Code.gs`. Guarda (icono del disquete).
4. En la barra superior elige la función **setup** y pulsa **Ejecutar**. Google pedirá permisos (Revisar permisos > tu cuenta > Avanzado > Ir al proyecto > Permitir). Es normal: es tu propio script.
   La hoja queda con encabezados, colores, filtro y la columna **Estado** con menú (Pendiente, Ganador, Reserva, Descartado).
5. **Implementar > Nueva implementación > ⚙ Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier persona**
6. Copia la **URL de la aplicación web** (termina en `/exec`).
7. Abre `config.js` y reemplaza `PEGA_AQUI_LA_URL_DE_APPS_SCRIPT` por esa URL.

Prueba rápida: abre la URL `/exec` en el navegador; debe responder `{"ok":true,...}`.

> Si cambias algo en `Code.gs` más adelante: **Implementar > Administrar implementaciones > ✏ > Versión: Nueva versión > Implementar**. La URL no cambia.

## Paso 2 · Ver la página en tu computador (VS Code)

1. Abre la carpeta en VS Code (**Archivo > Abrir carpeta**).
2. Instala la extensión **Live Server** y pulsa **Go Live**, o desde la terminal: `npx serve .`
3. Mientras `config.js` no tenga la URL, la página funciona en **modo demostración** (muestra el éxito pero no guarda nada, y lo avisa en pantalla). Con la URL puesta, las pruebas ya llegan a tu hoja.

## Paso 3 · Subir a GitHub

```bash
git init
git add .
git commit -m "ELEVA Argentina: página de inscripción"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/eleva-argentina.git
git push -u origin main
```

(Crea antes el repositorio vacío en [github.com/new](https://github.com/new).)

## Paso 4 · Publicar en Netlify

1. En [app.netlify.com](https://app.netlify.com) entra con GitHub: **Add new site > Import an existing project > GitHub** y elige el repositorio.
2. Configuración: **Build command:** vacío · **Publish directory:** `.` (ya viene en `netlify.toml`).
3. **Deploy.** En un minuto tienes una URL `https://algo.netlify.app`. Puedes cambiar el nombre en **Site configuration > Change site name**, o conectar un dominio propio.
4. Cada `git push` vuelve a publicar solo.

## Paso 5 · Ver y descargar los inscritos

- Abre la hoja de Google: las inscripciones llegan en tiempo real.
- Marca **Ganador / Reserva** en la columna Estado.
- Descarga el Excel: **Archivo > Descargar > Microsoft Excel (.xlsx)**.

---

## Qué trae

- Cuenta regresiva al 13/12/2026 13:00 (hora de Argentina). Cambia la fecha en `config.js`.
- Validación en vivo: nombre y apellido, correo (avisa si escribieron `gmial.com`), celular con código de país y respuesta de 15 a 500 caracteres con contador.
- Antispam sin captcha: campo trampa, tiempo mínimo de llenado y bloqueo de correos repetidos en el servidor.
- Protección contra fórmulas maliciosas en la hoja (un texto que empiece con `=`, `+`, `-` o `@` se guarda como texto).
- Guarda el origen de la visita: `?utm_source=instagram&utm_medium=bio&utm_campaign=eleva&ref=codigo`.
- Respeta `prefers-reduced-motion` (sin animaciones si la persona lo pide).
- Cabeceras de seguridad estrictas en `netlify.toml` (CSP). Si algún día agregas scripts o estilos externos, tendrás que permitirlos ahí.

## Pendientes tuyos

- Nombre del salón en Dorrego 2141 (si quieres mostrarlo).
- Texto legal / política de datos: ahora hay una línea corta al pie del formulario; reemplázala por la oficial si la tienen.
- Tono del texto: está escrito en forma neutra. Si prefieren vos ("Ganá tu entrada") o tú, se cambia en `index.html` y `script.js`.
- Cuando tengas la URL final, cambia las etiquetas `og:` en `index.html` por la dirección completa de `assets/og-image.png` para que se vea bien al compartir en WhatsApp e Instagram.

## Límites gratis

- **Netlify (plan gratis):** 100 GB de tráfico al mes: de sobra para un sorteo.
- **Google Apps Script:** unas 20.000 ejecuciones al día en cuentas gratuitas, y las hojas aguantan hasta 10 millones de celdas.
- **Alternativas** si algún día creces: Netlify Forms (100 envíos/mes gratis) o Supabase (base de datos Postgres gratis).
