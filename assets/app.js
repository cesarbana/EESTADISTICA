// Portal público: colecciones, material por grado, visor, buscador, simuladores y simulacros.
(function () {
  "use strict";
  var EST = window.EST, DATA = window.DATA, SIMU = window.SIMULACROS || {};
  var main = document.getElementById("main");
  var AREAS = { mat: { n: "Matemáticas", d: "Aritmética, álgebra, funciones y trigonometría, con guías y laboratorios por unidad." }, est: { n: "Estadística", d: "Datos, gráficos, medidas, conteo y probabilidad, con laboratorios prácticos." }, geo: { n: "Geometría", d: "Figuras, medida, transformaciones y cónicas, con banco de ejercicios y simulacro." } };
  var GR = Object.keys(DATA).sort(function (a, b) { return a - b; });
  var COMP = { I: "Interpretación y representación", F: "Formulación y ejecución", A: "Argumentación" };
  var view = function (id) { return "https://drive.google.com/file/d/" + id + "/view"; };
  var prev = function (id) { return "https://drive.google.com/file/d/" + id + "/preview"; };
  var down = function (id) { return "https://drive.google.com/uc?export=download&id=" + id; };
  var colab = function (id) { return "https://colab.research.google.com/drive/" + id; };
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function nav(cur) { $$(".mnav a").forEach(function (a) { a.toggleAttribute("aria-current", a.dataset.r === cur); }); }
  function titulo(t) { document.title = t ? t + " · Matemáticas y Estadística" : "Matemáticas y Estadística · 6.° a 11.°"; }
  function unitsOf(g, a) { var e = DATA[g][a]; return e.units.concat(e.sims); }

  // ---------- visor de PDF ----------
  var dlg = $("#viewer");
  function abrirVisor(nombre, src, abrirFuera) {
    $("#vtitle").textContent = nombre;
    $("#vframe").src = src;
    $("#vout").href = abrirFuera || src;
    if (dlg.showModal) dlg.showModal(); else window.open(abrirFuera || src, "_blank");
  }
  $("#vclose").onclick = function () { dlg.close(); };
  dlg.addEventListener("close", function () { $("#vframe").src = "about:blank"; });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ver]"); if (!b) return;
    e.preventDefault();
    var id = b.dataset.ver, local = /\.pdf$/.test(id);
    abrirVisor(b.dataset.n || "Documento", local ? id : prev(id), local ? id : view(id));
  });

  // ---------- inicio ----------
  function home() {
    nav("inicio"); titulo("");
    var guias = 0; GR.forEach(function (g) { Object.keys(AREAS).forEach(function (a) { guias += unitsOf(g, a).length; }); });
    var nq = 0; Object.keys(SIMU).forEach(function (k) { nq += SIMU[k].length; });
    main.innerHTML = '<section class="hero2"><div><h1>Matemáticas y Estadística para todo el bachillerato</h1>' +
      "<p>Libros, presentaciones, cuadernos de Python, guías por grado, simuladores y simulacros tipo Saber 11. Gratis para estudiantes; con zona protegida para docentes.</p>" +
      '<input class="search" id="q" type="search" placeholder="Busca un tema: fracciones, probabilidad, media, Pitágoras…" aria-label="Buscar un tema"><div id="res" class="res" aria-live="polite"></div></div>' +
      '<div class="art" aria-hidden="true"><i style="height:35%"></i><i style="height:62%;animation-delay:.08s"></i><i style="height:48%;animation-delay:.16s"></i><i style="height:92%;animation-delay:.24s"></i><i style="height:70%;animation-delay:.32s"></i><i style="height:40%;animation-delay:.4s"></i></div></section>' +
      '<div class="kpis"><div class="kpi"><b>3</b><small>tomos de Estadística</small></div><div class="kpi"><b>' + (EST.unidades.length + EST.proyectos.length) + '</b><small>unidades y proyectos</small></div><div class="kpi"><b>' + (EST.unidades.length + EST.proyectos.length) + '</b><small>presentaciones de clase</small></div><div class="kpi"><b>' + guias + '</b><small>guías y temas por grado</small></div><div class="kpi"><b>' + nq + '</b><small>preguntas tipo Saber</small></div></div>' +
      '<h2 class="sec">Colecciones</h2><div class="cols">' +
      '<a class="col" data-c="eyp" href="#/estadistica"><span class="tag">Libro · 3 tomos</span><h2>Estadística y Probabilidad</h2><p>¿Qué nos dicen los datos? De 6.° a 11.°: teoría, ejercicios, talleres, laboratorios en Python y simulacros.</p></a>' +
      '<a class="col" data-c="mat" href="#/grados"><span class="tag">Por grado</span><h2>Matemáticas, Estadística y Geometría</h2><p>Guías, laboratorios, bancos de ejercicios y tomos completos de 6.° a 11.°.</p></a>' +
      '<a class="col" data-c="amb" href="#/simuladores"><span class="tag">Interactivo</span><h2>Simuladores</h2><p>Gira una ruleta mil veces, lanza dados, mueve un dato atípico y saca muestras para ver la estadística en acción.</p></a>' +
      '<a class="col" data-c="coral" href="#/simulacros"><span class="tag">Saber 11</span><h2>Simulacros</h2><p>Preguntas de los capítulos, calificadas al instante, con la explicación de cada opción.</p></a>' +
      '<a class="col" data-c="geo" href="docente/"><span class="tag">Con registro</span><h2>Zona docente</h2><p>Libros con respuestas, presentaciones editables con notas y material de apoyo para el aula.</p></a></div>' +
      '<h2 class="sec">Cómo estudiar</h2><ol class="steps"><li>Lee la unidad en el libro y resuelve los ejemplos.</li><li>Practica con los ejercicios y el cuaderno de Colab.</li><li>Juega con el simulador del tema.</li><li>Haz el simulacro y repasa donde fallaste.</li></ol>';
    buscador($("#q"), $("#res"));
  }
  function indice() {
    var I = [];
    EST.unidades.concat(EST.proyectos).forEach(function (u) {
      I.push({ t: (typeof u.n === "number" ? "Unidad " + u.n : "Proyecto " + u.n.slice(1)) + " · " + u.titulo, s: "Estadística · Tomo " + u.tomo + " · " + u.tema + (u.lugar ? " · " + u.lugar : ""), h: "#/estadistica/tomo-" + u.tomo + "/" + u.n, k: u.tema + " " + (u.lugar || "") });
    });
    GR.forEach(function (g) { Object.keys(AREAS).forEach(function (a) { unitsOf(g, a).forEach(function (u) { I.push({ t: u.title, s: AREAS[a].n + " · " + g + ".°", h: "#/grado-" + g + "/" + a, k: u.files.map(function (f) { return f.l; }).join(" ") }); }); }); });
    SIMS.forEach(function (s) { I.push({ t: "Simulador: " + s.t, s: s.d, h: "#/simulador/" + s.id, k: s.k }); });
    return I;
  }
  function buscador(q, res) {
    var I = indice();
    q.oninput = function () {
      var t = norm(q.value.trim()); res.innerHTML = ""; if (t.length < 2) return;
      var w = t.split(/\s+/), out = I.filter(function (o) { var x = norm(o.t + " " + o.s + " " + o.k); return w.every(function (p) { return x.indexOf(p) > -1; }); });
      res.innerHTML = out.length ? out.slice(0, 30).map(function (o) { return '<div class="hit"><b>' + esc(o.t) + "</b><small>" + esc(o.s) + '</small><a class="btn m" style="--c:var(--eyp)" href="' + o.h + '">Ir</a></div>'; }).join("") : '<div class="empty">No encontré temas con «' + esc(q.value) + "».</div>";
    };
  }

  // ---------- colección Estadística y Probabilidad ----------
  function estadistica() {
    nav("est"); titulo("Estadística y Probabilidad");
    main.innerHTML = '<div class="crumb"><a href="#/">Inicio</a> / Estadística y Probabilidad</div><h1 style="font-size:clamp(28px,5vw,42px)">Estadística y Probabilidad</h1>' +
      '<p style="color:var(--muted);max-width:62ch;font-size:18px">¿Qué nos dicen los datos? Una colección en tres tomos para 6.° a 11.°, construida sobre el pensamiento aleatorio del MEN, Saber 11 y GAISE, con contextos de todas las regiones de Colombia.</p>' +
      '<div class="tomo-cards">' + EST.tomos.map(function (t) {
        var n = EST.unidades.filter(function (u) { return u.tomo === t.n; }).length;
        return '<a class="tcard" href="#/estadistica/tomo-' + t.n + '"><span class="tn">Tomo ' + t.n + " · " + t.grados + "</span><h2>" + esc(t.titulo) + "</h2><p>" + esc(t.desc) + '</p><div class="meta"><span class="pill">' + n + ' unidades</span><span class="pill">1 proyecto</span><span class="pill">' + t.version + "</span></div></a>";
      }).join("") + "</div>" +
      '<h2 class="sec">Qué trae cada unidad</h2><ol class="steps"><li>Situación de inicio en un lugar de Colombia.</li><li>Teoría formal y «en palabras sencillas».</li><li>Ejercicios resueltos y por niveles.</li><li>Laboratorio en Python (Colab) y simulacro tipo Saber.</li></ol>' +
      '<div class="note">Docentes: el libro con respuestas y las presentaciones editables con notas están en la <a href="docente/">zona docente</a>.</div>';
  }
  function tomo(n, foco) {
    var t = EST.tomos.filter(function (x) { return x.n === n; })[0]; if (!t) { location.hash = "#/estadistica"; return; }
    nav("est"); titulo("Tomo " + n + " · " + t.titulo);
    var lista = EST.unidades.filter(function (u) { return u.tomo === n; }).concat(EST.proyectos.filter(function (p) { return p.tomo === n; }));
    var hecho = function (u) { return ls("est:u:" + u.n) === "1"; };
    var completo = t.pdf ? '<button class="btn m" data-ver="' + t.pdf + '" data-n="Tomo ' + n + ' completo">Leer el tomo completo</button><a class="btn" href="' + t.pdf + '" download>Descargar PDF</a>'
      : '<button class="btn m" data-ver="' + t.drive + '" data-n="Tomo ' + n + ' completo">Leer el tomo completo</button><a class="btn" target="_blank" rel="noopener" href="' + down(t.drive) + '">Descargar PDF</a>';
    main.innerHTML = '<div class="crumb"><a href="#/">Inicio</a> / <a href="#/estadistica">Estadística y Probabilidad</a> / Tomo ' + n + "</div>" +
      '<h1 style="font-size:clamp(26px,4.5vw,40px)">Tomo ' + n + " · " + esc(t.titulo) + "</h1>" +
      '<p style="color:var(--muted);max-width:66ch">' + esc(t.desc) + " Grados " + t.grados + ". Edición piloto " + t.version + ".</p>" +
      '<div class="btns" style="--c:var(--eyp);margin:12px 0 4px">' + completo + "</div>" +
      '<div class="prog" style="margin-top:18px"><span id="pl"></span><div class="bar2" aria-hidden="true"><i id="pf"></i></div></div>' +
      '<div class="uc">' + lista.map(function (u) {
        var proy = typeof u.n !== "number", nom = proy ? "Proyecto integrador " + u.n.slice(1) : "Unidad " + u.n, sim = !proy && SIMU[u.n];
        return '<article class="ucard' + (proy ? " proy" : "") + '" id="u-' + u.n + '"><div class="un">' + (proy ? u.n : u.n) + "</div><div><h3>" + esc(u.titulo) + '</h3><div class="sub">' + nom + " · " + esc(u.tema) + (u.lugar ? " · " + esc(u.lugar) : "") + (u.grado ? " · " + u.grado : "") + "</div>" +
          '<div class="btns"><button class="btn m" data-ver="' + u.libro + '" data-n="' + esc(nom + " · " + u.titulo) + '">Leer el capítulo</button>' +
          '<button class="btn" data-ver="' + u.pres + '" data-n="' + esc("Presentación · " + nom) + '">Presentación</button>' +
          '<a class="btn" target="_blank" rel="noopener" href="' + colab(u.colab) + '">Abrir en Colab</a>' +
          (sim ? '<a class="btn" href="#/simulacro/' + u.n + '">Simulacro</a>' : "") +
          '<a class="btn" target="_blank" rel="noopener" href="' + down(u.libro) + '">Descargar</a>' +
          '<label class="btn" style="display:inline-flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" data-u="' + u.n + '"' + (hecho(u) ? " checked" : "") + ' style="accent-color:var(--ok)"> Estudiada</label></div></div></article>';
      }).join("") + "</div>";
    function prog() { var k = lista.filter(hecho).length; $("#pl").textContent = k + " de " + lista.length + " estudiadas"; $("#pf").style.width = (100 * k / lista.length) + "%"; }
    $$("[data-u]").forEach(function (c) { c.onchange = function () { ls("est:u:" + c.dataset.u, c.checked ? "1" : null); prog(); }; });
    prog();
    if (foco) { var el = document.getElementById("u-" + foco); if (el) { setTimeout(function () { el.scrollIntoView({ block: "center" }); el.style.outline = "3px solid var(--eyp)"; }, 50); } }
  }

  // ---------- material por grado (colección existente) ----------
  var key = function (g, a, u) { return "mat:" + g + ":" + a + ":" + u; };
  function btns(f) { var o = ""; if (f.pdf) o += '<button class="btn m" data-ver="' + f.pdf + '" data-n="' + esc(f.l) + '">Abrir PDF</button><a class="btn" target="_blank" rel="noopener" href="' + down(f.pdf) + '">Descargar</a>'; if (f.docx) o += '<a class="btn" target="_blank" rel="noopener" href="' + down(f.docx) + '">Word</a>'; return o; }
  function grados() {
    nav("gr"); titulo("Material por grado");
    main.innerHTML = '<div class="crumb"><a href="#/">Inicio</a> / Por grado</div><h1 style="font-size:clamp(28px,5vw,42px)">Material por grado</h1><p style="color:var(--muted);max-width:60ch">Guías, laboratorios, bancos de ejercicios, simulacros y tomos completos de Matemáticas, Estadística y Geometría. Elige tu grado.</p>' +
      '<div class="grades" style="margin-top:18px">' + GR.map(function (g) { var c = Object.keys(AREAS).map(function (a) { return '<i style="--c:var(--' + a + ')" title="' + AREAS[a].n + '"></i>'; }).join(""); var n = 0; Object.keys(AREAS).forEach(function (a) { n += unitsOf(g, a).length; }); return '<a class="gcard" href="#/grado-' + g + '/mat"><span class="n">' + g + ".°</span><small>" + n + ' unidades</small><div class="dots">' + c + "</div></a>"; }).join("") + "</div>" +
      '<div class="areas">' + Object.keys(AREAS).map(function (a) { var n = 0; GR.forEach(function (g) { n += unitsOf(g, a).length; }); return '<a class="area" data-a="' + a + '" href="#/grado-6/' + a + '"><h2>' + AREAS[a].n + "</h2><p>" + AREAS[a].d + "</p><b>" + n + "</b><small>unidades y guías</small></a>"; }).join("") + "</div>";
  }
  function grade(g, a) {
    if (!DATA[g]) { location.hash = "#/grados"; return; }
    if (!AREAS[a]) a = "mat";
    nav("gr"); titulo(g + ".° · " + AREAS[a].n);
    main.innerHTML = '<div class="crumb"><a href="#/">Inicio</a> / <a href="#/grados">Por grado</a> / ' + g + '.°</div><div class="gh" style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between"><h1>Grado ' + g + '.°</h1><nav class="btns" aria-label="Otros grados" style="--c:var(--geo)">' +
      GR.map(function (x) { return '<a class="btn' + (x === g ? " m" : "") + '" href="#/grado-' + x + "/" + a + '">' + x + ".°</a>"; }).join("") + "</nav></div>" +
      '<div class="tabs" role="tablist">' + Object.keys(AREAS).map(function (k) { return '<button class="tab" role="tab" data-a="' + k + '" aria-selected="' + (k === a) + '" type="button" data-go="' + k + '">' + AREAS[k].n + "</button>"; }).join("") + '</div><div class="panel" data-a="' + a + '" id="panel"></div>';
    $$("[data-go]").forEach(function (b) { b.onclick = function () { location.hash = "#/grado-" + g + "/" + b.dataset.go; }; });
    panel(g, a);
  }
  function panel(g, a) {
    var e = DATA[g][a], el = $("#panel"), all = e.units.concat(e.sims);
    e.sims.forEach(function (s) { s.sim = 1; });
    var h = '<div class="prog"><span id="pl"></span><div class="bar2" aria-hidden="true"><i id="pf"></i></div><button class="linkb" id="rs" type="button">Reiniciar avance</button></div>';
    if (e.tomos.length) h += '<div class="grp">Tomo completo</div><div class="tomos">' + e.tomos.map(function (t) { return '<div class="tomo"><h3>' + esc(t.n) + '</h3><div class="btns">' + btns(t) + "</div></div>"; }).join("") + "</div>";
    function ul(list, title) {
      if (!list.length) return "";
      return '<div class="grp">' + title + '</div><div class="units">' + list.map(function (u) {
        var id = key(g, a, (u.sim ? "s" : "u") + u.n + u.title), d = ls(id) === "1";
        return '<div class="unit' + (d ? " done" : "") + '" data-id="' + esc(id) + '"><div class="uhead"><input type="checkbox" aria-label="Marcar como terminada: ' + esc(u.title) + '"' + (d ? " checked" : "") + '><span class="num">' + (u.sim ? "★" : (u.n < 10 ? "0" : "") + u.n) + '</span><button class="t" type="button" aria-expanded="false">' + esc(u.title) + '</button><span class="cnt">' + u.files.length + " archivo" + (u.files.length > 1 ? "s" : "") + '</span><span class="chev" aria-hidden="true">›</span></div><div class="ubody">' + u.files.map(function (f) { return '<div class="frow"><span>' + esc(f.l) + "</span>" + btns(f) + "</div>"; }).join("") + "</div></div>";
      }).join("") + "</div>";
    }
    h += ul(e.units, a === "geo" ? "Guías y banco de ejercicios" : "Unidades") + ul(e.sims, "Simulacros");
    if (!all.length && !e.tomos.length) h += '<div class="empty">Aún no hay materiales para este grado.</div>';
    el.innerHTML = h;
    function prog() { var n = 0; all.forEach(function (u) { if (ls(key(g, a, (u.sim ? "s" : "u") + u.n + u.title)) === "1") n++; }); $("#pl").textContent = n + " de " + all.length + " terminadas"; $("#pf").style.width = (all.length ? 100 * n / all.length : 0) + "%"; }
    prog();
    $$(".unit", el).forEach(function (u) {
      var tog = function () { var o = u.classList.toggle("open"); $("button.t", u).setAttribute("aria-expanded", o); };
      $("button.t", u).onclick = tog; $(".chev", u).onclick = tog;
      $("input", u).onchange = function (ev) { ls(u.dataset.id, ev.target.checked ? "1" : null); u.classList.toggle("done", ev.target.checked); prog(); };
    });
    $("#rs").onclick = function () { all.forEach(function (u) { ls(key(g, a, (u.sim ? "s" : "u") + u.n + u.title), null); }); panel(g, a); };
  }

  // ---------- simuladores ----------
  var SIMS = [
    { id: "ruleta", t: "La ley de los grandes números", d: "Gira una ruleta muchas veces y mira cómo la frecuencia relativa se acerca a la probabilidad.", k: "probabilidad frecuencia relativa laplace ruleta azar", u: "Unidad 3" },
    { id: "dados", t: "La suma de dos dados", d: "¿Por qué el 7 sale más que el 2? Lanza dos dados miles de veces y compara con la teoría.", k: "dados suma probabilidad espacio muestral conteo", u: "Unidades 6 y 9" },
    { id: "medidas", t: "Media, mediana y moda", d: "Mueve un dato atípico y mira cuál medida se deja jalar y cuál no.", k: "media mediana moda atipico tendencia central rango", u: "Unidades 4 y 14" },
    { id: "muestras", t: "¿Qué nos dice una muestra?", d: "Saca muchas muestras de una población y mira cómo se reparten sus promedios.", k: "muestra muestreo distribucion muestral promedio variabilidad", u: "Unidades 12 y 13" },
  ];
  function simuladores() {
    nav("sim"); titulo("Simuladores");
    main.innerHTML = '<div class="crumb"><a href="#/">Inicio</a> / Simuladores</div><h1 style="font-size:clamp(28px,5vw,42px)">Simuladores</h1><p style="color:var(--muted);max-width:60ch">Experimentos que tardarían horas con dados y monedas, en segundos. Funcionan sin internet una vez cargada la página.</p>' +
      '<div class="simgrid" style="margin-top:16px">' + SIMS.map(function (s) { return '<a class="col" data-c="amb" href="#/simulador/' + s.id + '"><span class="tag">' + s.u + "</span><h2>" + s.t + "</h2><p>" + s.d + "</p></a>"; }).join("") + "</div>";
  }
  function simulador(id) {
    var s = SIMS.filter(function (x) { return x.id === id; })[0]; if (!s) { location.hash = "#/simuladores"; return; }
    nav("sim"); titulo(s.t);
    main.innerHTML = '<div class="crumb"><a href="#/">Inicio</a> / <a href="#/simuladores">Simuladores</a> / ' + s.t + '</div><section class="sim" id="sim"></section>';
    window.Simuladores[id]($("#sim"));
  }

  // ---------- simulacros ----------
  function simulacros() {
    nav("sq"); titulo("Simulacros tipo Saber");
    var u = Object.keys(SIMU).map(Number).sort(function (a, b) { return a - b; });
    var unidad = function (n) { return EST.unidades.filter(function (x) { return x.n === n; })[0]; };
    main.innerHTML = '<div class="crumb"><a href="#/">Inicio</a> / Simulacros</div><h1 style="font-size:clamp(28px,5vw,42px)">Simulacros tipo Saber</h1>' +
      '<p style="color:var(--muted);max-width:62ch">Preguntas de selección múltiple tomadas de los capítulos del libro. Cada una indica la competencia que evalúa y, al calificar, explica por qué cada opción es correcta o no.</p>' +
      '<div class="cols"><a class="col" data-c="coral" href="#/simulacro/mixto"><span class="tag">10 preguntas al azar</span><h2>Simulacro mixto</h2><p>Mezcla preguntas de todas las unidades. Cada intento es distinto.</p></a>' +
      u.map(function (n) { var x = unidad(n), best = ls("sq:best:" + n); return '<a class="col" data-c="eyp" href="#/simulacro/' + n + '"><span class="tag">Unidad ' + n + " · " + SIMU[n].length + " preguntas</span><h2>" + esc(x.titulo) + "</h2><p>" + esc(x.tema) + (best ? " · Tu mejor puntaje: " + best : "") + "</p></a>"; }).join("") + "</div>";
  }
  function simulacro(id) {
    var qs, nombre;
    if (id === "mixto") {
      var all = []; Object.keys(SIMU).forEach(function (k) { SIMU[k].forEach(function (q) { all.push(Object.assign({ u: k }, q)); }); });
      for (var i = all.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = all[i]; all[i] = all[j]; all[j] = t; }
      qs = all.slice(0, 10); nombre = "Simulacro mixto";
    } else {
      if (!SIMU[id]) { location.hash = "#/simulacros"; return; }
      qs = SIMU[id].map(function (q) { return Object.assign({ u: id }, q); });
      nombre = "Unidad " + id + " · " + EST.unidades.filter(function (x) { return x.n === +id; })[0].titulo;
    }
    nav("sq"); titulo(nombre);
    var L = ["A", "B", "C", "D"];
    main.innerHTML = '<div class="crumb"><a href="#/">Inicio</a> / <a href="#/simulacros">Simulacros</a> / ' + esc(nombre) + '</div><h1 style="font-size:clamp(24px,4vw,34px)">' + esc(nombre) + "</h1>" +
      '<p style="color:var(--muted)">Elige una opción en cada pregunta y pulsa «Calificar».</p><div class="quiz">' +
      qs.map(function (q, i) {
        return '<div class="q" data-i="' + i + '"><div class="qh"><b>Pregunta ' + (i + 1) + '</b><span class="tag">' + (COMP[q.c] || "") + "</span>" + (id === "mixto" ? '<span class="tag">Unidad ' + q.u + "</span>" : "") + "</div>" + q.s +
          '<div class="opts" role="radiogroup">' + q.o.map(function (o, k) { return '<label class="opt"><input type="radio" name="q' + i + '" value="' + k + '"><span><b>' + L[k] + ".</b> " + o + "</span></label>"; }).join("") + '</div><div class="expl">' + q.e + "</div></div>";
      }).join("") + '</div><div class="score" style="margin-top:16px"><span id="sc">Sin calificar</span><span class="btns" style="--c:var(--eyp)"><button class="btn m" id="cal" type="button">Calificar</button><button class="btn" id="otra" type="button">Intentar de nuevo</button></span></div>';
    $("#cal").onclick = function () {
      var ok = 0, por = {};
      qs.forEach(function (q, i) {
        var box = $('.q[data-i="' + i + '"]'), sel = $('input[name="q' + i + '"]:checked', box);
        por[q.c] = por[q.c] || [0, 0]; por[q.c][1]++;
        $$(".opt", box).forEach(function (l, k) { l.classList.toggle("ok", k === q.k); l.classList.toggle("no", sel && +sel.value === k && k !== q.k); });
        if (sel && +sel.value === q.k) { ok++; por[q.c][0]++; }
        box.classList.add("done");
      });
      var txt = "<b>" + ok + " de " + qs.length + "</b> correctas · " + Object.keys(por).map(function (c) { return (COMP[c] || c).split(" ")[0] + ": " + por[c][0] + "/" + por[c][1]; }).join(" · ");
      $("#sc").innerHTML = txt;
      if (id !== "mixto") { var b = +(ls("sq:best:" + id) || "0").split("/")[0]; if (ok >= b) ls("sq:best:" + id, ok + "/" + qs.length); }
      $("#sc").scrollIntoView({ block: "nearest" });
    };
    $("#otra").onclick = function () { simulacro(id); window.scrollTo(0, 0); };
  }

  // ---------- acerca ----------
  function acerca() {
    nav(""); titulo("Acerca");
    main.innerHTML = '<div class="crumb"><a href="#/">Inicio</a> / Acerca</div><div class="legal" style="max-width:720px"><h1 style="font-size:clamp(28px,5vw,40px)">Acerca de este sitio</h1>' +
      "<p>Material de matemáticas y estadística para el bachillerato colombiano, escrito por <b>César Barahona</b>, ingeniero en Telecomunicaciones, especialista en Gestión de Proyectos y magíster en Sistemas Computacionales, docente de la IED Puerto Libre (Puerto Salgar) y de la Universidad de Caldas.</p>" +
      "<p>El libro <i>Estadística y Probabilidad. ¿Qué nos dicen los datos?</i> se pilotea en la IED Puerto Libre. El material del estudiante se publica con licencia <a href=\"https://creativecommons.org/licenses/by/4.0/deed.es\" target=\"_blank\" rel=\"noopener\">Creative Commons Atribución 4.0 (CC BY 4.0)</a>: puedes compartirlo y adaptarlo citando al autor.</p>" +
      '<p>El material del docente está en la <a href="docente/">zona docente</a>, con registro y aprobación. Lee la <a href="privacidad.html">política de tratamiento de datos</a>.</p>' +
      "<p>Este sitio funciona también sin conexión: puedes instalarlo en el celular desde el menú del navegador («Agregar a la pantalla de inicio»).</p></div>";
  }

  // ---------- rutas ----------
  function route() {
    var h = location.hash, m;
    if ((m = h.match(/^#\/grado-(\d+)(?:\/(\w+))?/))) grade(m[1], m[2] || "mat");
    else if (h === "#/grados") grados();
    else if ((m = h.match(/^#\/estadistica\/tomo-(\d)(?:\/(\w+))?/))) tomo(+m[1], m[2]);
    else if (h.indexOf("#/estadistica") === 0) estadistica();
    else if ((m = h.match(/^#\/simulador\/(\w+)/))) simulador(m[1]);
    else if (h === "#/simuladores") simuladores();
    else if ((m = h.match(/^#\/simulacro\/(\w+)/))) simulacro(m[1]);
    else if (h === "#/simulacros") simulacros();
    else if (h === "#/acerca") acerca();
    else home();
    if (!/^#\/estadistica\/tomo-\d\/\w+/.test(h)) window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
  window.addEventListener("hashchange", route);
  var th = $("#theme");
  var cur = ls("mat:theme"); if (cur) document.documentElement.setAttribute("data-theme", cur);
  th.onclick = function () { var d = document.documentElement, dark = d.getAttribute("data-theme") ? d.getAttribute("data-theme") === "dark" : matchMedia("(prefers-color-scheme:dark)").matches; var n = dark ? "light" : "dark"; d.setAttribute("data-theme", n); ls("mat:theme", n); };
  route();

  // ---------- sin conexión (PWA) ----------
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(function () {});
  function red() { var o = $("#offline"); if (navigator.onLine) { if (o) o.remove(); } else if (!o) { var d = document.createElement("div"); d.id = "offline"; d.className = "offline"; d.textContent = "Sin conexión: los libros de Drive no abrirán, pero los simuladores sí."; document.body.appendChild(d); } }
  window.addEventListener("online", red); window.addEventListener("offline", red); red();
})();
