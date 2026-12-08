/* ELEVA Argentina · inscripción
   Sin dependencias. Cuenta regresiva, efectos, validación y envío a Google Sheets. */
(() => {
  "use strict";

  const CFG = Object.assign(
    { endpoint: "", eventDate: "2026-12-13T13:00:00-03:00" },
    window.ELEVA_CONFIG || {}
  );
  const $ = (sel, root = document) => root.querySelector(sel);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const loadedAt = Date.now();
  const isLocal = ["localhost", "127.0.0.1", "[::1]", ""].includes(location.hostname);

  /* ------------------------------------------------------------------ *
   * Cuenta regresiva
   * ------------------------------------------------------------------ */
  function initCountdown() {
    const box = $("#countdown");
    const els = { d: $("#cd-d"), h: $("#cd-h"), m: $("#cd-m"), s: $("#cd-s") };
    const target = new Date(CFG.eventDate).getTime();
    if (!box || Number.isNaN(target)) return;
    let first = true;

    const put = (el, value) => {
      const text = String(value).padStart(2, "0");
      if (el.textContent === text) return;
      el.textContent = text;
      if (!first && !reduceMotion) {
        el.classList.remove("tick");
        void el.offsetWidth;
        el.classList.add("tick");
      }
    };

    const update = () => {
      const left = target - Date.now();
      if (left <= 0) { box.classList.add("is-over"); return false; }
      const s = Math.floor(left / 1000);
      put(els.d, Math.floor(s / 86400));
      put(els.h, Math.floor((s % 86400) / 3600));
      put(els.m, Math.floor((s % 3600) / 60));
      put(els.s, s % 60);
      first = false;
      return true;
    };

    if (update()) {
      const timer = setInterval(() => { if (!update()) clearInterval(timer); }, 1000);
    }
  }

  /* ------------------------------------------------------------------ *
   * Luz que sigue al cursor + parallax del fondo
   * ------------------------------------------------------------------ */
  function initPointerFx() {
    if (reduceMotion || !window.matchMedia("(hover: hover)").matches) return;
    const card = $("#card");
    const root = document.documentElement;
    let raf = 0, px = 0, py = 0, cx = 0, cy = 0;

    const frame = () => {
      raf = 0;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${cx - r.left}px`);
      card.style.setProperty("--my", `${cy - r.top}px`);
      root.style.setProperty("--px", px.toFixed(3));
      root.style.setProperty("--py", py.toFixed(3));
    };

    window.addEventListener("pointermove", (e) => {
      cx = e.clientX; cy = e.clientY;
      px = (e.clientX / window.innerWidth - 0.5) * 2;
      py = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(frame);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ *
   * Botón: efecto magnético y onda al tocar
   * ------------------------------------------------------------------ */
  function initButtonFx() {
    const btn = $("#submit");
    if (!btn) return;

    btn.addEventListener("pointerdown", (e) => {
      if (reduceMotion) return;
      const r = btn.getBoundingClientRect();
      const size = Math.max(r.width, r.height);
      const dot = document.createElement("span");
      dot.className = "ripple";
      dot.style.width = dot.style.height = `${size}px`;
      dot.style.left = `${e.clientX - r.left - size / 2}px`;
      dot.style.top = `${e.clientY - r.top - size / 2}px`;
      btn.appendChild(dot);
      dot.addEventListener("animationend", () => dot.remove());
    });

    if (reduceMotion || !window.matchMedia("(hover: hover)").matches) return;
    btn.addEventListener("pointermove", (e) => {
      const r = btn.getBoundingClientRect();
      const dx = (e.clientX - (r.left + r.width / 2)) / r.width;
      const dy = (e.clientY - (r.top + r.height / 2)) / r.height;
      btn.style.transform = `translate(${(dx * 10).toFixed(1)}px, ${(dy * 8 - 2).toFixed(1)}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  }

  /* ------------------------------------------------------------------ *
   * Chispas al inscribirse
   * ------------------------------------------------------------------ */
  function burst(x, y) {
    if (reduceMotion) return;
    const canvas = $("#sparks");
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);

    const colors = ["#F5A030", "#F08A1C", "#FDEBD8", "#E07614", "#FFFFFF"];
    const parts = Array.from({ length: 110 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 9;
      return {
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3,
        size: 2 + Math.random() * 4.5,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.4,
        life: 70 + Math.random() * 60,
        age: 0,
        rect: Math.random() > 0.5,
        color: colors[(Math.random() * colors.length) | 0],
      };
    });

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      let alive = 0;
      for (const p of parts) {
        if (p.age >= p.life) continue;
        alive++;
        p.age++;
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 0.2;
        p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
        ctx.fillStyle = p.color;
        if (p.rect) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillRect(-p.size, -p.size / 2, p.size * 2, p.size);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size / 1.6, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------ *
   * Formulario
   * ------------------------------------------------------------------ */
  const form = $("#form");
  if (!form) return;

  const fields = {
    name: $("#name"),
    email: $("#email"),
    phone: $("#phone"),
    reason: $("#reason"),
  };
  const cc = $("#cc");
  const honeypot = $("#website");
  const formError = $("#form-error");
  const submitBtn = $("#submit");
  const REASON_MAX = 500;
  const REASON_MIN = 15;
  const touched = new Set();
  let busy = false;

  const TYPOS = {
    "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gmail.con": "gmail.com", "gnail.com": "gmail.com",
    "gmail.co": "gmail.com", "gmil.com": "gmail.com", "hotmial.com": "hotmail.com", "hotmail.con": "hotmail.com",
    "hotmai.com": "hotmail.com", "outlok.com": "outlook.com", "outlook.con": "outlook.com",
    "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.con": "yahoo.com", "iclod.com": "icloud.com",
  };

  const clean = (s) => s.replace(/\s+/g, " ").trim();
  const digitsOf = (s) => s.replace(/\D/g, "");

  const rules = {
    name(value) {
      const v = clean(value);
      const words = v.split(" ").filter((w) => w.length >= 2);
      if (v.length < 3 || words.length < 2) return { error: "Falta tu nombre y apellido." };
      if (!/^[\p{L}\p{M}][\p{L}\p{M}\s'.\-]*$/u.test(v)) return { error: "El nombre solo puede tener letras." };
      return {};
    },
    email(value) {
      const v = value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) || v.length > 120) {
        return { error: "Falta un correo válido, por ejemplo nombre@email.com." };
      }
      const [local, domain] = v.split("@");
      if (TYPOS[domain]) return { hint: { text: "¿Quisiste decir ", fix: `${local}@${TYPOS[domain]}` } };
      return {};
    },
    phone(value) {
      const n = digitsOf(value).length;
      if (n < 8 || n > 13) return { error: "Falta un celular válido: solo números, con código de área." };
      return {};
    },
    reason(value) {
      const v = value.trim();
      if (v.length < REASON_MIN) return { error: `Se necesitan al menos ${REASON_MIN} caracteres.` };
      return {};
    },
  };

  function setFieldState(key, result) {
    const input = fields[key];
    const wrap = input.closest(".field");
    const err = $(`#${key}-err`);
    err.replaceChildren();
    err.classList.remove("is-hint");
    wrap.classList.remove("is-valid", "is-invalid");
    input.removeAttribute("aria-invalid");

    if (result.error) {
      wrap.classList.add("is-invalid");
      input.setAttribute("aria-invalid", "true");
      err.textContent = result.error;
    } else {
      if (key !== "reason") wrap.classList.add("is-valid");
      if (result.hint) {
        err.classList.add("is-hint");
        err.append(result.hint.text);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "hint-btn";
        b.textContent = result.hint.fix;
        b.addEventListener("click", () => {
          input.value = result.hint.fix;
          validate("email", true);
          input.focus();
        });
        err.append(b, "?");
      }
    }
    return !result.error;
  }

  function validate(key, show) {
    const result = rules[key](fields[key].value);
    if (show) return setFieldState(key, result);
    return !result.error;
  }

  function validateAll() {
    let firstBad = null;
    for (const key of Object.keys(fields)) {
      touched.add(key);
      if (!validate(key, true) && !firstBad) firstBad = fields[key];
    }
    return firstBad;
  }

  /* Contador de la respuesta larga */
  const countN = $("#count-n");
  const countBox = $("#reason-count");
  const meter = fields.reason.closest(".control").querySelector(".meter");
  function updateCount() {
    const n = fields.reason.value.length;
    countN.textContent = n;
    countBox.classList.toggle("is-near", n >= REASON_MAX - 50);
    meter.style.setProperty("--p", Math.min(1, n / REASON_MAX).toFixed(3));
  }

  /* Eventos de cada campo */
  for (const [key, input] of Object.entries(fields)) {
    input.addEventListener("input", () => {
      if (key === "phone") input.value = input.value.replace(/[^\d\s\-()+]/g, "");
      if (key === "reason") updateCount();
      if (touched.has(key)) validate(key, true);
    });
    input.addEventListener("blur", () => {
      if (input.value.trim() === "" && !touched.has(key)) return;
      touched.add(key);
      validate(key, true);
    });
  }
  updateCount();

  /* Origen de la visita (UTMs y código de referido) */
  const params = new URLSearchParams(location.search);
  const origin = {
    utm_source: (params.get("utm_source") || "").slice(0, 60),
    utm_medium: (params.get("utm_medium") || "").slice(0, 60),
    utm_campaign: (params.get("utm_campaign") || "").slice(0, 80),
    ref: (params.get("ref") || "").slice(0, 60),
  };

  function collect() {
    const phoneDigits = digitsOf(fields.phone.value);
    return {
      name: clean(fields.name.value),
      email: fields.email.value.trim().toLowerCase(),
      phone: `${cc.value} ${phoneDigits}`,
      reason: fields.reason.value.trim(),
      ...origin,
      website: honeypot.value,
      t: Date.now() - loadedAt,
    };
  }

  /* Envío */
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const endpointReady = () => /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/.test(CFG.endpoint || "");

  async function send(data) {
    if (!endpointReady()) {
      if (isLocal) {
        console.info("[ELEVA] Modo demostración. Pega la URL de Apps Script en config.js para guardar las inscripciones.", data);
        await sleep(900);
        return { ok: true, demo: true };
      }
      throw new Error("not-configured");
    }

    const body = JSON.stringify(data);
    const headers = { "Content-Type": "text/plain;charset=utf-8" };
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 25000);
    try {
      const res = await fetch(CFG.endpoint, { method: "POST", headers, body, signal: ctrl.signal, redirect: "follow" });
      const json = await res.json();
      if (!json.ok) throw new Error(json.error || "rejected");
      return json;
    } catch (err) {
      if (err instanceof TypeError) {
        // Algunos navegadores bloquean leer la respuesta de Google. Se reenvía sin leerla;
        // el servidor ignora los duplicados por correo, así que no se repite la fila.
        await fetch(CFG.endpoint, { method: "POST", mode: "no-cors", headers, body });
        return { ok: true, assumed: true };
      }
      throw err;
    } finally {
      clearTimeout(timeout);
    }
  }

  function setBusy(on) {
    busy = on;
    submitBtn.classList.toggle("is-loading", on);
    submitBtn.setAttribute("aria-busy", String(on));
    $(".btn-label", submitBtn).textContent = on ? "Enviando…" : "Quiero participar";
  }

  function showFormError(message) {
    formError.textContent = message;
    formError.hidden = false;
  }

  function showSuccess(data, { duplicate = false, demo = false } = {}) {
    const rect = submitBtn.getBoundingClientRect();
    const bx = rect.left + rect.width / 2;
    const by = rect.top + rect.height / 2;

    if (duplicate) {
      $("#ok-title").textContent = "Ya estás inscrito";
      $("#ok-text").textContent = "Ya teníamos una inscripción con este correo. No hace falta repetirla: si resultas elegido, te contactaremos.";
    }
    $("#ok-name").textContent = data.name;
    $("#ok-demo").hidden = !demo;

    $("#panel-form").hidden = true;
    const ok = $("#panel-ok");
    ok.hidden = false;
    ok.focus({ preventScroll: true });
    $("#card").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    burst(bx, by);
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (busy) return;
    formError.hidden = true;

    const firstBad = validateAll();
    if (firstBad) { firstBad.focus(); return; }

    const data = collect();

    // Bots: campo trampa lleno o formulario enviado demasiado rápido. No se guarda nada.
    if (honeypot.value || data.t < 3000) {
      showSuccess(data);
      return;
    }

    setBusy(true);
    try {
      const res = await send(data);
      showSuccess(data, { duplicate: Boolean(res.duplicate), demo: Boolean(res.demo) });
    } catch (err) {
      console.error("[ELEVA]", err);
      showFormError(
        err && err.message === "not-configured"
          ? "El formulario aún no está conectado. Avisa al equipo de ELEVA."
          : "No pudimos enviar la inscripción. Revisa tu conexión e intenta de nuevo."
      );
      setBusy(false);
    }
  });

  initCountdown();
  initPointerFx();
  initButtonFx();
})();
