# Guía paso a paso · de VS Code a la salida en línea

Esta guía va en orden. Cada fase termina con una casilla de "listo" para saber cuándo pasar a la siguiente.

Diseño y documentación en Figma: https://www.figma.com/design/kXlLQ9CbA1ZhWtnOh6Wg1T/Formulario-eleva-ARGENTINA

---

## Fase 0 · Instalar lo necesario (una sola vez, 15 min)

- [ ] [VS Code](https://code.visualstudio.com/)
- [ ] [Git](https://git-scm.com/downloads) (en la terminal: `git --version`)
- [ ] [Node.js LTS](https://nodejs.org/) (solo para `npx serve`; es opcional si usas Live Server)
- [ ] Cuenta de [GitHub](https://github.com/signup), de [Netlify](https://app.netlify.com/signup) (entra con GitHub) y de Google
- [ ] En VS Code, extensiones: **Live Server** y, opcional, **GitLens**

## Fase 1 · Abrir el proyecto en VS Code (5 min)

1. Si lo recibes como `.zip`, descomprímelo. Si ya está en GitHub: `git clone https://github.com/TU_USUARIO/eleva-argentina.git`.
2. VS Code > **Archivo > Abrir carpeta** > elige `eleva-argentina`.
3. Clic derecho en `index.html` > **Open with Live Server**. Se abre `http://127.0.0.1:5500`.
4. Comprueba que se ve igual que en Figma (página "03 Pantallas") y que el formulario muestra "Modo demostración" al enviar.

- [ ] La página abre y el envío de prueba muestra el éxito con el aviso de demostración

## Fase 2 · Conectar la base de datos (Google Sheets) (10 min)

Sigue el paso 1 del `README.md`. Resumen: crear la hoja, pegar `apps-script/Code.gs`, ejecutar `setup`, implementar como aplicación web ("Ejecutar como: Yo", "Acceso: Cualquier persona") y pegar la URL `/exec` en `config.js`.

Prueba: con Live Server abierto, envía una inscripción real de prueba. Debe aparecer una fila nueva en la hoja. Envía otra con el mismo correo: **no** debe crear fila y la pantalla debe decir "Ya estás inscrito".

- [ ] La fila llega a la hoja con fecha de Argentina, estado "Pendiente" y celular como "+54 …"
- [ ] El mismo correo no se duplica

## Fase 3 · Subir a GitHub (10 min)

Si el repositorio ya existe, solo `git push`. Si no:

1. En [github.com/new](https://github.com/new): nombre `eleva-argentina`, privado (recomendado), **sin** README ni .gitignore.
2. En la terminal de VS Code (Ctrl + ñ):

```bash
git init
git add .
git commit -m "ELEVA Argentina: página de inscripción"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/eleva-argentina.git
git push -u origin main
```

Trabajo diario después de esto: editar en VS Code > `git add .` > `git commit -m "qué cambió"` > `git push`. Para trabajar con cambios grandes, crea una rama (`git switch -c cambio-texto`) y únela cuando esté probada.

- [ ] El código se ve en github.com y `config.js` ya tiene la URL real de Apps Script (es pública por diseño; no hay contraseñas)

## Fase 4 · Publicar una versión de prueba en Netlify (10 min)

1. [app.netlify.com](https://app.netlify.com) > **Add new site > Import an existing project > GitHub** > elige `eleva-argentina`.
2. Build command: vacío. Publish directory: `.` (ya viene en `netlify.toml`). **Deploy**.
3. Cambia el nombre en **Site configuration > Change site name** (por ejemplo `eleva-argentina`).
4. Abre la URL en el celular y en el computador. Envía una inscripción de prueba.
5. Con **Deploys** en Netlify puedes ver cada versión y volver a una anterior si algo falla.

- [ ] La página en línea funciona, con candado HTTPS, y la inscripción llega a la hoja

## Fase 5 · Revisión técnica antes de probar con personas (30 min)

- [ ] Chrome, Safari (iPhone) y Firefox; Android e iPhone reales
- [ ] Sin errores en la consola del navegador (F12 > Console)
- [ ] Lighthouse (F12 > Lighthouse): Rendimiento, Accesibilidad y Mejores prácticas en verde
- [ ] Probar con teclado: Tab recorre los campos en orden y se ve el foco
- [ ] Probar sin internet: aparece el aviso rojo y no se pierde lo escrito
- [ ] Probar correo con error (`maria@gmial.com`): sugiere `gmail.com`
- [ ] Probar la respuesta con menos de 15 y con 500 caracteres
- [ ] Compartir el enlace en WhatsApp e Instagram: se ve la imagen. Para eso, en `index.html` pon la dirección completa de `og-image.png` en `og:image` (por ejemplo `https://TU-SITIO.netlify.app/assets/og-image.png`) y añade `og:url`

## Fase 6 · Pruebas de usabilidad (1 a 2 días)

Objetivo: comprobar que una persona nueva se inscribe sola, rápido y sin dudas.

**Preparación (30 min)**
- Usa el sitio de Netlify con una hoja de prueba (no la real).
- Consigue 5 a 8 personas parecidas al público: de Argentina o que conozcan el contexto, interesadas en marca personal o IA, que no hayan visto la página. Mezcla: 3 Android, 2 iPhone, 2 computador.
- Prepara una hoja para anotar: persona, dispositivo, ¿completó?, tiempo, errores, comentarios.

**Sesión (15 min por persona, por videollamada con pantalla compartida)**
1. Explica: "Estamos probando la página, no a ti. Piensa en voz alta." No ayudes ni expliques el diseño.
2. Tareas, una por una:
   1. "Quieres ganar una entrada. Inscríbete."
   2. "Escribe el correo mal a propósito y arréglalo."
   3. "¿Cuándo y dónde es el evento?"
   4. "¿Qué crees que pasa después de enviar?"
3. Preguntas finales: ¿qué esperabas que pasara?, ¿en qué campo dudaste?, ¿qué cambiarías? Opcional: cuestionario SUS de 10 preguntas.

**Qué medir y cuándo está bien**

| Medida | Meta |
|---|---|
| Completan la tarea 1 sin ayuda | 90 % o más |
| Tiempo medio de inscripción | menos de 60 s |
| Errores por persona | 1 o menos |
| Entienden cuándo y dónde (tarea 3) | 100 % |
| Entienden qué pasa después (tarea 4) | 100 % |
| Puntaje SUS | 80 o más |

**Después**
1. Agrupa los hallazgos: se repite en 2 o más personas = se corrige; en 1 persona = se anota.
2. Corrige en una rama, publica y repite con 3 personas nuevas.
3. Opcional para medir en producción: Microsoft Clarity (mapas de calor y grabaciones). Para usarlo hay que permitir su dominio en la regla `Content-Security-Policy` de `netlify.toml` y avisar del uso de datos en el texto legal.

- [ ] Metas cumplidas o hallazgos corregidos y repetidos

## Fase 7 · Salida en línea (1 hora)

1. **Datos reales:** borra las filas de prueba de la hoja (deja los encabezados). Revisa que el menú de Estado y el filtro sigan.
2. **Texto legal:** pon el texto definitivo en la línea bajo el botón (`index.html`, clase `legal`) y enlaza la política si existe.
3. **Decisiones abiertas** (ver Figma, página 04): tono (tú o vos), nombre del salón, dominio.
4. **Dominio (opcional):** Netlify > **Domain management > Add a domain**. Si el dominio es nuevo, se registra aparte; el sitio gratuito `.netlify.app` también sirve.
5. **Publicar:** `git push` a `main`. Netlify publica solo. Verifica el candado HTTPS.
6. **Prueba final en producción:** una inscripción real desde tu celular y desde otro. Bórrala después.
7. **Copia de seguridad:** el día del sorteo, Archivo > Descargar > .xlsx de la hoja.
8. **Difusión:** enlace con origen para medir canales, por ejemplo `?utm_source=instagram&utm_medium=bio&utm_campaign=eleva` y `?ref=codigo-aliado`. Cada visita queda registrada en las columnas Origen, Medio, Campaña y Ref.

- [ ] En línea, probada con una inscripción real, hoja limpia, enlace compartido

## Fase 8 · Durante la campaña y después

- Cada día: revisa la hoja, filtra por Estado y marca **Ganador / Reserva** (se colorean solos).
- Si cambias `Code.gs`: **Implementar > Administrar implementaciones > ✏ > Nueva versión**. La URL no cambia.
- Si cambias la fecha del evento: `config.js` > `eventDate`.
- Al cerrar las inscripciones: pon en Netlify una página de cierre o cambia el texto del botón; descarga el Excel final y guárdalo.
- Pasado el evento, borra los datos personales que ya no necesites.

## Si algo falla

| Síntoma | Qué revisar |
|---|---|
| "El formulario aún no está conectado" | `config.js` no tiene la URL `/exec` de Apps Script |
| No llegan filas a la hoja | Implementación de Apps Script: "Ejecutar como: Yo" y "Acceso: Cualquier persona"; después de editar `Code.gs` hay que crear una **nueva versión** |
| Error de permisos al ejecutar `setup` | Revisar permisos con la cuenta dueña de la hoja (Avanzado > Ir al proyecto) |
| Estilos o fuentes no cargan en Netlify | Mayúsculas y rutas de `assets/` (Linux distingue mayúsculas); la regla CSP bloquea recursos externos |
| La imagen no aparece al compartir | Usa dirección completa en `og:image`; WhatsApp guarda la anterior un tiempo: prueba con el depurador de Facebook |
| Un cambio no se ve | Recarga forzada (Ctrl + Shift + R); `config.js` no se guarda en caché |
