// Simuladores interactivos (SVG, sin librerías). Cada uno recibe el contenedor donde se dibuja.
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var fmt = function (x, d) { return Number(x).toLocaleString("es-CO", { maximumFractionDigits: d == null ? 2 : d, minimumFractionDigits: 0 }); };
  function el(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function txt(parent, x, y, s, attrs) { var t = el("text", Object.assign({ x: x, y: y }, attrs || {}), parent); t.textContent = s; return t; }
  function lienzo(box, w, h, etiqueta) {
    var s = el("svg", { viewBox: "0 0 " + w + " " + h, class: "chart", role: "img", "aria-label": etiqueta });
    box.appendChild(s); return s;
  }
  // Ejes con marcas «bonitas» en y
  function ejes(s, o) {
    var g = el("g", {}, s), W = o.w, H = o.h, L = o.l, B = o.b, T = o.t, R = o.r;
    var paso = o.paso, ymax = o.ymax;
    for (var v = 0; v <= ymax + 1e-9; v += paso) {
      var y = H - B - (v / ymax) * (H - B - T);
      el("line", { x1: L, x2: W - R, y1: y, y2: y, style: "stroke:var(--line);stroke-width:1" }, g);
      txt(g, L - 6, y + 4, o.fy ? o.fy(v) : fmt(v), { "text-anchor": "end" });
    }
    el("line", { x1: L, x2: W - R, y1: H - B, y2: H - B, style: "stroke:var(--muted);stroke-width:1" }, g);
    if (o.ylab) txt(g, 12, T - 6, o.ylab, { "text-anchor": "start" });
    if (o.xlab) txt(g, (L + W - R) / 2, H - 4, o.xlab, { "text-anchor": "middle" });
    return g;
  }
  function ancho(c) { return Math.max(340, Math.min(640, Math.round((c.clientWidth || 640)))); }
  function pasoBonito(max, n) { var raw = max / (n || 5), p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }
  function lectura(box, items) { box.innerHTML = items.map(function (i) { return "<div><small>" + i[0] + "</small><b" + (i[2] ? ' style="color:' + i[2] + '"' : "") + ">" + i[1] + "</b></div>"; }).join(""); }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function boton(txt, extra) { return '<button class="btn' + (extra || "") + '" type="button">' + txt + "</button>"; }

  // ===================== 1. Ley de los grandes números (ruleta) =====================
  function ruleta(box) {
    box.innerHTML = '<h2>La ley de los grandes números</h2><p class="lead">Una ruleta tiene sectores iguales y algunos dan premio. La regla de Laplace dice que la probabilidad de premio es <b>favorables ÷ total</b>. Gírala muchas veces: la <b>frecuencia relativa</b> se acerca a esa probabilidad, aunque nunca de forma exacta.</p>' +
      '<div class="ctrls"><label>Sectores en total<input type="range" id="k" min="2" max="12" value="8"></label><label>Sectores con premio<input type="range" id="m" min="1" max="7" value="2"></label>' +
      '<span class="btns" style="--c:var(--eyp)">' + boton("Girar 1", " m") + boton("Girar 10") + boton("Girar 100") + boton("Girar 1.000") + boton("Reiniciar") + "</span></div>" +
      '<div style="display:grid;grid-template-columns:minmax(150px,220px) 1fr;gap:14px;align-items:center" class="rg"><div id="rueda"></div><div id="graf"></div></div><div class="read" id="rd"></div>' +
      '<style>@media(max-width:620px){.rg{grid-template-columns:1fr!important}#rueda{max-width:200px;margin:auto}}</style>';
    var k = box.querySelector("#k"), m = box.querySelector("#m"), n = 0, f = 0, hist = [], ang = 0, prev = 0;
    function rueda(ult) {
      var c = box.querySelector("#rueda"); c.innerHTML = "";
      var s = el("svg", { viewBox: "-110 -118 220 230", width: "100%", role: "img", "aria-label": "Ruleta con " + k.value + " sectores, " + m.value + " con premio" }, c);
      var g = el("g", { style: "transition:transform .7s cubic-bezier(.2,.8,.2,1);transform:rotate(" + prev + "deg)" }, s), K = +k.value, M = +m.value;
      requestAnimationFrame(function () { requestAnimationFrame(function () { g.style.transform = "rotate(" + ang + "deg)"; }); });
      for (var i = 0; i < K; i++) {
        var a0 = 2 * Math.PI * i / K - Math.PI / 2, a1 = 2 * Math.PI * (i + 1) / K - Math.PI / 2;
        var d = "M0 0 L" + 100 * Math.cos(a0) + " " + 100 * Math.sin(a0) + " A100 100 0 0 1 " + 100 * Math.cos(a1) + " " + 100 * Math.sin(a1) + "Z";
        el("path", { d: d, style: "fill:" + (i < M ? "var(--amb)" : "var(--eyp-soft)") + ";stroke:var(--surface);stroke-width:3" }, g);
        if (i < M) { var am = (a0 + a1) / 2; txt(g, 62 * Math.cos(am), 62 * Math.sin(am) + 5, "★", { "text-anchor": "middle", style: "fill:#412402;font-size:16px" }); }
      }
      el("circle", { r: 9, style: "fill:var(--ink)" }, s);
      el("path", { d: "M-9 -114 L9 -114 L0 -94Z", style: "fill:var(--coral)" }, s);
      if (ult != null) txt(s, 0, 108, ult ? "¡Premio!" : "Sin premio", { "text-anchor": "middle", style: "font:700 14px var(--f-b);fill:" + (ult ? "var(--amb)" : "var(--muted)") });
    }
    function graf() {
      var c = box.querySelector("#graf"); c.innerHTML = "";
      var W = ancho(c), H = 300, L = 46, R = 14, T = 22, B = 34, p = +m.value / +k.value;
      var s = lienzo(c, W, H, "Frecuencia relativa de premio según el número de giros");
      ejes(s, { w: W, h: H, l: L, r: R, t: T, b: B, ymax: 1, paso: 0.25, ylab: "Frecuencia relativa", xlab: "Número de giros" + (n ? " (hasta " + fmt(n, 0) + ")" : "") });
      var X = function (i) { return L + (W - L - R) * (n <= 1 ? 0 : (i - 1) / (n - 1)); }, Y = function (v) { return H - B - v * (H - T - B); };
      var yp = Y(p);
      el("line", { x1: L, x2: W - R, y1: yp, y2: yp, style: "stroke:var(--bad);stroke-width:2;stroke-dasharray:6 5" }, s);
      txt(s, W - R - 4, yp - 6, "probabilidad = " + fmt(p, 3), { "text-anchor": "end", class: "val", style: "fill:var(--bad)" });
      if (hist.length > 1) {
        var paso = Math.max(1, Math.floor(hist.length / 600)), pts = [];
        for (var i = 0; i < hist.length; i += paso) pts.push(X(i + 1).toFixed(1) + "," + Y(hist[i]).toFixed(1));
        pts.push(X(hist.length).toFixed(1) + "," + Y(hist[hist.length - 1]).toFixed(1));
        el("polyline", { points: pts.join(" "), style: "fill:none;stroke:var(--eyp);stroke-width:2.5;stroke-linejoin:round" }, s);
      } else txt(s, W / 2, H / 2, "Pulsa «Girar» para empezar", { "text-anchor": "middle" });
      var p2 = n ? f / n : 0;
      lectura(box.querySelector("#rd"), [["Giros", fmt(n, 0)], ["Con premio", fmt(f, 0)], ["Frecuencia relativa", n ? fmt(p2, 3) : "—", "var(--eyp)"], ["Probabilidad (Laplace)", m.value + "/" + k.value + " = " + fmt(p, 3), "var(--bad)"], ["Diferencia", n ? fmt(Math.abs(p2 - p), 3) : "—"]]);
    }
    function girar(v) {
      var p = +m.value / +k.value, ult = null;
      for (var i = 0; i < v; i++) { ult = Math.random() < p; n++; if (ult) f++; hist.push(f / n); }
      var K = +k.value, sector = ult ? Math.floor(Math.random() * +m.value) : +m.value + Math.floor(Math.random() * (K - +m.value));
      prev = ang; ang = 360 * (Math.floor(ang / 360) + 2) + (360 - (sector + 0.5) * 360 / K);
      rueda(v === 1 ? ult : null); graf();
    }
    function reset() { n = 0; f = 0; hist = []; prev = ang; m.max = +k.value - 1; if (+m.value > +m.max) m.value = m.max; rueda(); graf(); }
    var bs = box.querySelectorAll(".ctrls .btn");
    bs[0].onclick = function () { girar(1); }; bs[1].onclick = function () { girar(10); }; bs[2].onclick = function () { girar(100); }; bs[3].onclick = function () { girar(1000); }; bs[4].onclick = reset;
    k.oninput = reset; m.oninput = reset; reset(); box.__redibujar = graf;
  }

  // ===================== 2. Suma de dos dados =====================
  function dados(box) {
    box.innerHTML = '<h2>La suma de dos dados</h2><p class="lead">Hay 36 resultados igual de probables al lanzar dos dados, pero las sumas no lo son: el 7 se forma de 6 maneras y el 2 de una sola. Lanza muchas veces y compara las barras (lo que pasó) con los puntos rojos (lo que dice la teoría).</p>' +
      '<div class="ctrls"><span class="btns" style="--c:var(--eyp)">' + boton("Lanzar 1", " m") + boton("Lanzar 100") + boton("Lanzar 1.000") + boton("Lanzar 10.000") + boton("Reiniciar") + '</span><span id="ult" style="font:600 20px var(--f-d)"></span></div><div id="graf"></div><div class="read" id="rd"></div>';
    var c = new Array(13).fill(0), n = 0, ult = "";
    var teo = function (s) { return (6 - Math.abs(s - 7)) / 36; };
    var CARAS = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
    function graf() {
      var g = box.querySelector("#graf"); g.innerHTML = "";
      var W = ancho(g), H = 300, L = 46, R = 10, T = 22, B = 36, ymax = 0.2;
      for (var s0 = 2; s0 <= 12; s0++) if (n && c[s0] / n > ymax) ymax = Math.ceil(c[s0] / n * 20) / 20;
      var s = lienzo(g, W, H, "Frecuencia relativa de cada suma frente a la probabilidad teórica");
      ejes(s, { w: W, h: H, l: L, r: R, t: T, b: B, ymax: ymax, paso: 0.05, ylab: "Frecuencia relativa", xlab: "Suma de los dos dados" });
      var bw = (W - L - R) / 11, Y = function (v) { return H - B - v / ymax * (H - T - B); };
      for (var s1 = 2; s1 <= 12; s1++) {
        var x = L + (s1 - 2) * bw, fr = n ? c[s1] / n : 0;
        if (fr > 0) el("rect", { x: x + bw * 0.15, y: Y(fr), width: bw * 0.7, height: H - B - Y(fr), rx: 4, style: "fill:" + (s1 === 7 ? "var(--amb)" : "var(--eyp)") }, s);
        el("circle", { cx: x + bw / 2, cy: Y(teo(s1)), r: 5, style: "fill:var(--bad);stroke:var(--surface);stroke-width:2" }, s);
        txt(s, x + bw / 2, H - B + 16, String(s1), { "text-anchor": "middle" });
      }
      var mx = 2; for (var s2 = 3; s2 <= 12; s2++) if (c[s2] > c[mx]) mx = s2;
      lectura(box.querySelector("#rd"), [["Lanzamientos", fmt(n, 0)], ["Suma más frecuente", n ? String(mx) : "—"], ["Frecuencia del 7", n ? fmt(c[7] / n, 3) : "—", "var(--amb)"], ["Probabilidad del 7", "6/36 = " + fmt(6 / 36, 3), "var(--bad)"], ["Frecuencia del 2", n ? fmt(c[2] / n, 3) : "—"], ["Probabilidad del 2", "1/36 = " + fmt(1 / 36, 3), "var(--bad)"]]);
      box.querySelector("#ult").textContent = ult;
    }
    function lanzar(v) {
      for (var i = 0; i < v; i++) { var a = 1 + Math.floor(Math.random() * 6), b = 1 + Math.floor(Math.random() * 6); c[a + b]++; n++; if (v === 1) ult = CARAS[a] + " " + CARAS[b] + "  →  " + (a + b); }
      if (v > 1) ult = ""; graf();
    }
    var bs = box.querySelectorAll(".ctrls .btn");
    bs[0].onclick = function () { lanzar(1); }; bs[1].onclick = function () { lanzar(100); }; bs[2].onclick = function () { lanzar(1000); }; bs[3].onclick = function () { lanzar(10000); };
    bs[4].onclick = function () { c = new Array(13).fill(0); n = 0; ult = ""; graf(); };
    graf(); box.__redibujar = graf;
  }

  // ===================== 3. Media, mediana y moda =====================
  function medidas(box) {
    box.innerHTML = '<h2>Media, mediana y moda</h2><p class="lead">Los puntos de Camila en 7 partidos de baloncesto. Mueve el último dato con el deslizador o escribe tus propios datos: mira cuál medida se deja «jalar» por un dato atípico y cuál se queda con los valores típicos.</p>' +
      '<div class="ctrls"><label style="flex:1;min-width:240px">Datos (separados por coma o espacio)<input id="d" type="text" value="8, 12, 10, 6, 12, 15, 7" style="border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:8px;padding:8px 10px;font:400 16px var(--f-b);width:100%"></label>' +
      '<label>Mueve el último dato<input type="range" id="sl" min="0" max="60" value="7"></label></div><div id="graf"></div><div class="read" id="rd"></div><p id="msg" style="color:var(--muted);margin-top:10px"></p>';
    var inp = box.querySelector("#d"), sl = box.querySelector("#sl");
    function leer() { var t = inp.value.trim(); return (/[;\s]/.test(t) ? t.split(/\s*;\s*|\s*,\s+|\s+/) : t.split(",")).map(function (x) { return parseFloat(x.replace(",", ".")); }).filter(function (x) { return isFinite(x); }); }
    function stats(a) {
      var n = a.length, o = a.slice().sort(function (x, y) { return x - y; }), sum = o.reduce(function (s, x) { return s + x; }, 0);
      var med = n % 2 ? o[(n - 1) / 2] : (o[n / 2 - 1] + o[n / 2]) / 2, cnt = {}, mx = 0;
      o.forEach(function (x) { cnt[x] = (cnt[x] || 0) + 1; if (cnt[x] > mx) mx = cnt[x]; });
      var modas = mx > 1 ? Object.keys(cnt).filter(function (k) { return cnt[k] === mx; }).map(Number) : [];
      return { n: n, media: sum / n, mediana: med, modas: modas, min: o[0], max: o[n - 1], o: o };
    }
    function graf() {
      var a = leer(), g = box.querySelector("#graf"); g.innerHTML = "";
      if (a.length < 2) { g.innerHTML = '<div class="note warn">Escribe al menos dos números.</div>'; box.querySelector("#rd").innerHTML = ""; return; }
      var st = stats(a), W = ancho(g), H = 230, L = 24, R = 24, lo = Math.min(0, st.min), hi = Math.max(st.max, 10);
      var pad = (hi - lo) * 0.05; lo -= pad; hi += pad;
      var X = function (v) { return L + (v - lo) / (hi - lo) * (W - L - R); }, base = 150;
      var s = lienzo(g, W, H, "Diagrama de puntos con la media, la mediana y la moda");
      el("line", { x1: L, x2: W - R, y1: base, y2: base, style: "stroke:var(--muted)" }, s);
      var pt = pasoBonito(hi - lo, 8);
      for (var v = Math.ceil(lo / pt) * pt; v <= hi; v += pt) { el("line", { x1: X(v), x2: X(v), y1: base, y2: base + 5, style: "stroke:var(--muted)" }, s); txt(s, X(v), base + 20, fmt(Math.abs(v) < 1e-9 ? 0 : v), { "text-anchor": "middle" }); }
      var apil = {};
      st.o.forEach(function (x) { apil[x] = (apil[x] || 0) + 1; el("circle", { cx: X(x), cy: base - 10 - (apil[x] - 1) * 16, r: 7, style: "fill:var(--eyp);opacity:.85" }, s); });
      function marca(v, color, nombre, fila) {
        el("line", { x1: X(v), x2: X(v), y1: 30, y2: base, style: "stroke:" + color + ";stroke-width:2.5;stroke-dasharray:" + (fila ? "6 4" : "0") }, s);
        txt(s, X(v), 18 + fila * 0, nombre + " " + fmt(v), { "text-anchor": X(v) > W - 110 ? "end" : X(v) < 110 ? "start" : "middle", class: "val", style: "fill:" + color, transform: "translate(0," + fila * 14 + ")" });
      }
      marca(st.media, "var(--bad)", "media", 0); marca(st.mediana, "var(--amb)", "mediana", 1);
      st.modas.forEach(function (mo) { el("path", { d: "M" + (X(mo) - 6) + " " + (base + 32) + " l6 -9 l6 9z", style: "fill:var(--ok)" }, s); });
      txt(s, W - R, H - 6, st.modas.length ? "▲ moda" : "sin moda", { "text-anchor": "end", style: "fill:var(--ok);font-weight:700" });
      lectura(box.querySelector("#rd"), [["Datos (n)", st.n], ["Media", fmt(st.media), "var(--bad)"], ["Mediana", fmt(st.mediana), "var(--amb)"], ["Moda", st.modas.length ? st.modas.map(fmt).join(" y ") : "no hay", "var(--ok)"], ["Rango", fmt(st.max - st.min)]]);
      var dif = Math.abs(st.media - st.mediana), rel = dif / ((st.max - st.min) || 1);
      box.querySelector("#msg").textContent = rel > 0.15 ? "La media se alejó " + fmt(dif) + " de la mediana: hay un dato que la jala. Aquí la mediana describe mejor un valor típico." : "La media y la mediana están cerca: los datos no tienen un valor que los jale con fuerza.";
    }
    inp.oninput = function () { var a = leer(); if (a.length) sl.value = Math.max(0, Math.min(60, a[a.length - 1])); graf(); };
    sl.oninput = function () { var a = leer(); if (!a.length) return; a[a.length - 1] = +sl.value; inp.value = a.map(function (x) { return fmt(x); }).join("; "); graf(); };
    graf(); box.__redibujar = graf;
  }

  // ===================== 4. Distribución de las medias muestrales =====================
  function muestras(box) {
    box.innerHTML = '<h2>¿Qué nos dice una muestra?</h2><p class="lead">Una población de 2.000 estudiantes con los minutos que tardan en llegar al colegio (datos simulados, con unos pocos que tardan mucho). Saca muestras al azar y mira cómo se reparten sus promedios: se agrupan alrededor del promedio real y se juntan más cuando la muestra es más grande.</p>' +
      '<div class="ctrls"><label>Tamaño de la muestra: <span id="nv">10</span><input type="range" id="n" min="2" max="100" value="10"></label><span class="btns" style="--c:var(--eyp)">' + boton("1 muestra", " m") + boton("100 muestras") + boton("1.000 muestras") + boton("Reiniciar") + '</span></div><div id="pob"></div><div id="graf" style="margin-top:10px"></div><div class="read" id="rd"></div>';
    var r = rng(2026), POB = [];
    for (var i = 0; i < 2000; i++) { var u = r(), v = 5 + Math.round(-14 * Math.log(1 - u * 0.985)); POB.push(Math.min(v, 75)); }
    var mu = POB.reduce(function (s, x) { return s + x; }, 0) / POB.length;
    var nI = box.querySelector("#n"), medias = [], ult = null;
    function hist(cont, datos, opt) {
      cont.innerHTML = "";
      var W = ancho(cont), H = opt.h, L = 46, R = 10, T = 22, B = 34, lo = opt.lo, hi = opt.hi, k = opt.k, bw = (hi - lo) / k, c = new Array(k).fill(0);
      datos.forEach(function (x) { var j = Math.min(k - 1, Math.max(0, Math.floor((x - lo) / bw))); c[j]++; });
      var mx = Math.max.apply(null, c.concat([1])), paso = pasoBonito(mx, 4), ymax = Math.ceil(mx / paso) * paso;
      var s = lienzo(cont, W, H, opt.aria);
      ejes(s, { w: W, h: H, l: L, r: R, t: T, b: B, ymax: ymax, paso: paso, ylab: opt.ylab, xlab: opt.xlab, fy: function (v) { return fmt(v, 0); } });
      var X = function (v) { return L + (v - lo) / (hi - lo) * (W - L - R); }, Y = function (v) { return H - B - v / ymax * (H - T - B); };
      c.forEach(function (f, j) { if (f) el("rect", { x: X(lo + j * bw) + 1, y: Y(f), width: Math.max(1, X(lo + (j + 1) * bw) - X(lo + j * bw) - 2), height: H - B - Y(f), rx: 2, style: "fill:" + opt.color }, s); });
      for (var t = lo; t <= hi; t += opt.tick) txt(s, X(t), H - B + 15, fmt(t, 0), { "text-anchor": "middle" });
      el("line", { x1: X(mu), x2: X(mu), y1: T - 4, y2: H - B, style: "stroke:var(--bad);stroke-width:2;stroke-dasharray:6 4" }, s);
      txt(s, X(mu) + 6, T + 8, "promedio real μ = " + fmt(mu, 1), { class: "val", style: "fill:var(--bad)" });
      if (opt.extra) opt.extra(s, X, Y);
    }
    function pinta() {
      box.querySelector("#nv").textContent = nI.value;
      hist(box.querySelector("#pob"), POB, { h: 190, lo: 0, hi: 80, k: 32, tick: 10, color: "var(--eyp-soft)", ylab: "Estudiantes", xlab: "Minutos para llegar (población)", aria: "Histograma de la población",
        extra: function (s, X) { if (ult) ult.forEach(function (x) { el("circle", { cx: X(x), cy: 150 - Math.random() * 18, r: 4, style: "fill:var(--amb)" }, s); }); } });
      hist(box.querySelector("#graf"), medias, { h: 240, lo: 0, hi: 80, k: 80, tick: 10, color: "var(--eyp)", ylab: "Muestras", xlab: "Promedio de cada muestra (minutos)", aria: "Histograma de los promedios de las muestras" });
      var m = medias.length, mm = m ? medias.reduce(function (s, x) { return s + x; }, 0) / m : 0, sd = m > 1 ? Math.sqrt(medias.reduce(function (s, x) { return s + (x - mm) * (x - mm); }, 0) / (m - 1)) : 0;
      lectura(box.querySelector("#rd"), [["Muestras", fmt(m, 0)], ["Promedio de la última", ult ? fmt(ult.reduce(function (s, x) { return s + x; }, 0) / ult.length, 1) : "—", "var(--amb)"], ["Promedio de los promedios", m ? fmt(mm, 1) : "—", "var(--eyp)"], ["Promedio real (μ)", fmt(mu, 1), "var(--bad)"], ["Dispersión de los promedios", m > 1 ? fmt(sd, 2) + " min" : "—"]]);
    }
    function sacar(k) {
      var n = +nI.value;
      for (var j = 0; j < k; j++) { var mu2 = []; for (var i = 0; i < n; i++) mu2.push(POB[Math.floor(Math.random() * POB.length)]); medias.push(mu2.reduce(function (s, x) { return s + x; }, 0) / n); ult = mu2; }
      pinta();
    }
    var bs = box.querySelectorAll(".ctrls .btn");
    bs[0].onclick = function () { sacar(1); }; bs[1].onclick = function () { sacar(100); }; bs[2].onclick = function () { sacar(1000); };
    bs[3].onclick = function () { medias = []; ult = null; pinta(); };
    nI.oninput = function () { medias = []; ult = null; pinta(); };
    pinta(); box.__redibujar = pinta;
  }

  var rz; window.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { var b = document.querySelector("#sim"); if (b && b.__redibujar) b.__redibujar(); }, 200); });
  window.Simuladores = { ruleta: ruleta, dados: dados, medidas: medidas, muestras: muestras };
})();
