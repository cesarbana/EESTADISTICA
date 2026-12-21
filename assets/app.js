(function(){
"use strict";
var AREAS={mat:{n:"Matemáticas",d:"Aritmética, álgebra, funciones y trigonometría, con guías y laboratorios por unidad."},est:{n:"Estadística",d:"Datos, gráficos, medidas, conteo y probabilidad, con laboratorios prácticos."},geo:{n:"Geometría",d:"Figuras, medida, transformaciones y cónicas, con banco de ejercicios y simulacro."}};
var GR=Object.keys(DATA).sort(function(a,b){return a-b});
var main=document.getElementById("main"),gnav=document.getElementById("gnav");
var view=function(id){return"https://drive.google.com/file/d/"+id+"/view"};
var down=function(id){return"https://drive.google.com/uc?export=download&id="+id};
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function norm(s){return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
function unitsOf(g,a){var e=DATA[g][a];return e.units.concat(e.sims)}
function countFiles(g,a){var n=0;unitsOf(g,a).forEach(function(u){n+=u.files.length});return n+DATA[g][a].tomos.length}
var key=function(g,a,u){return"mat:"+g+":"+a+":"+u};
function nav(cur){gnav.innerHTML=GR.map(function(g){return'<a href="#/grado-'+g+'/mat"'+(cur===g?' aria-current="page"':'')+'>'+g+'.°</a>'}).join("")}
function btns(f){var o="";if(f.pdf)o+='<a class="btn m" target="_blank" rel="noopener" href="'+view(f.pdf)+'">Abrir PDF</a><a class="btn" target="_blank" rel="noopener" href="'+down(f.pdf)+'">Descargar PDF</a>';if(f.docx)o+='<a class="btn" target="_blank" rel="noopener" href="'+down(f.docx)+'">Word</a>';return o}
function home(){
  nav(null);document.title="Matemáticas, Estadística y Geometría · 6.° a 11.°";
  var tot=0;GR.forEach(function(g){Object.keys(AREAS).forEach(function(a){tot+=countFiles(g,a)})});
  var h='<section class="hero"><h1>Matemáticas, Estadística y Geometría</h1><p>Guías, laboratorios, ejercicios y simulacros para los grados 6.° a 11.°. Elige tu grado, estudia por unidades y marca lo que ya terminaste.</p>'+
  '<input class="search" id="q" type="search" placeholder="Busca un tema: fracciones, Pitágoras, probabilidad…" aria-label="Buscar un tema"><div id="res" class="res" aria-live="polite"></div></section>'+
  '<div class="areas">'+Object.keys(AREAS).map(function(a){var n=0;GR.forEach(function(g){n+=unitsOf(g,a).length});return'<a class="area" data-a="'+a+'" href="#/grado-6/'+a+'"><h2>'+AREAS[a].n+'</h2><p>'+AREAS[a].d+'</p><b>'+n+'</b><small>unidades y guías</small></a>'}).join("")+'</div>'+
  '<h2 class="sec">Elige tu grado</h2><div class="grades">'+GR.map(function(g){var c=Object.keys(AREAS).map(function(a){return'<i style="--c:var(--'+a+')" title="'+AREAS[a].n+'"></i>'}).join("");var n=0;Object.keys(AREAS).forEach(function(a){n+=unitsOf(g,a).length});return'<a class="gcard" href="#/grado-'+g+'/mat"><span class="n">'+g+'.°</span><small>'+n+' unidades</small><div class="dots">'+c+'</div></a>'}).join("")+'</div>'+
  '<h2 class="sec">Cómo estudiar</h2><ol class="steps"><li>Abre la guía de la unidad y resuelve los ejemplos y el taller.</li><li>Practica con el laboratorio o el banco de ejercicios.</li><li>Marca la unidad como terminada y sigue con la siguiente.</li><li>Al final, haz el simulacro y revisa los temas donde fallaste.</li></ol>';
  main.innerHTML=h;
  var q=document.getElementById("q"),res=document.getElementById("res");
  q.oninput=function(){var t=norm(q.value.trim());res.innerHTML="";if(t.length<2)return;var out=[];
    GR.forEach(function(g){Object.keys(AREAS).forEach(function(a){unitsOf(g,a).forEach(function(u,i){if(norm(u.title).indexOf(t)>-1||u.files.some(function(f){return norm(f.l).indexOf(t)>-1}))out.push({g:g,a:a,u:u})})})});
    if(!out.length){res.innerHTML='<div class="empty">No encontré temas con «'+esc(q.value)+'».</div>';return}
    res.innerHTML=out.slice(0,40).map(function(o){return'<div class="hit"><b>'+esc(o.u.title)+'</b><small>'+AREAS[o.a].n+' · '+o.g+'.°</small><a class="btn m" style="--c:var(--'+o.a+')" href="#/grado-'+o.g+'/'+o.a+'">Ir al tema</a></div>'}).join("")};
}
function grade(g,a){
  if(!DATA[g]){location.hash="#/";return}
  if(!AREAS[a])a="mat";
  nav(g);document.title=g+".° · "+AREAS[a].n+" · Material de estudio";
  var h='<div class="crumb"><a href="#/">Inicio</a> / '+g+'.°</div><div class="gh"><h1>Grado '+g+'.°</h1></div><div class="tabs" role="tablist">'+Object.keys(AREAS).map(function(k){return'<button class="tab" role="tab" data-a="'+k+'" aria-selected="'+(k===a)+'" type="button" data-go="'+k+'">'+AREAS[k].n+'</button>'}).join("")+'</div><div class="panel" data-a="'+a+'" id="panel"></div>';
  main.innerHTML=h;
  main.querySelectorAll("[data-go]").forEach(function(b){b.onclick=function(){location.hash="#/grado-"+g+"/"+b.dataset.go}});
  panel(g,a);
}
function panel(g,a){
  var e=DATA[g][a],el=document.getElementById("panel");
  var all=e.units.concat(e.sims);
  var h='<div class="prog"><span id="pl"></span><div class="bar2" aria-hidden="true"><i id="pf"></i></div><button class="linkb" id="rs" type="button">Reiniciar avance</button></div>';
  if(e.tomos.length)h+='<div class="grp">Tomo completo</div><div class="tomos">'+e.tomos.map(function(t){return'<div class="tomo"><h3>'+esc(t.n)+'</h3><div class="btns">'+btns(t)+'</div></div>'}).join("")+'</div>';
  function ul(list,title){if(!list.length)return"";return'<div class="grp">'+title+'</div><div class="units">'+list.map(function(u){var id=key(g,a,(u.sim?"s":"u")+u.n+u.title);var d=ls(id)==="1";return'<div class="unit'+(d?" done":"")+'" data-id="'+esc(id)+'"><div class="uhead"><input type="checkbox" aria-label="Marcar como terminada: '+esc(u.title)+'"'+(d?" checked":"")+'><span class="num">'+(u.sim?"★":(u.n<10?"0":"")+u.n)+'</span><button class="t" type="button" aria-expanded="false">'+esc(u.title)+'</button><span class="cnt">'+u.files.length+' archivo'+(u.files.length>1?"s":"")+'</span><span class="chev" aria-hidden="true">›</span></div><div class="ubody">'+u.files.map(function(f){return'<div class="frow"><span>'+esc(f.l)+'</span>'+btns(f)+'</div>'}).join("")+'</div></div>'}).join("")+'</div>'}
  e.sims.forEach(function(s){s.sim=1});
  h+=ul(e.units,a==="geo"?"Guías y banco de ejercicios":"Unidades")+ul(e.sims,"Simulacros");
  if(!e.units.length&&!e.sims.length&&!e.tomos.length)h+='<div class="empty">Aún no hay materiales para este grado.</div>';
  el.innerHTML=h;
  function prog(){var n=0;all.forEach(function(u){if(ls(key(g,a,(u.sim?"s":"u")+u.n+u.title))==="1")n++});document.getElementById("pl").textContent=n+" de "+all.length+" terminadas";document.getElementById("pf").style.width=(all.length?100*n/all.length:0)+"%"}
  prog();
  el.querySelectorAll(".unit").forEach(function(u){var tog=function(){var o=u.classList.toggle("open");u.querySelector("button.t").setAttribute("aria-expanded",o)};u.querySelector("button.t").onclick=tog;u.querySelector(".chev").onclick=tog;
    u.querySelector("input").onchange=function(ev){ls(u.dataset.id,ev.target.checked?"1":null);u.classList.toggle("done",ev.target.checked);prog()}});
  document.getElementById("rs").onclick=function(){all.forEach(function(u){ls(key(g,a,(u.sim?"s":"u")+u.n+u.title),null)});panel(g,a)};
}
function route(){var m=location.hash.match(/^#\/grado-(\d+)(?:\/(\w+))?/);if(m)grade(m[1],m[2]||"mat");else home();window.scrollTo(0,0)}
window.addEventListener("hashchange",route);
var th=document.getElementById("theme");
var cur=ls("mat:theme");if(cur)document.documentElement.setAttribute("data-theme",cur);
th.onclick=function(){var d=document.documentElement,dark=d.getAttribute("data-theme")?d.getAttribute("data-theme")==="dark":matchMedia("(prefers-color-scheme:dark)").matches;var n=dark?"light":"dark";d.setAttribute("data-theme",n);ls("mat:theme",n)};
route();
})();
