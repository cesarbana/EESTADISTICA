// Zona docente: estado de la cuenta, material protegido y datos personales.
(async function () {
  "use strict";
  var K = window.Cuenta, main = document.getElementById("main");
  K.marco("docente");
  if (!K.listo) { K.sinConfigurar(main); return; }
  var s = await K.sesion();
  if (!s) { location.href = K.ROOT + "cuenta/ingresar.html"; return; }
  var p;
  try { p = await K.perfil(); } catch (e) { main.innerHTML = '<div class="note bad">' + K.esc(K.traducir(e)) + "</div>"; return; }
  if (!p) { main.innerHTML = '<div class="note bad">No encontramos tu perfil. Escríbenos a ' + K.esc(K.C.CONTACTO) + ".</div>"; return; }
  var esc = K.esc, admin = p.rol === "admin" && p.estado === "aprobado";

  var cab = '<div class="crumb"><a href="' + K.ROOT + '#/">Inicio</a> / Zona docente</div>' +
    '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between"><div><h1 style="font-size:clamp(26px,4vw,36px)">Hola, ' + esc((p.nombre || p.email).split(" ")[0]) + "</h1>" +
    '<p style="color:var(--muted);margin:4px 0 0">' + esc(p.email) + ' · <span class="st ' + esc(p.estado) + '">' + esc(p.estado) + "</span>" + (admin ? ' · <span class="st aprobado">administrador</span>' : "") + "</p></div>" +
    '<div class="btns" style="--c:var(--eyp)">' + (admin ? '<a class="btn m" href="' + K.ROOT + 'admin/">Panel de administración</a>' : "") + '<button class="btn" id="salir" type="button">Cerrar sesión</button></div></div>' +
    '<div class="tabs2" role="tablist"><button role="tab" data-t="mat" aria-selected="true">Material del docente</button><button role="tab" data-t="cuenta" aria-selected="false">Mi cuenta</button></div><div id="tab"></div>';
  main.innerHTML = cab;
  K.$("#salir").onclick = K.salir;
  K.$$(".tabs2 button").forEach(function (b) {
    b.onclick = function () { K.$$(".tabs2 button").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); (b.dataset.t === "mat" ? material : cuenta)(); };
  });

  async function material() {
    var t = K.$("#tab");
    if (p.estado !== "aprobado") {
      var txt = {
        pendiente: "<b>Tu solicitud está en revisión.</b> El administrador verifica que seas docente; normalmente toma uno o dos días hábiles. Mientras tanto puedes usar todo el material del estudiante.",
        rechazado: "<b>Tu solicitud no fue aprobada.</b> " + (p.nota_admin ? "Motivo: " + esc(p.nota_admin) + ". " : "") + "Si crees que es un error, escribe a " + esc(K.C.CONTACTO) + ".",
        suspendido: "<b>Tu acceso está suspendido.</b> " + (p.nota_admin ? esc(p.nota_admin) + ". " : "") + "Escribe a " + esc(K.C.CONTACTO) + " para más información.",
      }[p.estado];
      t.innerHTML = '<div class="note ' + (p.estado === "pendiente" ? "warn" : "bad") + '">' + txt + '</div><p><a class="btn m" style="--c:var(--eyp)" href="' + K.ROOT + '#/estadistica">Ver material del estudiante</a></p>';
      return;
    }
    t.innerHTML = '<p style="color:var(--muted)">Cargando material…</p>';
    var r = await K.sb.from("recursos").select("*").eq("visible", true).order("coleccion").order("orden");
    if (r.error) { t.innerHTML = '<div class="note bad">' + esc(K.traducir(r.error)) + "</div>"; return; }
    var lista = r.data || [];
    if (!lista.length) { t.innerHTML = '<div class="empty">Todavía no hay material cargado.</div>'; return; }
    var NOM = { estadistica: "Estadística y Probabilidad", matematicas: "Matemáticas por grado", geometria: "Geometría", otra: "Otros" };
    var cols = {}; lista.forEach(function (x) { (cols[x.coleccion] = cols[x.coleccion] || []).push(x); });
    var h = '<div class="toolbar"><input id="q" type="search" placeholder="Buscar: unidad, tema, presentación…" aria-label="Buscar material" style="flex:1;min-width:220px"><select id="fc" aria-label="Colección"><option value="">Todas las colecciones</option>' +
      Object.keys(cols).map(function (c) { return '<option value="' + esc(c) + '">' + esc(NOM[c] || c) + "</option>"; }).join("") + "</select></div>" +
      '<div class="note" style="margin-top:14px">Este material es solo para docentes. Por favor, no lo publiques ni lo compartas con estudiantes.</div><div id="lista"></div>';
    t.innerHTML = h;
    function pinta() {
      var q = K.$("#q").value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), fc = K.$("#fc").value, o = "";
      Object.keys(cols).forEach(function (c) {
        if (fc && fc !== c) return;
        var grupos = {};
        cols[c].forEach(function (x) {
          var txt = (x.titulo + " " + x.unidad + " " + x.grupo + " " + x.tipo).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
          if (q && txt.indexOf(q) < 0) return;
          (grupos[x.grupo || "General"] = grupos[x.grupo || "General"] || []).push(x);
        });
        var gk = Object.keys(grupos); if (!gk.length) return;
        o += '<h2 class="sec">' + esc(NOM[c] || c) + "</h2>";
        gk.forEach(function (g) {
          o += '<div class="grp">' + esc(g) + '</div><div class="units">' + grupos[g].map(function (x) {
            var ic = x.tipo === "presentacion" ? "Presentación" : x.tipo === "libro" ? "Libro" : x.tipo === "solucionario" ? "Solucionario" : x.tipo === "banco" ? "Banco" : "Archivo";
            return '<div class="frow" style="background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:10px 14px"><span><b>' + esc(x.titulo) + '</b><br><small style="color:var(--muted)">' + ic + " · " + esc((x.formato || "").toUpperCase()) +
              (x.storage_path ? "" : x.drive_id ? " · en Google Drive" : "") + '</small></span><span class="btns" style="--c:var(--eyp);flex:0 0 auto">' +
              '<button class="btn m" type="button" data-id="' + x.id + '" data-a="ver">Abrir</button>' + (x.storage_path ? '<button class="btn" type="button" data-id="' + x.id + '" data-a="bajar">Descargar</button>' : "") + "</span></div>";
          }).join("") + "</div>";
        });
      });
      K.$("#lista").innerHTML = o || '<div class="empty">No hay resultados para esa búsqueda.</div>';
      K.$$("#lista [data-id]").forEach(function (b) { b.onclick = function () { abrir(+b.dataset.id, b.dataset.a === "bajar", b); }; });
    }
    K.$("#q").oninput = pinta; K.$("#fc").onchange = pinta; pinta();
    async function abrir(id, bajar, btn) {
      var x = lista.filter(function (y) { return y.id === id; })[0]; if (!x) return;
      var w = window.open("", "_blank");
      K.cargando(btn, true, "Abriendo…");
      try {
        var url;
        if (x.storage_path) {
          var nom = x.storage_path.split("/").pop();
          var r = await K.sb.storage.from("docente").createSignedUrl(x.storage_path, 300, bajar ? { download: nom } : undefined);
          if (r.error) throw r.error; url = r.data.signedUrl;
        } else if (x.drive_id) url = "https://drive.google.com/file/d/" + encodeURIComponent(x.drive_id) + "/view";
        else url = x.url;
        K.sb.from("descargas").insert({ recurso: x.id }).then(function () {});
        if (w) w.location = url; else location.href = url;
      } catch (e) { if (w) w.close(); alert(K.traducir(e)); }
      K.cargando(btn, false);
    }
  }

  function cuenta() {
    var t = K.$("#tab"), f = function (id, lab, v, extra) { return "<label>" + lab + '<input id="' + id + '" value="' + esc(v || "") + '" ' + (extra || "") + "></label>"; };
    t.innerHTML = '<div class="authbox" style="max-width:680px;margin:0"><h2 style="font-size:22px">Mis datos</h2><form class="f" id="fp" style="margin-top:12px">' +
      f("nombre", "Nombre completo", p.nombre, 'maxlength="120"') + f("institucion", "Institución", p.institucion, 'maxlength="160"') +
      '<div class="row">' + f("municipio", "Municipio", p.municipio) + f("departamento", "Departamento", p.departamento) + "</div>" +
      '<div class="row">' + f("cargo", "Cargo", p.cargo) + f("areas", "Áreas", p.areas) + "</div>" +
      '<div class="row">' + f("grados", "Grados", p.grados) + f("telefono", "Teléfono", p.telefono) + "</div>" +
      '<button class="btn m" type="submit" style="--c:var(--eyp)">Guardar cambios</button></form><div id="mp" class="msg"></div>' +
      '<h2 style="font-size:22px;margin-top:26px">Cambiar contraseña</h2><form class="f" id="fc" style="margin-top:12px"><div class="row">' +
      '<label>Nueva contraseña<span class="pwd"><input type="password" id="c1" autocomplete="new-password"><button type="button">Ver</button></span></label>' +
      '<label>Repítela<span class="pwd"><input type="password" id="c2" autocomplete="new-password"><button type="button">Ver</button></span></label></div>' +
      '<button class="btn" type="submit" style="--c:var(--eyp)">Cambiar contraseña</button></form><div id="mc" class="msg"></div>' +
      '<p style="color:var(--muted);font-size:14px;margin-top:24px">¿Quieres eliminar tu cuenta y tus datos? Escribe a ' + esc(K.C.CONTACTO) + " (derecho de supresión, Ley 1581 de 2012).</p></div>";
    K.verClave();
    K.$("#fp").onsubmit = async function (e) {
      e.preventDefault(); var v = function (id) { return K.$("#" + id).value.trim(); }, b = e.target.querySelector("button");
      K.cargando(b, true, "Guardando…");
      var r = await K.sb.rpc("actualizar_mi_perfil", { p_nombre: v("nombre"), p_institucion: v("institucion"), p_municipio: v("municipio"), p_departamento: v("departamento"), p_cargo: v("cargo"), p_areas: v("areas"), p_grados: v("grados"), p_telefono: v("telefono") });
      K.cargando(b, false);
      if (r.error) K.aviso(K.$("#mp"), K.traducir(r.error)); else { K.aviso(K.$("#mp"), "Datos guardados.", true); p = await K.perfil(); }
    };
    K.$("#fc").onsubmit = async function (e) {
      e.preventDefault(); var c = K.$("#c1").value, b = e.target.querySelector("button");
      if (!K.claveValida(c)) { K.aviso(K.$("#mc"), "Mínimo 8 caracteres, con letras y números."); return; }
      if (c !== K.$("#c2").value) { K.aviso(K.$("#mc"), "Las contraseñas no coinciden."); return; }
      K.cargando(b, true, "Cambiando…"); var r = await K.sb.auth.updateUser({ password: c }); K.cargando(b, false);
      if (r.error) K.aviso(K.$("#mc"), K.traducir(r.error)); else { K.aviso(K.$("#mc"), "Contraseña cambiada.", true); e.target.reset(); }
    };
  }
  material();
})();
