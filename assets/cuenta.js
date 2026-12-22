// Utilidades compartidas por las páginas de cuenta, zona docente y panel de administración.
(function () {
  "use strict";
  var C = window.CONFIG || {};
  var ROOT = document.body.getAttribute("data-root") || "./";
  var listo = !!(C.SUPABASE_URL && C.SUPABASE_ANON_KEY && window.supabase);
  var sb = listo ? window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" },
  }) : null;

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function abs(rel) { return new URL(ROOT + rel, location.href).href.split("#")[0]; }
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }

  var ERR = [
    [/invalid login credentials/i, "Correo o contraseña incorrectos."],
    [/email not confirmed/i, "Aún no confirmas tu correo. Abre el mensaje que te enviamos y pulsa el enlace de confirmación."],
    [/user already registered|already been registered/i, "Ese correo ya está registrado. Ingresa o usa «Olvidé mi contraseña»."],
    [/password should be at least|weak password|password is too weak/i, "La contraseña es muy débil: usa al menos 8 caracteres, con letras y números."],
    [/same.*password|different from the old/i, "La nueva contraseña debe ser distinta de la anterior."],
    [/rate limit|too many requests|for security purposes/i, "Hiciste demasiados intentos seguidos. Espera un minuto y vuelve a intentarlo."],
    [/invalid email|unable to validate email|email address .* is invalid/i, "El correo no es válido. Revísalo."],
    [/signups not allowed|signup is disabled/i, "Los registros están cerrados por ahora."],
    [/expired|invalid.*(token|link|otp)/i, "El enlace venció o ya se usó. Pide uno nuevo."],
    [/failed to fetch|network/i, "No hay conexión con el servidor. Revisa tu internet e inténtalo de nuevo."],
    [/solo el administrador|no puedes/i, null],
  ];
  function traducir(e) {
    var m = (e && (e.message || e.error_description || e.msg)) || String(e || "");
    for (var i = 0; i < ERR.length; i++) if (ERR[i][0].test(m)) return ERR[i][1] || m;
    return "Algo salió mal: " + m;
  }
  function aviso(el, texto, ok) {
    if (!el) return;
    el.className = "msg show " + (ok ? "ok" : "bad");
    el.innerHTML = texto;
    el.setAttribute("role", ok ? "status" : "alert");
  }
  function cargando(btn, on, txt) {
    if (!btn) return;
    if (on) { btn.dataset.t = btn.textContent; btn.textContent = txt || "Un momento…"; btn.disabled = true; }
    else { btn.textContent = btn.dataset.t || btn.textContent; btn.disabled = false; }
  }
  function fuerza(p) {
    var s = 0;
    if (p.length >= 8) s++; if (p.length >= 12) s++;
    if (/[a-záéíóúñ]/.test(p) && /[A-ZÁÉÍÓÚÑ]/.test(p)) s++;
    if (/\d/.test(p)) s++; if (/[^\wáéíóúñÁÉÍÓÚÑ]/.test(p)) s++;
    return Math.min(s, 4);
  }
  function medidor(input, barra) {
    var cols = ["var(--bad)", "var(--bad)", "var(--amb)", "var(--ok)", "var(--ok)"];
    input.addEventListener("input", function () {
      var f = fuerza(input.value); barra.style.width = (f * 25) + "%"; barra.style.background = cols[f];
    });
  }
  function claveValida(p) { return p.length >= 8 && /[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(p) && /\d/.test(p); }
  function verClave() {
    $$(".pwd").forEach(function (w) {
      var i = $("input", w), b = $("button", w);
      if (!b) return;
      b.onclick = function () { var v = i.type === "password"; i.type = v ? "text" : "password"; b.textContent = v ? "Ocultar" : "Ver"; b.setAttribute("aria-pressed", v); };
    });
  }

  // Encabezado y pie comunes para las páginas fuera del portal principal
  function marco(activo) {
    var h = document.querySelector("header.bar");
    if (h) h.innerHTML = '<div class="wrap bar-in"><a class="brand" href="' + ROOT + '#/" aria-label="Inicio">' +
      '<svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="currentColor"/><path d="M7 24 16 7l9 17z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><circle cx="16" cy="7" r="2.4" fill="#C4462D"/></svg>' +
      '<span>Matemáticas y Estadística</span></a><nav class="mnav" aria-label="Secciones">' +
      '<a href="' + ROOT + '#/estadistica">Estadística</a><a href="' + ROOT + '#/grados">Por grado</a><a href="' + ROOT + '#/simuladores">Simuladores</a><a href="' + ROOT + '#/simulacros">Simulacros</a></nav>' +
      '<a class="acc" href="' + ROOT + 'docente/"' + (activo === "docente" ? ' aria-current="page"' : "") + '>Zona docente</a>' +
      '<button class="icon" id="theme" type="button" aria-label="Cambiar tema claro u oscuro">Tema</button></div>';
    var f = document.querySelector("footer.foot");
    if (f) f.innerHTML = '<div class="wrap"><span>© 2026 ' + esc(C.AUTOR || "") + ' · Material del estudiante con licencia CC BY 4.0.</span><span><a href="' + ROOT + 'privacidad.html">Tratamiento de datos</a> · <a href="' + ROOT + '#/acerca">Acerca</a></span></div>';
    tema();
  }
  function tema() {
    var th = document.getElementById("theme"); if (!th) return;
    try { var cur = localStorage.getItem("mat:theme"); if (cur) document.documentElement.setAttribute("data-theme", cur); } catch (e) {}
    th.onclick = function () {
      var d = document.documentElement, dark = d.getAttribute("data-theme") ? d.getAttribute("data-theme") === "dark" : matchMedia("(prefers-color-scheme:dark)").matches;
      var n = dark ? "light" : "dark"; d.setAttribute("data-theme", n); try { localStorage.setItem("mat:theme", n); } catch (e) {}
    };
  }
  function sinConfigurar(el) {
    el.innerHTML = '<div class="authbox"><h1>Zona docente en preparación</h1><p class="lead">El registro de docentes todavía no está activo en este sitio.</p>' +
      '<div class="note warn">Administrador: completa <code>SUPABASE_URL</code> y <code>SUPABASE_ANON_KEY</code> en <code>assets/config.js</code> (ver README).</div>' +
      '<p><a class="btn m" style="--c:var(--eyp)" href="' + ROOT + '#/">Volver al inicio</a></p></div>';
  }

  async function sesion() { if (!sb) return null; var r = await sb.auth.getSession(); return r.data.session; }
  async function perfil() {
    if (!sb) return null;
    var s = await sesion(); if (!s) return null;
    var r = await sb.from("perfiles").select("*").eq("id", s.user.id).maybeSingle();
    if (r.error) throw r.error;
    return r.data;
  }
  async function salir() { if (sb) await sb.auth.signOut(); location.href = ROOT + "cuenta/ingresar.html"; }

  window.Cuenta = { sb: sb, listo: listo, ROOT: ROOT, esc: esc, abs: abs, $: $, $$: $$, traducir: traducir, aviso: aviso, cargando: cargando,
    medidor: medidor, claveValida: claveValida, verClave: verClave, marco: marco, sinConfigurar: sinConfigurar,
    sesion: sesion, perfil: perfil, salir: salir, C: C };
})();
