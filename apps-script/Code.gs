/**
 * ELEVA Argentina · Registro de inscripciones en Google Sheets
 *
 * Cómo se usa (resumen; el detalle está en el README):
 *  1. Crea una hoja de cálculo nueva en Google Sheets.
 *  2. Extensiones > Apps Script. Pega este archivo completo.
 *  3. Ejecuta la función "setup" una vez (te pedirá permisos).
 *  4. Implementar > Nueva implementación > Aplicación web:
 *       Ejecutar como: Yo   |   Quién tiene acceso: Cualquier persona
 *  5. Copia la URL que termina en /exec dentro de config.js.
 */

const SHEET_NAME = 'Inscripciones';
const TIMEZONE = 'America/Argentina/Buenos_Aires';
const HEADERS = [
  'Fecha', 'Nombre', 'Correo', 'Celular', '¿Por qué deberían ser la persona que se gane la entrada?',
  'Estado', 'Origen', 'Medio', 'Campaña', 'Ref'
];
const STATES = ['Pendiente', 'Ganador', 'Reserva', 'Descartado'];

const LIMITS = { name: 80, email: 120, phone: 24, reason: 500, utm: 80 };

// Protección contra envíos automáticos o masivos.
const MIN_FILL_MS = 3000;      // un formulario llenado en menos de 3 s no es de una persona
const MAX_PER_MINUTE = 30;     // inscripciones aceptadas por minuto, en total
const MAX_ROWS = 5000;         // tope de filas, para que nadie pueda llenar la hoja

/** Ejecuta esta función UNA vez desde el editor para preparar la hoja. */
function setup() {
  SpreadsheetApp.getActiveSpreadsheet().setSpreadsheetTimeZone(TIMEZONE);
  const sheet = getSheet_();
  // No borra nada si ya hay inscripciones guardadas.
  if (sheet.getLastRow() > 1) {
    safeAlert_('La hoja ya tiene inscripciones. No se borró nada.');
    return;
  }
  sheet.clear();
  sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
    .setFontWeight('bold').setBackground('#F08A1C').setFontColor('#0C0C0E')
    .setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 34);

  const widths = [150, 190, 230, 140, 480, 110, 110, 110, 140, 110];
  widths.forEach((w, i) => sheet.setColumnWidth(i + 1, w));

  // Celular y respuesta como texto, para que Sheets no altere los números.
  sheet.getRange(2, 4, sheet.getMaxRows() - 1, 1).setNumberFormat('@');
  sheet.getRange(2, 5, sheet.getMaxRows() - 1, 1).setWrap(true);
  sheet.getRange(2, 1, sheet.getMaxRows() - 1, 1).setNumberFormat('dd/mm/yyyy hh:mm');

  // Menú desplegable en la columna Estado.
  const rule = SpreadsheetApp.newDataValidation().requireValueInList(STATES, true).setAllowInvalid(false).build();
  sheet.getRange(2, 6, sheet.getMaxRows() - 1, 1).setDataValidation(rule);

  // Colores según el estado.
  const range = sheet.getRange(2, 1, sheet.getMaxRows() - 1, HEADERS.length);
  sheet.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$F2="Ganador"').setBackground('#D9F2E1').setRanges([range]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$F2="Reserva"').setBackground('#FDEBD8').setRanges([range]).build(),
    SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied('=$F2="Descartado"').setBackground('#EDEDED').setFontColor('#8a8a8a').setRanges([range]).build(),
  ]);

  // Filtro para ordenar y buscar.
  if (sheet.getFilter()) sheet.getFilter().remove();
  sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 2), HEADERS.length).createFilter();

  safeAlert_('Hoja lista. Ahora implementa el script como aplicación web.');
}

/** Recibe las inscripciones del formulario. */
function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);

    let data;
    try {
      data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    } catch (err) {
      return json_({ ok: false, error: 'bad-json' });
    }

    // Bots: campo trampa lleno o formulario enviado demasiado rápido.
    // Se responde "ok" para no darles pistas, pero no se guarda nada.
    if (clean_(data.website, 200) || !(Number(data.t) >= MIN_FILL_MS)) return json_({ ok: true });

    // Límite de envíos por minuto.
    const cache = CacheService.getScriptCache();
    const bucket = 'rl-' + Math.floor(Date.now() / 60000);
    const count = Number(cache.get(bucket) || 0);
    if (count >= MAX_PER_MINUTE) return json_({ ok: false, error: 'busy' });
    cache.put(bucket, String(count + 1), 120);

    const name = clean_(data.name, LIMITS.name);
    const email = clean_(data.email, LIMITS.email).toLowerCase();
    const phone = clean_(data.phone, LIMITS.phone);
    const reason = clean_(data.reason, LIMITS.reason);

    if (name.length < 3 || name.split(' ').filter(function (w) { return w.length >= 2; }).length < 2) return json_({ ok: false, error: 'invalid-name' });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json_({ ok: false, error: 'invalid-email' });
    if (digits_(phone).length < 10) return json_({ ok: false, error: 'invalid-phone' });
    if (reason.length < 15) return json_({ ok: false, error: 'invalid-reason' });

    const sheet = getSheet_();
    if (sheet.getLastRow() > MAX_ROWS) return json_({ ok: false, error: 'full' });

    // Evita inscripciones repetidas con el mismo correo.
    const last = sheet.getLastRow();
    if (last > 1) {
      const emails = sheet.getRange(2, 3, last - 1, 1).getValues();
      for (let i = 0; i < emails.length; i++) {
        if (String(emails[i][0]).toLowerCase() === email) return json_({ ok: true, duplicate: true });
      }
    }

    const row = [
      new Date(),
      safe_(name),
      safe_(email),
      safe_(phone),
      safe_(reason),
      'Pendiente',
      safe_(clean_(data.utm_source, LIMITS.utm)),
      safe_(clean_(data.utm_medium, LIMITS.utm)),
      safe_(clean_(data.utm_campaign, LIMITS.utm)),
      safe_(clean_(data.ref, LIMITS.utm)),
    ];
    sheet.appendRow(row);

    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: 'server' });
  } finally {
    try { lock.releaseLock(); } catch (e2) {}
  }
}

/** Respuesta de comprobación al abrir la URL en el navegador. */
function doGet() {
  return json_({ ok: true, service: 'eleva-argentina' });
}

/* ------------------------------ utilidades ------------------------------ */

function getSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    sheet.setName(SHEET_NAME);
  }
  return sheet;
}

function clean_(value, max) {
  return String(value == null ? '' : value).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

function digits_(s) { return String(s).replace(/\D/g, ''); }

/** Evita que un texto que empieza con = + - @ se ejecute como fórmula en la hoja. */
function safe_(value) {
  const s = String(value);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function safeAlert_(msg) {
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { console.log(msg); }
}
