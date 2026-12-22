// Panel de administración: solicitudes, usuarios, recursos docentes y actividad.
(async function () {
  "use strict";
  var K = window.Cuenta, main = document.getElementById("main"), esc = K.esc;
  K.marco("docente");
  if (!K.listo) { K.sinConfigurar(main); return; }
  var s = await K.sesion();
  if (!s) { location.href = K.ROOT + "cuenta/ingresar.html"; return; }
  var yo = await K.perfil().catch(function () { return null; });
  if (!yo || yo.rol !== "admin" || yo.estado !== "aprobado") {
    main.innerHTML = '<div class="note bad">Esta página es solo para el administrador.</div><p><a class="btn m" style="--c:var(--eyp)" href="' + K.ROOT + 'docente/">Ir a la zona docente</a></p>';
    return;
  }
  var USU = [], REC = [];
  var fecha = function (d) { return d ? new Date(d).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" }) : "—"; };
  var slug = function (t) { return String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, ""); };

  main.innerHTML = '<div class="crumb"><a href="' + K.ROOT + '#/">Inicio</a> / <a href="' + K.ROOT + 'docente/">Zona docente</a> / Administración</div>' +
    '<h1 style="font-size:clamp(26px,4vw,36px)">Panel de administración</h1>' +
    '<div class="kpis" id="kp"></div>' +
    '<div class="tabs2" role="tablist"><button role="tab" data-t="sol" aria-selected="true">Solicitudes</button><button role="tab" data-t="usu" aria-selected="false">Usuarios</button><button role="tab" data-t="rec" aria-selected="false">Recursos docentes</button><button role="tab" data-t="act" aria-selected="false">Actividad</button></div><div id="tab"></div>';
  var TABS = { sol: solicitudes, usu: usuarios, rec: recursos, act: actividad };
  K.$$(".tabs2 button").forEach(function (b) {
    b.onclick = function () { K.$$(".tabs2 button").forEach(function (x) { x.setAttribute("aria-selected", x === b); }); TABS[b.dataset.t](); };
  });

  async function cargarUsuarios() {
    var r = await K.sb.rpc("admin_usuarios");
    if (r.error) throw r.error;
    USU = r.data || [];
    var n = function (e) { return USU.filter(function (u) { return u.estado === e; }).length; };
    K.$("#kp").innerHTML = [["Pendientes", n("pendiente")], ["Aprobados", n("aprobado")], ["Rechazados o suspendidos", n("rechazado") + n("suspendido")], ["Registrados", USU.length]]
      .map(function (k) { return '<div class="kpi"><b>' + k[1] + "</b><small>" + k[0] + "</small></div>"; }).join("");
    var b = K.$('.tabs2 button[data-t="sol"]'); b.textContent = "Solicitudes" + (n("pendiente") ? " (" + n("pendiente") + ")" : "");
  }

  function fila(u) {
    var acts = [];
    if (u.id !== yo.id) {
      if (u.estado !== "aprobado") acts.push('<button class="btn m" data-a="aprobado" data-id="' + u.id + '">Aprobar</button>');
      if (u.estado === "pendiente") acts.push('<button class="btn" data-a="rechazado" data-id="' + u.id + '">Rechazar</button>');
      if (u.estado === "aprobado") acts.push('<button class="btn" data-a="suspendido" data-id="' + u.id + '">Suspender</button>');
      if (u.estado === "aprobado") acts.push('<button class="btn" data-r="' + (u.rol === "admin" ? "docente" : "admin") + '" data-id="' + u.id + '">' + (u.rol === "admin" ? "Quitar admin" : "Hacer admin") + "</button>");
      acts.push('<a class="btn" href="' + correo(u) + '">Avisar</a>');
    }
    return "<tr><td><b>" + esc(u.nombre || "(sin nombre)") + "</b><br><small>" + esc(u.email) + (u.correo_confirmado ? "" : " · <span style=\"color:var(--amb)\">correo sin confirmar</span>") + "</small>" +
      (u.mensaje ? '<br><small>«' + esc(u.mensaje) + "»</small>" : "") + "</td><td>" + esc(u.institucion) + "<br><small>" + esc([u.municipio, u.departamento].filter(Boolean).join(", ")) + "</small></td>" +
      "<td>" + esc(u.cargo) + "<br><small>" + esc(u.grados) + (u.areas ? " · " + esc(u.areas) : "") + "</small></td>" +
      "<td><small>Registro: " + fecha(u.creado_en) + "<br>Último ingreso: " + fecha(u.ultimo_ingreso) + "<br>Descargas: " + u.descargas + "</small></td>" +
      '<td><span class="st ' + esc(u.estado) + '">' + esc(u.estado) + "</span>" + (u.rol === "admin" ? '<br><small>admin</small>' : "") + (u.nota_admin ? "<br><small>" + esc(u.nota_admin) + "</small>" : "") + "</td>" +
      '<td><div class="acts" style="--c:var(--eyp)">' + acts.join("") + "</div></td></tr>";
  }
  function correo(u) {
    var url = K.abs("cuenta/ingresar.html"), n = (u.nombre || "").split(" ")[0];
    var txt = {
      aprobado: ["Tu acceso a la zona docente fue aprobado", "Hola, " + n + ":\n\nTu cuenta en la zona docente ya está activa. Ingresa con tu correo y tu contraseña aquí:\n" + url + "\n\nUn saludo,\n" + (K.C.AUTOR || "")],
      rechazado: ["Sobre tu solicitud a la zona docente", "Hola, " + n + ":\n\nNo pudimos verificar tu solicitud de acceso a la zona docente. Si eres docente, respóndeme este correo con el nombre de tu institución y tu cargo, y la reviso de nuevo.\n\nUn saludo,\n" + (K.C.AUTOR || "")],
    }[u.estado] || ["Zona docente", "Hola, " + n + ":\n\n"];
    return "mailto:" + encodeURIComponent(u.email) + "?subject=" + encodeURIComponent(txt[0]) + "&body=" + encodeURIComponent(txt[1]);
  }
  function enlazar(el, recargar) {
    K.$$("[data-a]", el).forEach(function (b) {
      b.onclick = async function () {
        var nota = null;
        if (b.dataset.a !== "aprobado") { nota = prompt(b.dataset.a === "rechazado" ? "Motivo del rechazo (lo verá la persona):" : "Motivo de la suspensión (lo verá la persona):", ""); if (nota === null) return; }
        K.cargando(b, true, "…");
        var r = await K.sb.rpc("admin_cambiar_estado", { p_id: b.dataset.id, p_estado: b.dataset.a, p_nota: nota });
        if (r.error) { alert(K.traducir(r.error)); K.cargando(b, false); return; }
        await cargarUsuarios(); recargar();
      };
    });
    K.$$("[data-r]", el).forEach(function (b) {
      b.onclick = async function () {
        if (!confirm(b.dataset.r === "admin" ? "¿Dar permisos de administrador a esta persona? Podrá aprobar usuarios y subir archivos." : "¿Quitar los permisos de administrador?")) return;
        var r = await K.sb.rpc("admin_cambiar_rol", { p_id: b.dataset.id, p_rol: b.dataset.r });
        if (r.error) { alert(K.traducir(r.error)); return; }
        await cargarUsuarios(); recargar();
      };
    });
  }
  var CAB = '<div class="scroll"><table class="tbl"><thead><tr><th>Persona</th><th>Institución</th><th>Cargo y grados</th><th>Actividad</th><th>Estado</th><th>Acciones</th></tr></thead><tbody>';

  function solicitudes() {
    var t = K.$("#tab"), pen = USU.filter(function (u) { return u.estado === "pendiente"; });
    t.innerHTML = pen.length ? '<p style="color:var(--muted)">Revisa que cada persona sea docente (institución, cargo, correo). Después de aprobar, pulsa «Avisar» para enviarle un correo.</p>' + CAB + pen.map(fila).join("") + "</tbody></table></div>"
      : '<div class="note ok">No hay solicitudes pendientes.</div>';
    enlazar(t, solicitudes);
  }
  function usuarios() {
    var t = K.$("#tab");
    t.innerHTML = '<div class="toolbar"><input id="q" type="search" placeholder="Buscar por nombre, correo, institución o municipio" style="flex:1;min-width:220px" aria-label="Buscar usuarios">' +
      '<select id="fe" aria-label="Estado"><option value="">Todos</option><option>pendiente</option><option>aprobado</option><option>rechazado</option><option>suspendido</option></select>' +
      '<button class="btn" id="csv" style="--c:var(--eyp)">Exportar CSV</button></div><div id="tl" style="margin-top:12px"></div>';
    function pinta() {
      var q = K.$("#q").value.toLowerCase(), fe = K.$("#fe").value;
      var L = USU.filter(function (u) { return (!fe || u.estado === fe) && (!q || [u.nombre, u.email, u.institucion, u.municipio, u.departamento].join(" ").toLowerCase().indexOf(q) > -1); });
      K.$("#tl").innerHTML = L.length ? CAB + L.map(fila).join("") + "</tbody></table></div>" : '<div class="empty">Sin resultados.</div>';
      enlazar(K.$("#tl"), usuarios);
    }
    K.$("#q").oninput = pinta; K.$("#fe").onchange = pinta; pinta();
    K.$("#csv").onclick = function () {
      var cols = ["nombre", "email", "institucion", "municipio", "departamento", "cargo", "areas", "grados", "telefono", "estado", "rol", "creado_en", "ultimo_ingreso", "descargas"];
      var csv = "\ufeff" + cols.join(";") + "\n" + USU.map(function (u) { return cols.map(function (c) { return '"' + String(u[c] == null ? "" : u[c]).replace(/"/g, '""') + '"'; }).join(";"); }).join("\n");
      var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "usuarios_zona_docente.csv"; a.click();
    };
  }

  async function cargarRecursos() {
    var r = await K.sb.from("recursos").select("*").order("coleccion").order("orden");
    if (r.error) throw r.error; REC = r.data || [];
  }
  async function recursos() {
    var t = K.$("#tab");
    t.innerHTML = '<p style="color:var(--muted)">Cargando…</p>';
    try { await cargarRecursos(); } catch (e) { t.innerHTML = '<div class="note bad">' + esc(K.traducir(e)) + "</div>"; return; }
    var prot = REC.filter(function (x) { return x.storage_path; }).length;
    t.innerHTML = '<div class="note">' + prot + " de " + REC.length + " recursos están en el almacenamiento privado (lo más seguro). Los demás se abren desde Google Drive: para protegerlos, súbelos aquí.</div>" +
      '<div class="drop" id="drop"><b>Subida en lote:</b> arrastra aquí varios archivos (por ejemplo, U01_Libro_docente.pdf o «Unidad 7 · Presentación.pptx»). Cada uno se asigna al recurso con ese nombre de archivo.<br><input type="file" id="multi" multiple style="margin-top:10px"></div><div id="lote"></div>' +
      '<div class="toolbar" style="margin-top:16px"><input id="q" type="search" placeholder="Buscar recurso" style="flex:1;min-width:200px" aria-label="Buscar recurso">' +
      '<select id="fs" aria-label="Filtro"><option value="">Todos</option><option value="drive">Solo en Drive</option><option value="priv">Solo protegidos</option></select>' +
      '<button class="btn m" id="nuevo" style="--c:var(--eyp)">Nuevo recurso</button></div><div id="tr" style="margin-top:12px"></div>' +
      '<dialog class="viewer" id="dlg" style="height:auto;max-height:92vh;overflow:auto"><div class="vhead"><b id="dt">Recurso</b><button class="icon" id="dx" type="button">Cerrar</button></div><form class="f" id="fr" style="padding:16px"></form></dialog>';
    function pinta() {
      var q = K.$("#q").value.toLowerCase(), fs = K.$("#fs").value;
      var L = REC.filter(function (x) { return (!q || (x.titulo + " " + x.grupo + " " + x.unidad + " " + x.archivo_sugerido).toLowerCase().indexOf(q) > -1) && (!fs || (fs === "priv" ? x.storage_path : !x.storage_path)); });
      K.$("#tr").innerHTML = '<div class="scroll"><table class="tbl"><thead><tr><th>Recurso</th><th>Colección</th><th>Dónde está</th><th>Acciones</th></tr></thead><tbody>' +
        L.map(function (x) {
          return "<tr><td><b>" + esc(x.titulo) + "</b><br><small>" + esc(x.tipo) + " · " + esc(x.formato) + (x.visible ? "" : " · oculto") + (x.archivo_sugerido ? " · archivo: " + esc(x.archivo_sugerido) : "") + "</small></td><td>" + esc(x.coleccion) + "<br><small>" + esc(x.grupo) + " " + esc(x.unidad) + "</small></td><td>" +
            (x.storage_path ? '<span class="st aprobado">protegido</span><br><small>' + esc(x.storage_path) + "</small>" : x.drive_id ? '<span class="st pendiente">Drive</span>' : x.url ? '<span class="st pendiente">enlace</span>' : '<span class="st rechazado">sin archivo</span>') +
            '</td><td><div class="acts" style="--c:var(--eyp)"><label class="btn" style="cursor:pointer">Subir<input type="file" data-up="' + x.id + '" class="hide"></label><button class="btn" data-ed="' + x.id + '">Editar</button><button class="btn" data-del="' + x.id + '">Borrar</button></div></td></tr>';
        }).join("") + "</tbody></table></div>";
      K.$$("[data-up]").forEach(function (i) { i.onchange = async function () { if (!i.files[0]) return; var x = REC.filter(function (y) { return y.id === +i.dataset.up; })[0]; i.closest("label").firstChild.textContent = "Subiendo…"; var e = await subir(x, i.files[0]); if (e) alert(e); await recursos(); }; });
      K.$$("[data-ed]").forEach(function (b) { b.onclick = function () { editar(REC.filter(function (y) { return y.id === +b.dataset.ed; })[0]); }; });
      K.$$("[data-del]").forEach(function (b) {
        b.onclick = async function () {
          var x = REC.filter(function (y) { return y.id === +b.dataset.del; })[0];
          if (!confirm("¿Borrar «" + x.titulo + "»?" + (x.storage_path ? " También se borra el archivo protegido." : ""))) return;
          if (x.storage_path) await K.sb.storage.from("docente").remove([x.storage_path]);
          var r = await K.sb.from("recursos").delete().eq("id", x.id); if (r.error) alert(K.traducir(r.error)); recursos();
        };
      });
    }
    K.$("#q").oninput = pinta; K.$("#fs").onchange = pinta; pinta();
    K.$("#nuevo").onclick = function () { editar(null); };
    K.$("#dx").onclick = function () { K.$("#dlg").close(); };
    var dz = K.$("#drop");
    dz.ondragover = function (e) { e.preventDefault(); dz.classList.add("on"); };
    dz.ondragleave = function () { dz.classList.remove("on"); };
    dz.ondrop = function (e) { e.preventDefault(); dz.classList.remove("on"); lote(e.dataTransfer.files); };
    K.$("#multi").onchange = function () { lote(K.$("#multi").files); };
  }
  function coincide(patron, nombre) {
    if (!patron) return false;
    var n = nombre.normalize("NFC").toLowerCase(), p = patron.normalize("NFC").toLowerCase();
    if (p.indexOf("*") < 0) return n === p;
    var re = new RegExp("^" + p.split("*").map(function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join(".*") + "$");
    return re.test(n);
  }
  async function lote(files) {
    var el = K.$("#lote"), L = Array.prototype.slice.call(files).map(function (f) { return { f: f, x: REC.filter(function (r) { return coincide(r.archivo_sugerido, f.name); })[0] }; });
    var ok = L.filter(function (o) { return o.x; });
    el.innerHTML = '<div class="note">' + ok.length + " de " + L.length + " archivos coinciden con un recurso." + (L.length > ok.length ? "<br><small>Sin coincidencia: " + L.filter(function (o) { return !o.x; }).map(function (o) { return esc(o.f.name); }).join(", ") + " (súbelos con «Nuevo recurso»).</small>" : "") +
      (ok.length ? '<br><button class="btn m" id="go" style="--c:var(--eyp);margin-top:8px">Subir ' + ok.length + (ok.length === 1 ? " archivo" : " archivos") + "</button>" : "") + '</div><div id="pr"></div>';
    if (!ok.length) return;
    K.$("#go").onclick = async function () {
      K.$("#go").disabled = true; var pr = K.$("#pr"), fallos = [];
      for (var i = 0; i < ok.length; i++) {
        pr.innerHTML = '<p style="color:var(--muted)">Subiendo ' + (i + 1) + " de " + ok.length + ": " + esc(ok[i].f.name) + "…</p>";
        var e = await subir(ok[i].x, ok[i].f); if (e) fallos.push(ok[i].f.name + ": " + e);
      }
      await recursos();
      K.$("#lote").innerHTML = fallos.length ? '<div class="note bad">Fallaron ' + fallos.length + ":<br>" + fallos.map(esc).join("<br>") + "</div>" : '<div class="note ok">Listo: ' + ok.length + " archivos protegidos.</div>";
    };
  }
  async function subir(x, file) {
    if (file.size > 50 * 1024 * 1024) return "el archivo pesa más de 50 MB (límite del plan gratis).";
    var ruta = [slug(x.coleccion), slug(x.grupo || "general"), slug(x.unidad || "general"), slug(file.name)].join("/");
    var r = await K.sb.storage.from("docente").upload(ruta, file, { upsert: true, contentType: file.type || undefined, cacheControl: "3600" });
    if (r.error) return K.traducir(r.error);
    if (x.storage_path && x.storage_path !== ruta) await K.sb.storage.from("docente").remove([x.storage_path]);
    var u = await K.sb.from("recursos").update({ storage_path: ruta, formato: (file.name.split(".").pop() || x.formato).toLowerCase() }).eq("id", x.id);
    return u.error ? K.traducir(u.error) : null;
  }
  function editar(x) {
    var d = K.$("#dlg"), f = K.$("#fr"); x = x || { coleccion: "estadistica", grupo: "", unidad: "", titulo: "", tipo: "libro", formato: "pdf", drive_id: "", url: "", archivo_sugerido: "", orden: 0, visible: true };
    K.$("#dt").textContent = x.id ? "Editar recurso" : "Nuevo recurso";
    var inp = function (id, lab, v, hint) { return "<label>" + lab + '<input id="r_' + id + '" value="' + esc(v == null ? "" : v) + '">' + (hint ? '<span class="hint">' + hint + "</span>" : "") + "</label>"; };
    var sel = function (id, lab, v, ops) { return "<label>" + lab + '<select id="r_' + id + '">' + ops.map(function (o) { return "<option" + (o === v ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></label>"; };
    f.innerHTML = inp("titulo", "Título", x.titulo) + '<div class="row">' + sel("coleccion", "Colección", x.coleccion, ["estadistica", "matematicas", "geometria", "otra"]) + inp("grupo", "Grupo", x.grupo, "Ej.: Tomo 2 · Grado 9.°") + "</div>" +
      '<div class="row">' + inp("unidad", "Unidad", x.unidad, "Ej.: U7 · P2 · Tomo completo") + sel("tipo", "Tipo", x.tipo, ["libro", "presentacion", "solucionario", "banco", "otro"]) + "</div>" +
      '<div class="row">' + inp("formato", "Formato", x.formato) + inp("orden", "Orden", x.orden) + "</div>" +
      inp("drive_id", "ID de Google Drive (opcional)", x.drive_id, "Solo si no subes el archivo. Es menos seguro.") + inp("url", "Enlace externo (opcional)", x.url) +
      inp("archivo_sugerido", "Nombre de archivo para la subida en lote (opcional)", x.archivo_sugerido, "Acepta * como comodín.") +
      '<label class="chk"><input type="checkbox" id="r_visible"' + (x.visible ? " checked" : "") + "> Visible para los docentes aprobados</label>" +
      "<label>Archivo (opcional)<input type=\"file\" id=\"r_file\"></label>" +
      '<button class="btn m" type="submit" style="--c:var(--eyp)">Guardar</button><div id="rm" class="msg"></div>';
    d.showModal();
    f.onsubmit = async function (e) {
      e.preventDefault(); var g = function (id) { return K.$("#r_" + id).value.trim(); };
      if (!g("titulo")) { K.aviso(K.$("#rm"), "Escribe un título."); return; }
      var row = { titulo: g("titulo"), coleccion: g("coleccion"), grupo: g("grupo"), unidad: g("unidad"), tipo: g("tipo"), formato: g("formato") || "pdf", orden: +g("orden") || 0,
        drive_id: g("drive_id") || null, url: g("url") || null, archivo_sugerido: g("archivo_sugerido"), visible: K.$("#r_visible").checked };
      var file = K.$("#r_file").files[0], b = f.querySelector("button[type=submit]");
      if (!file && !row.drive_id && !row.url && !x.storage_path) { K.aviso(K.$("#rm"), "Sube un archivo o escribe un ID de Drive o un enlace."); return; }
      K.cargando(b, true, "Guardando…");
      var r = x.id ? await K.sb.from("recursos").update(row).eq("id", x.id).select().single() : await K.sb.from("recursos").insert(row).select().single();
      if (r.error) { K.cargando(b, false); K.aviso(K.$("#rm"), K.traducir(r.error)); return; }
      if (file) { var er = await subir(r.data, file); if (er) { K.cargando(b, false); K.aviso(K.$("#rm"), er); return; } }
      K.cargando(b, false); d.close(); recursos();
    };
  }

  async function actividad() {
    var t = K.$("#tab"); t.innerHTML = '<p style="color:var(--muted)">Cargando…</p>';
    try { if (!REC.length) await cargarRecursos(); } catch (e) {}
    var r = await K.sb.from("descargas").select("*").order("en", { ascending: false }).limit(300);
    if (r.error) { t.innerHTML = '<div class="note bad">' + esc(K.traducir(r.error)) + "</div>"; return; }
    var D = r.data || [], porRec = {};
    D.forEach(function (d) { porRec[d.recurso] = (porRec[d.recurso] || 0) + 1; });
    var nom = function (id) { var x = REC.filter(function (y) { return y.id === id; })[0]; return x ? x.titulo : "(recurso borrado)"; };
    var quien = function (id) { var u = USU.filter(function (y) { return y.id === id; })[0]; return u ? (u.nombre || u.email) : "—"; };
    var top = Object.keys(porRec).sort(function (a, b) { return porRec[b] - porRec[a]; }).slice(0, 10);
    t.innerHTML = '<h2 class="sec" style="margin-top:0">Lo más abierto (últimas 300 aperturas)</h2>' + (top.length ? '<table class="tbl"><tbody>' + top.map(function (k) { return "<tr><td>" + esc(nom(+k)) + "</td><td><b>" + porRec[k] + "</b></td></tr>"; }).join("") + "</tbody></table>" : '<div class="empty">Aún no hay actividad.</div>') +
      '<h2 class="sec">Últimas aperturas</h2>' + (D.length ? '<div class="scroll"><table class="tbl"><thead><tr><th>Fecha</th><th>Docente</th><th>Recurso</th></tr></thead><tbody>' + D.slice(0, 100).map(function (d) { return "<tr><td><small>" + fecha(d.en) + "</small></td><td>" + esc(quien(d.usuario)) + "</td><td>" + esc(nom(d.recurso)) + "</td></tr>"; }).join("") + "</tbody></table></div>" : "");
  }

  try { await cargarUsuarios(); } catch (e) { K.$("#tab").innerHTML = '<div class="note bad">' + esc(K.traducir(e)) + '<br><small>¿Ejecutaste supabase/schema.sql en el SQL Editor?</small></div>'; return; }
  solicitudes();
})();
