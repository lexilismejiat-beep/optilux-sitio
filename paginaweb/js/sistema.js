/* Optilux · sistema administrativo: catálogo de herramientas (sin límite), demos y mini Canva */
(function () {
  'use strict';
  var M = window.MH; if (!M) return;
  var d = document, w = window;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var reducir = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LIMITE = M.HERR.length; /* sin límite: puede elegir todas */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function ic(n) { return '<svg aria-hidden="true"><use href="#l-' + n + '"/></svg>'; }

  var CAT = {}; M.CATS.forEach(function (c) { CAT[c.id] = c; });
  var H = {}; M.HERR.forEach(function (h) { H[h.id] = h; });
  function tile(h, cls) { return '<span class="h-tile ' + (cls || '') + '" style="--h:' + CAT[h.cat].hue + '">' + ic(h.ico) + '</span>'; }

  /* ---------------- estado de la selección ---------------- */
  var sel = [];
  try { sel = JSON.parse(localStorage.getItem('opx-sel') || '[]').filter(function (id) { return H[id]; }).slice(0, LIMITE); } catch (e) { sel = []; }
  var tipoSel = '';
  function guardar() { try { localStorage.setItem('opx-sel', JSON.stringify(sel)); } catch (e) {} }
  function esSel(id) { return sel.indexOf(id) > -1; }
  function alternar(id) {
    if (esSel(id)) { sel.splice(sel.indexOf(id), 1); actualizar(); return true; }
    sel.push(id); actualizar(); return true;
  }

  /* ---------------- tipos de negocio ---------------- */
  var selTipo = $('#hTipo'), btnRec = $('#hRecom');
  selTipo.innerHTML = '<option value="">Elige tu tipo de negocio</option>' + M.SECTORES.map(function (s) {
    var ts = M.TIPOS.filter(function (t) { return t.s === s.id; });
    return '<optgroup label="' + esc(s.n) + '">' + ts.map(function (t) { return '<option value="' + t.id + '">' + esc(t.n) + '</option>'; }).join('') + '</optgroup>';
  }).join('');
  function tipo() { for (var i = 0; i < M.TIPOS.length; i++) if (M.TIPOS[i].id === tipoSel) return M.TIPOS[i]; return null; }
  selTipo.addEventListener('change', function () {
    tipoSel = selTipo.value; btnRec.disabled = !tipoSel;
    if (tipoSel) filtro = 'recomendadas';
    pintarChips(); pintarGrupos(); actualizar();
  });
  btnRec.addEventListener('click', function () {
    var t = tipo(); if (!t) return;
    t.rec.forEach(function (id) { if (H[id] && !esSel(id) && sel.length < LIMITE) sel.push(id); });
    actualizar(); filtro = 'elegidas'; pintarChips(); pintarGrupos();
    $('#hChips').scrollIntoView({ behavior: reducir ? 'auto' : 'smooth', block: 'start' });
  });

  /* ---------------- filtros y búsqueda ---------------- */
  var filtro = 'todas', q = '';
  function pintarChips() {
    var t = tipo();
    var html = '<button type="button" class="h-chip" data-f="todas" aria-pressed="' + (filtro === 'todas') + '">' + ic('layout-grid') + 'Todas <small>' + M.HERR.length + '</small></button>';
    if (t) html += '<button type="button" class="h-chip" data-f="recomendadas" aria-pressed="' + (filtro === 'recomendadas') + '">' + ic('wand-sparkles') + 'Para ' + esc(t.n.split(/[,(]/)[0].trim().toLowerCase()) + ' <small>' + t.rec.filter(function (x) { return H[x]; }).length + '</small></button>';
    html += '<button type="button" class="h-chip elegidas" data-f="elegidas" aria-pressed="' + (filtro === 'elegidas') + '">' + ic('circle-check') + 'Elegidas <small>' + sel.length + '</small></button>';
    html += M.CATS.map(function (c) {
      var n = M.HERR.filter(function (h) { return h.cat === c.id; }).length;
      return '<button type="button" class="h-chip" style="--h:' + c.hue + '" data-f="' + c.id + '" aria-pressed="' + (filtro === c.id) + '">' + ic(c.ico) + esc(c.n) + ' <small>' + n + '</small></button>';
    }).join('');
    $('#hChips').innerHTML = html;
  }
  $('#hChips').addEventListener('click', function (e) {
    var b = e.target.closest('[data-f]'); if (!b) return;
    filtro = b.dataset.f; pintarChips(); pintarGrupos();
  });
  var tq;
  $('#hBuscar').addEventListener('input', function (e) { clearTimeout(tq); tq = setTimeout(function () { q = norm(e.target.value.trim()); pintarGrupos(); }, 150); });

  function visibles() {
    var t = tipo();
    return M.HERR.filter(function (h) {
      if (q && norm(h.n + ' ' + h.d + ' ' + CAT[h.cat].n).indexOf(q) < 0) return false;
      if (filtro === 'todas') return true;
      if (filtro === 'elegidas') return esSel(h.id);
      if (filtro === 'recomendadas') return t && t.rec.indexOf(h.id) > -1;
      return h.cat === filtro;
    });
  }
  var listaActual = [];
  function tarjeta(h, i) {
    var t = tipo(), rec = t && t.rec.indexOf(h.id) > -1;
    return '<article class="hc' + (esSel(h.id) ? ' sel' : '') + '" data-id="' + h.id + '" style="--i:' + Math.min(i, 12) + '">' +
      (rec ? '<span class="hc-rec">Recomendada</span>' : '') +
      '<div class="hc-cab">' + tile(h) + '<b class="hc-n">' + esc(h.n) + '</b></div>' +
      '<p class="hc-d">' + esc(h.d) + '</p>' +
      '<div class="hc-pie"><button type="button" class="hc-ver" data-ver>' + ic('mouse-pointer-click') + 'Cómo funciona</button>' +
      '<button type="button" class="hc-elegir" data-elegir aria-pressed="' + esSel(h.id) + '">' + (esSel(h.id) ? ic('check') + 'Elegida' : ic('plus') + 'Elegir') + '</button></div></article>';
  }
  function pintarGrupos() {
    var lista = visibles(); listaActual = lista.map(function (h) { return h.id; });
    var box = $('#hGrupos');
    if (!lista.length) {
      box.innerHTML = '<p class="h-vacio">' + (filtro === 'elegidas' ? 'Todavía no eliges herramientas. Toca «Elegir» en las que quieras.' : 'No encontramos herramientas con esa búsqueda.') + '</p>';
      return;
    }
    var grupos = filtro === 'recomendadas' || filtro === 'elegidas'
      ? [{ c: { id: filtro, n: filtro === 'elegidas' ? 'Tus herramientas elegidas' : 'Recomendadas para tu negocio', ico: filtro === 'elegidas' ? 'circle-check' : 'wand-sparkles', hue: 28 }, hs: filtro === 'elegidas' ? sel.map(function (id) { return H[id]; }).filter(function (h) { return lista.indexOf(h) > -1; }) : lista }]
      : M.CATS.map(function (c) { return { c: c, hs: lista.filter(function (h) { return h.cat === c.id; }) }; }).filter(function (g) { return g.hs.length; });
    box.innerHTML = grupos.map(function (g) {
      return '<div class="h-grupo"><h3><span class="h-tile" style="--h:' + g.c.hue + '">' + ic(g.c.ico) + '</span><span class="h-titulo">' + esc(g.c.n) + '</span><small>' + g.hs.length + '</small>' +
        '<span class="gnav"><button type="button" class="carr-b osc" data-mover="-1" aria-label="Anteriores">' + ic('chevron-left') + '</button><button type="button" class="carr-b osc" data-mover="1" aria-label="Siguientes">' + ic('chevron-right') + '</button></span></h3>' +
        '<div class="h-fila">' + g.hs.map(tarjeta).join('') + '</div></div>';
    }).join('');
  }
  $('#hGrupos').addEventListener('click', function (e) {
    var mv = e.target.closest('[data-mover]');
    if (mv) { var fila = $('.h-fila', mv.closest('.h-grupo')); var c = fila.firstElementChild; fila.scrollBy({ left: (c ? c.offsetWidth + 12 : 280) * +mv.dataset.mover, behavior: reducir ? 'auto' : 'smooth' }); return; }
    var card = e.target.closest('.hc'); if (!card) return;
    var id = card.dataset.id;
    if (e.target.closest('[data-elegir]')) { alternar(id); return; }
    if (e.target.closest('[data-ver]')) abrir(id, e.target.closest('[data-ver]'));
  });

  /* ---------------- barra de selección ---------------- */
  var barra = $('#selBarra');
  /* mensaje que pasa a la agenda (el formulario de la cita lo guarda el CRM) */
  function mensajeAg() {
    var t = tipo();
    if (!sel.length) return 'Quiero mi página web personalizada de $7,997 con el sistema administrativo completo. ¿Me ayudan a elegir mis herramientas?';
    if (sel.length >= LIMITE) return 'Quiero mi página web personalizada de $7,997' + (t ? ' para mi negocio (' + t.n + ')' : '') + ' con TODAS las ' + LIMITE + ' herramientas del sistema administrativo.';
    var nombres = sel.map(function (id) { return H[id].n; });
    var cab = 'Quiero mi página web personalizada de $7,997' + (t ? ' para mi negocio (' + t.n + ')' : '') + ' con ' + (sel.length === 1 ? 'esta herramienta' : 'estas ' + sel.length + ' herramientas') + ': ';
    var txt = nombres.join(', '), max = 1170 - cab.length - 24;
    if (txt.length > max) { var corte = txt.slice(0, max); corte = corte.slice(0, corte.lastIndexOf(', ')); txt = corte + ' y ' + (nombres.length - corte.split(', ').length) + ' más'; }
    return cab + txt + '.';
  }
  function actualizar() {
    guardar();
    var n = sel.length;
    $('#selN').textContent = n;
    $('#selArco').style.strokeDashoffset = String(119.4 * (1 - n / LIMITE));
    barra.classList.toggle('lleno', n >= LIMITE);
    $('#selTit').textContent = n ? (n === 1 ? '1 herramienta elegida' : n + ' herramientas elegidas') : 'Elige las herramientas que quieras';
    $('#selSub').textContent = n ? (n < LIMITE ? 'Todas están incluidas, sin límite' : '¡Elegiste las ' + LIMITE + '!') : 'Todas incluidas con tu página, sin límite';
    $('#selIcos').innerHTML = sel.slice(-8).map(function (id) { var h = H[id]; return '<span style="--h:' + CAT[h.cat].hue + '" title="' + esc(h.n) + '">' + ic(h.ico) + '</span>'; }).join('');
    $$('.hc').forEach(function (c) {
      var s = esSel(c.dataset.id); c.classList.toggle('sel', s);
      var b = $('[data-elegir]', c); b.setAttribute('aria-pressed', String(s)); b.innerHTML = s ? ic('check') + 'Elegida' : ic('plus') + 'Elegir';
    });
    var chip = $('.h-chip.elegidas small'); if (chip) chip.textContent = n;
    if (!$('#hm').hidden && hmId) pintarBotonHm();
    var de = $('#disElegir'); if (de) { var s2 = esSel('disenador'); de.setAttribute('aria-pressed', String(s2)); de.innerHTML = s2 ? ic('check') + '<span>Herramienta elegida</span>' : ic('plus') + '<span>Elegir esta herramienta</span>'; }
    if (!$('#miSis').hidden) pintarMi();
    pintarDashNav();
  }

  /* ---------------- panel de ejemplo (dashboard) ---------------- */
  var DEF = ['clientes', 'citas', 'ventas', 'productos', 'facturas', 'finanzas', 'calendario', 'email'];
  function pintarDashNav() {
    var ids = sel.length ? sel : DEF, max = 11;
    var html = ids.slice(0, max).map(function (id, i) { var h = H[id]; return '<a class="dash-it" style="--h:' + CAT[h.cat].hue + ';animation-delay:' + (i * 40) + 'ms">' + ic(h.ico) + esc(h.n) + '</a>'; }).join('');
    if (ids.length > max) html += '<a class="dash-it mas">+ ' + (ids.length - max) + ' herramientas más</a>';
    $('#dashNav').innerHTML = html;
  }
  (function barras() {
    var meses = ['Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov'], ing = [52, 61, 58, 70, 78, 88], gas = [34, 38, 31, 40, 37, 42];
    $('#dashBarras').innerHTML = meses.map(function (m, k) { return '<div class="dg-col"><div class="dg-par"><i class="b1" style="--v:' + ing[k] + '%;--k:' + k + '"></i><i class="b2" style="--v:' + gas[k] + '%;--k:' + k + '"></i></div><small>' + m + '</small></div>'; }).join('');
  })();
  var pant = $('#sisPantalla'), dash = $('#dash');
  function escalar() { dash.style.setProperty('--esc', (pant.clientWidth / 960).toFixed(4)); }
  escalar(); w.addEventListener('resize', escalar);
  if (!reducir) {
    w.addEventListener('scroll', function () {
      var r = pant.getBoundingClientRect(), vh = w.innerHeight;
      if (r.bottom < 0 || r.top > vh) return;
      var k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - vh / 2) / vh));
      dash.style.setProperty('--ry', (-8 + k * 10).toFixed(2) + 'deg');
      dash.style.setProperty('--rx', (4 + k * 6).toFixed(2) + 'deg');
    }, { passive: true });
  }

  /* ---------------- ventana: cómo funciona ---------------- */
  var hm = $('#hm'), hmId = null, origen = null, vista = 'lista', tNueva;
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function pill(v) {
    var n = norm(v), c = '';
    if (/pagad|complet|confirm|entreg|activ|disponible|aprob|ganad|publicad|realizad|presente|cerrad|vendid|usado|listo|lista|terminad|al dia|vigente|si$/.test(n)) c = 'ok';
    else if (/pend|proceso|espera|nuev|borrador|cotiz|revision|contact|program|parcial|por /.test(n)) c = 'esp';
    else if (/cancel|vencid|agot|perdid|rechaz|atras|inactiv|anulad|no asist|no$/.test(n)) c = 'mal';
    return '<span class="pill ' + c + '">' + esc(v) + '</span>';
  }
  var VISTA = { lista: ['list', 'Lista'], tablero: ['kanban', 'Tablero'], calendario: ['calendar-days', 'Calendario'], galeria: ['images', 'Galería'] };
  function cuerpo(h) {
    if (vista === 'tablero' && h.etapas) {
      return '<div class="app-tablero" style="--n:' + h.etapas.length + '">' + h.etapas.map(function (e) {
        var cs = (h.tarjetas || []).filter(function (t) { return t.e === e; });
        return '<div class="at-col"><h5>' + esc(e) + '<small>' + cs.length + '</small></h5>' + cs.map(function (t, i) { return '<div class="at-card" style="--i:' + i + '"><b>' + esc(t.t) + '</b><small>' + esc(t.s) + '</small></div>'; }).join('') + '</div>';
      }).join('') + '</div>';
    }
    if (vista === 'calendario' && h.dias && h.dias.length) {
      var p = h.dias[0].split('-'), y = +p[0], m = +p[1], primero = new Date(y, m - 1, 1).getDay(), nd = new Date(y, m, 0).getDate();
      var marcados = {}; h.dias.forEach(function (x) { var q2 = x.split('-'); if (+q2[0] === y && +q2[1] === m) marcados[+q2[2]] = (marcados[+q2[2]] || 0) + 1; });
      var hoy = new Date(), esMes = hoy.getFullYear() === y && hoy.getMonth() + 1 === m;
      var html = '<p class="app-cal-t">' + MESES[m - 1] + ' ' + y + '</p><div class="app-cal">' + ['D', 'L', 'M', 'M', 'J', 'V', 'S'].map(function (x) { return '<span class="dia-s">' + x + '</span>'; }).join('');
      for (var i = 0; i < primero; i++) html += '<span class="vacio"></span>';
      for (var dd = 1; dd <= nd; dd++) html += '<span class="' + (marcados[dd] ? 'con' : '') + (esMes && hoy.getDate() === dd ? ' hoy' : '') + '">' + dd + (marcados[dd] ? '<i></i>' : '') + '</span>';
      return html + '</div>';
    }
    if (vista === 'galeria') {
      return '<div class="app-gal">' + h.filas.slice(0, 6).map(function (f, i) {
        var tit = f.filter(Boolean)[0] || h.n, precio = f.filter(function (x) { return /^\$/.test(x); })[0] || '';
        return '<div style="--i:' + i + '"><i>' + ic(h.ico) + '</i><b>' + esc(tit) + '</b><small>' + esc(precio) + '</small></div>';
      }).join('') + '</div>';
    }
    if (!h.filas.length) return '<div class="app-vacio">' + tile(h) + '<p>' + esc(h.d) + '</p></div>';
    var fotoCol = h.cols.indexOf('Foto');
    return '<div class="app-tabla-env"><table class="app-tabla"><thead><tr>' + h.cols.map(function (c) { return '<th>' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      h.filas.slice(0, 5).map(function (f, i) {
        return '<tr style="--i:' + i + '">' + f.map(function (v, k) { return '<td>' + (k === fotoCol ? '<span class="foto-mini"></span>' : k === h.estadoCol && v ? pill(v) : esc(v || '—')) + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>';
  }
  function demoGeneral(h) {
    var vs = h.vistas.length > 1 ? '<div class="app-vistas" role="group" aria-label="Vista">' + h.vistas.map(function (v) { return '<button type="button" data-vista="' + v + '" aria-pressed="' + (v === vista) + '">' + ic(VISTA[v][0]) + VISTA[v][1] + '</button>'; }).join('') + '</div>' : '';
    return '<div class="app" style="--h:' + CAT[h.cat].hue + '"><div class="app-cab">' + tile(h) + '<b>' + esc(h.n) + '</b><span class="app-ej">Ejemplo</span></div>' +
      '<div class="app-bar"><span class="app-busca">' + ic('search') + 'Buscar…</span>' + vs + '<button type="button" class="app-nuevo" id="appNuevo">' + ic('plus') + 'Nuevo</button></div>' +
      '<div class="app-cuerpo" id="appCuerpo">' + cuerpo(h) + '</div>' +
      (h.total && h.filas.length ? '<div class="app-pie"><span>' + h.filas.length + ' registros de ejemplo</span><span>Total ' + esc(h.totalN.toLowerCase()) + ': <b>' + esc(h.total) + '</b></span></div>' : '') + '</div>';
  }
  function demoEspecial(h) {
    var base = '<div class="app" style="--h:' + CAT[h.cat].hue + '"><div class="app-cab">' + tile(h) + '<b>' + esc(h.n) + '</b><span class="app-ej">Ejemplo</span></div><div class="app-cuerpo dm-esp">';
    if (h.esp === 'tasas') return base + '<div class="tasas-g"><div><small>Dólar</small><b>1.00</b></div><div><small>Euro</small><b>0.92</b></div><div><small>USDT</small><b>1.00</b></div></div><div class="calc"><div><label for="cDe">Monto en dólares</label><input id="cDe" type="number" value="250" inputmode="decimal"></div><span class="flecha">' + ic('arrow-right') + '</span><div><label>En euros</label><output id="cA">230.00</output></div></div><p class="hm-extra">Las tasas se actualizan solas. Estos valores son de ejemplo.</p></div></div>';
    if (h.esp === 'dominio') return base + '<label class="app-busca" style="height:42px">' + ic('search') + '<input id="domQ" value="tunegocio" style="border:0;background:none;font:700 15px var(--txt);flex:1;min-width:0" aria-label="Nombre de tu página"></label><div class="dom-res" id="domRes"></div><p class="hm-extra">Vista de ejemplo de la búsqueda.</p></div></div>';
    if (h.esp === 'calendario') {
      var hoy = new Date(); var fake = { dias: [], etapas: null };
      for (var i = 0; i < 9; i++) fake.dias.push(hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0') + '-' + String(1 + ((i * 7 + 3) % 27)).padStart(2, '0'));
      var v0 = vista; vista = 'calendario'; var html = cuerpo(fake); vista = v0;
      return base + html + '<p class="hm-extra">Citas, cobros, entregas y tareas de todas tus herramientas en un solo calendario.</p></div></div>';
    }
    if (h.esp === 'disenador') return base + '<div class="prev-dis"><b>2x1 en ceviches todos los martes</b><span>$9.99</span></div><a class="btn sol" href="#disenador" data-cerrar-ir>' + ic('palette') + 'Probar el mini Canva</a></div></div>';
    if (h.esp === 'editor_web') return base + '<div class="app-vacio">' + tile(h) + '<p>Cambia fotos, textos, precios y colores de tu página desde un panel sencillo.</p><a class="btn sol" href="#editala" data-cerrar-ir>' + ic('mouse-pointer-click') + 'Probar el editor</a></div></div></div>';
    return demoGeneral(h);
  }
  function pintarDemo() {
    var h = H[hmId];
    $('#hmDemo').innerHTML = h.esp && !h.filas.length ? demoEspecial(h) : demoGeneral(h);
    var nu = $('#appNuevo');
    clearTimeout(tNueva);
    if (nu && vista === 'lista' && h.filas.length > 5 && !reducir) {
      tNueva = setTimeout(function () {
        nu.classList.add('pulsa');
        setTimeout(function () {
          var tb = $('#hmDemo tbody'); if (!tb) return;
          var f = h.filas[5], fotoCol = h.cols.indexOf('Foto');
          var tr = d.createElement('tr'); tr.className = 'nueva'; tr.style.setProperty('--i', 0);
          tr.innerHTML = f.map(function (v, k) { return '<td>' + (k === fotoCol ? '<span class="foto-mini"></span>' : k === h.estadoCol && v ? pill(v) : esc(v || '—')) + '</td>'; }).join('');
          tb.insertBefore(tr, tb.firstChild);
        }, 700);
      }, 1500);
    }
    var de = $('#cDe'); if (de) de.addEventListener('input', function () { $('#cA').textContent = ((parseFloat(de.value) || 0) * 0.92).toFixed(2); });
    var dq = $('#domQ');
    if (dq) {
      var pintarDom = function () {
        var n = norm(dq.value).replace(/[^a-z0-9-]/g, '') || 'tunegocio';
        $('#domRes').innerHTML = ['.com', '.shop', '.store', '.pro', '.site'].map(function (x, i) { var ok = i !== 0; return '<div><span>' + esc(n + x) + '</span>' + (ok ? '<span class="pill ok">Disponible</span>' : '<span class="pill mal">Ocupado</span>') + '</div>'; }).join('');
      };
      dq.addEventListener('input', pintarDom); pintarDom();
    }
    $$('[data-cerrar-ir]', hm).forEach(function (a) { a.addEventListener('click', function () { cerrar(true); }); });
  }
  function pintarBotonHm() {
    var b = $('#hmElegir'), s = esSel(hmId);
    b.setAttribute('aria-pressed', String(s));
    b.innerHTML = s ? ic('check') + 'Elegida · toca para quitar' : ic('plus') + 'Elegir esta herramienta';
  }
  function abrir(id, de) {
    hmId = id; origen = de || origen; var h = H[id], c = CAT[h.cat];
    vista = h.vistas[0] || 'lista';
    hm.style.setProperty('--h', c.hue);
    $('#hmCat').innerHTML = ic(c.ico) + esc(c.n);
    $('#hmTit').textContent = h.n;
    $('#hmDesc').textContent = h.d;
    $('#hmHace').innerHTML = h.hace.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
    $('#hmCamposEnv').hidden = !h.campos.length;
    $('#hmCampos').innerHTML = h.campos.map(function (x) { return '<span>' + esc(x) + '</span>'; }).join('');
    $('#hmUsa').innerHTML = h.usa && h.usa.length ? '<b>Se conecta con:</b> ' + esc(h.usa.join(', ')) : '';
    $('#hmIdeal').innerHTML = h.ideal && h.ideal.length ? '<b>Ideal para:</b> ' + esc(h.ideal.slice(0, 4).join(', ')) + (h.nIdeal > 4 ? ' y ' + (h.nIdeal - 4) + ' tipos de negocio más' : '') : '';
    var pos = listaActual.indexOf(id);
    $('#hmPos').textContent = pos > -1 ? (pos + 1) + ' / ' + listaActual.length : '';
    $('#hmAnt').disabled = $('#hmSig').disabled = pos < 0 || listaActual.length < 2;
    pintarBotonHm(); pintarDemo();
    if (hm.hidden) { hm.hidden = false; d.body.style.overflow = 'hidden'; $('#hmX').focus(); }
  }
  function cerrar(sinFoco) { if (hm.hidden) return; hm.hidden = true; clearTimeout(tNueva); d.body.style.overflow = ''; if (origen && !sinFoco) origen.focus(); }
  $('#hmX').addEventListener('click', function () { cerrar(); });
  hm.addEventListener('click', function (e) { if (e.target === hm) cerrar(); });
  $('#hmElegir').addEventListener('click', function () { alternar(hmId); pintarBotonHm(); });
  function mover(dir) { var i = listaActual.indexOf(hmId); if (i < 0) return; abrir(listaActual[(i + dir + listaActual.length) % listaActual.length]); }
  $('#hmAnt').addEventListener('click', function () { mover(-1); });
  $('#hmSig').addEventListener('click', function () { mover(1); });
  $('#hmDemo').addEventListener('click', function (e) { var b = e.target.closest('[data-vista]'); if (!b) return; vista = b.dataset.vista; pintarDemo(); });

  /* ---------------- ventana: mi sistema ---------------- */
  var mi = $('#miSis');
  function pintarMi() {
    $('#miSub').textContent = sel.length ? (sel.length === 1 ? '1 herramienta elegida' : sel.length + ' herramientas elegidas') + '. Todas están incluidas con tu página, sin límite.' : 'Todavía no eliges herramientas.';
    if (!sel.length) { $('#miLista').innerHTML = '<p class="mi-vacio">Toca «Elegir» en las herramientas que quieras, o elige tu tipo de negocio y usa las recomendadas.</p>'; return; }
    $('#miLista').innerHTML = M.CATS.map(function (c) {
      var ids = sel.filter(function (id) { return H[id].cat === c.id; }); if (!ids.length) return '';
      return '<div class="mi-g"><p>' + esc(c.n) + '</p><div>' + ids.map(function (id) { var h = H[id]; return '<span class="mi-t">' + tile(h) + esc(h.n) + '<button type="button" data-quitar="' + id + '" aria-label="Quitar ' + esc(h.n) + '">' + ic('x') + '</button></span>'; }).join('') + '</div></div>';
    }).join('');
  }
  $('#selVer').addEventListener('click', function () { origen = this; pintarMi(); mi.hidden = false; d.body.style.overflow = 'hidden'; $('#miX').focus(); });
  function cerrarMi() { if (mi.hidden) return; mi.hidden = true; d.body.style.overflow = ''; $('#selVer').focus(); }
  $('#miX').addEventListener('click', cerrarMi);
  $('#selWa').addEventListener('click', function () { if (w.OPX) w.OPX.msg(mensajeAg()); });
  $('#miWa').addEventListener('click', function () { if (w.OPX) w.OPX.msg(mensajeAg()); mi.hidden = true; d.body.style.overflow = ''; });
  mi.addEventListener('click', function (e) { if (e.target === mi) cerrarMi(); var q2 = e.target.closest('[data-quitar]'); if (q2) alternar(q2.dataset.quitar); });
  $('#miLimpiar').addEventListener('click', function () { sel = []; actualizar(); pintarGrupos(); });
  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (!hm.hidden) cerrar(); else if (!mi.hidden) cerrarMi();
  });

  /* ======================= MINI CANVA ======================= */
  var cv = $('#disCanvas'), ctx = cv.getContext('2d');
  var D = { plant: 0, form: 'post', color: '#ff7a1a', foto: null, fotoSrc: 'img/demo/ceviche.webp' };
  /* posiciones movibles: cada elemento guarda cuánto se movió (en píxeles del diseño) */
  var OFF, cajas = [], activo = null, encima = null, guias = true;
  function reiniciarPos() { OFF = { foto: { x: 0, y: 0 }, marca: { x: 0, y: 0 }, etiqueta: { x: 0, y: 0 }, titulo: { x: 0, y: 0 }, texto: { x: 0, y: 0 } }; }
  reiniciarPos();
  function cargarFoto(src) { var im = new Image(); im.onload = function () { D.foto = im; OFF.foto = { x: 0, y: 0 }; dibujar(); }; im.src = src; }
  function val(id) { return $(id).value.trim(); }
  function zona(id, x, y, ww, hh) { cajas.push({ id: id, x: x, y: y, w: ww, h: hh }); }
  function envolver(texto, x, y, ancho, alto, maxL) {
    var pal = texto.split(/\s+/), lineas = [], l = '';
    pal.forEach(function (p) { var t = l ? l + ' ' + p : p; if (ctx.measureText(t).width > ancho && l) { lineas.push(l); l = p; } else l = t; });
    if (l) lineas.push(l);
    if (maxL && lineas.length > maxL) { lineas = lineas.slice(0, maxL); lineas[maxL - 1] = lineas[maxL - 1].replace(/\s*\S*$/, '') + '…'; }
    var mx = 0;
    lineas.forEach(function (t, i) { ctx.fillText(t, x, y + i * alto); mx = Math.max(mx, ctx.measureText(t).width); });
    return { n: lineas.length, w: mx };
  }
  /* texto movible: dibuja en su posición + desplazamiento y registra su caja */
  function bloque(id, texto, x, y, ancho, alto, maxL, tam) {
    if (!texto) return 0;
    var o = OFF[id], r = envolver(texto, x + o.x, y + o.y, ancho, alto, maxL);
    zona(id, x + o.x - 12, y + o.y - tam * 0.95, r.w + 24, (r.n - 1) * alto + tam * 1.3);
    return r.n;
  }
  function cubrir(im, x, y, ww, hh, pan) {
    if (!im) { ctx.fillStyle = '#333'; ctx.fillRect(x, y, ww, hh); return; }
    var r = Math.max(ww / im.width, hh / im.height), iw = im.width * r, ih = im.height * r;
    var mx = (iw - ww) / 2, my = (ih - hh) / 2, px = 0, py = 0;
    if (pan) { pan.x = Math.max(-mx, Math.min(mx, pan.x)); pan.y = Math.max(-my, Math.min(my, pan.y)); px = pan.x; py = pan.y; }
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, ww, hh); ctx.clip();
    ctx.drawImage(im, x + (ww - iw) / 2 + px, y + (hh - ih) / 2 + py, iw, ih); ctx.restore();
  }
  function redondo(x, y, ww, hh, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + ww, y, x + ww, y + hh, r); ctx.arcTo(x + ww, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + ww, y, r); ctx.closePath(); }
  function claro(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return 'rgb(' + Math.round(r + (255 - r) * k) + ',' + Math.round(g + (255 - g) * k) + ',' + Math.round(b + (255 - b) * k) + ')'; }
  var DISP = '"Unbounded", system-ui, sans-serif', TXT = '"Figtree", system-ui, sans-serif';
  function marca(x, y, txt, fondo, letra) {
    var o = OFF.marca; x += o.x; y += o.y;
    ctx.font = '800 34px ' + TXT; var ww = ctx.measureText(txt).width + 56;
    ctx.fillStyle = fondo; redondo(x, y, ww, 70, 35); ctx.fill();
    ctx.fillStyle = letra; ctx.textBaseline = 'middle'; ctx.fillText(txt, x + 28, y + 36); ctx.textBaseline = 'alphabetic';
    zona('marca', x - 6, y - 6, ww + 12, 82);
  }
  function sello(cx, cy, r, txt, col) {
    var o = OFF.etiqueta; cx += o.x; cy += o.y;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.18);
    ctx.fillStyle = col; ctx.beginPath(); for (var i = 0; i < 24; i++) { var a = i / 24 * Math.PI * 2, rr = i % 2 ? r * .9 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var fs = r * 0.62; ctx.font = '800 ' + fs + 'px ' + DISP; while (ctx.measureText(txt).width > r * 1.55 && fs > 20) { fs -= 4; ctx.font = '800 ' + fs + 'px ' + DISP; }
    ctx.fillText(txt, 0, 4); ctx.restore(); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    zona('etiqueta', cx - r, cy - r, r * 2, r * 2);
  }
  function pastilla(x, y, txt, tam, alto, fondo, letra) {
    var o = OFF.etiqueta; x += o.x; y += o.y;
    ctx.font = '800 ' + tam + 'px ' + DISP; var tw = ctx.measureText(txt).width + tam * 1.1;
    ctx.fillStyle = fondo; redondo(x, y, tw, alto, alto / 2); ctx.fill();
    ctx.fillStyle = letra; ctx.textBaseline = 'middle'; ctx.fillText(txt, x + tam * .55, y + alto / 2 + 2); ctx.textBaseline = 'alphabetic';
    zona('etiqueta', x - 6, y - 6, tw + 12, alto + 12);
  }
  function dibujar() {
    var W = 1080, Hh = D.form === 'post' ? 1080 : 1920;
    if (cv.height !== Hh) cv.height = Hh;
    var nom = val('#dNombre') || 'Tu negocio', tit = val('#dTitulo') || 'Tu promoción', txt = val('#dTexto'), et = val('#dEtiqueta'), c = D.color, hist = D.form === 'historia';
    cajas = [];
    ctx.clearRect(0, 0, W, Hh);
    if (D.plant === 0) {
      cubrir(D.foto, 0, 0, W, Hh, OFF.foto); zona('foto', 0, 0, W, Hh);
      var g = ctx.createLinearGradient(0, Hh * .35, 0, Hh); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.88)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, Hh);
      marca(60, hist ? 120 : 60, nom, '#fff', c);
      if (et) sello(W - 190, hist ? 330 : 230, 130, et, c);
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + (hist ? 96 : 84) + 'px ' + DISP;
      var lh = hist ? 108 : 94, y = hist ? Hh - 560 : Hh - 360;
      var nl = bloque('titulo', tit.toUpperCase(), 60, y, W - 120, lh, 3, hist ? 96 : 84);
      ctx.font = '600 ' + (hist ? 46 : 40) + 'px ' + TXT; ctx.fillStyle = 'rgba(255,255,255,.9)';
      bloque('texto', txt, 60, y + nl * lh + 20, W - 120, 52, 2, hist ? 46 : 40);
      ctx.fillStyle = c; ctx.fillRect(0, Hh - 22, W, 22);
    } else if (D.plant === 1) {
      ctx.fillStyle = '#fff7e8'; ctx.fillRect(0, 0, W, Hh);
      ctx.fillStyle = c; redondo(-40, hist ? 760 : 0, hist ? W + 80 : 640, hist ? 1200 : Hh, 70); ctx.fill();
      var cx = (hist ? W / 2 : 800) + OFF.foto.x, cy = (hist ? 420 : Hh / 2) + OFF.foto.y, r = hist ? 330 : 255;
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip(); cubrir(D.foto, cx - r, cy - r, r * 2, r * 2); ctx.restore();
      ctx.lineWidth = 18; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      zona('foto', cx - r, cy - r, r * 2, r * 2);
      var x0 = 70, y0 = hist ? 920 : 150, ancho = hist ? W - 140 : 430, lh2 = hist ? 104 : 76;
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = '800 32px ' + TXT;
      var om = OFF.marca; ctx.fillText(nom.toUpperCase(), x0 + om.x, y0 + om.y); zona('marca', x0 + om.x - 12, y0 + om.y - 32, ctx.measureText(nom.toUpperCase()).width + 24, 46);
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + (hist ? 92 : 64) + 'px ' + DISP;
      var nl2 = bloque('titulo', tit, x0, y0 + (hist ? 120 : 100), ancho, lh2, 4, hist ? 92 : 64);
      ctx.font = '600 ' + (hist ? 44 : 36) + 'px ' + TXT; ctx.fillStyle = 'rgba(255,255,255,.9)';
      bloque('texto', txt, x0, y0 + (hist ? 120 : 100) + nl2 * lh2 + 20, ancho, hist ? 56 : 48, 3, hist ? 44 : 36);
      if (et) pastilla(x0, hist ? Hh - 300 : Hh - 210, et, hist ? 64 : 54, hist ? 110 : 96, '#fff', c);
    } else {
      var fh = hist ? 1150 : 620;
      cubrir(D.foto, 0, 0, W, fh, OFF.foto); zona('foto', 0, 0, W, fh - 120);
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, fh - 120); ctx.lineTo(W, fh - 20); ctx.lineTo(W, Hh); ctx.lineTo(0, Hh); ctx.closePath(); ctx.fill();
      ctx.fillStyle = claro(c, .25); ctx.beginPath(); ctx.arc(W - 90, Hh - 90, hist ? 220 : 160, 0, Math.PI * 2); ctx.fill();
      marca(60, 60, nom, '#fff', c);
      var y2 = fh + (hist ? 90 : 60), lh3 = hist ? 102 : 80;
      if (et) pastilla(60, y2 - 46, et, 34, 62, '#fff', c);
      ctx.fillStyle = '#fff'; ctx.font = '800 ' + (hist ? 90 : 70) + 'px ' + DISP;
      var nl3 = bloque('titulo', tit, 60, y2 + (hist ? 120 : 90), W - 140, lh3, 3, hist ? 90 : 70);
      ctx.font = '600 ' + (hist ? 44 : 36) + 'px ' + TXT; ctx.fillStyle = 'rgba(255,255,255,.92)';
      bloque('texto', txt, 60, y2 + (hist ? 120 : 90) + nl3 * lh3 + 16, W - 140, hist ? 56 : 46, 2, hist ? 44 : 36);
    }
    /* guía del elemento que se está moviendo (no sale en la imagen descargada) */
    var marcado = activo || encima;
    if (guias && marcado && marcado.id !== 'foto') {
      var b = cajas.filter(function (z) { return z.id === marcado.id; }).pop();
      if (b) {
        ctx.save(); ctx.lineWidth = 5; ctx.setLineDash([16, 10]);
        ctx.strokeStyle = 'rgba(0,0,0,.55)'; ctx.strokeRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
        ctx.strokeStyle = '#fff'; ctx.lineDashOffset = 13; ctx.strokeRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4); ctx.restore();
      }
    }
  }
  /* ---------- arrastrar elementos ---------- */
  function punto(e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; }
  function tocar(p) {
    for (var i = cajas.length - 1; i >= 0; i--) { var z = cajas[i]; if (p.x >= z.x && p.x <= z.x + z.w && p.y >= z.y && p.y <= z.y + z.h) return z; }
    return null;
  }
  var ini = null;
  cv.addEventListener('pointerdown', function (e) {
    var p = punto(e), z = tocar(p); if (!z) return;
    e.preventDefault();
    activo = z; ini = { p: p, o: { x: OFF[z.id].x, y: OFF[z.id].y }, z: { x: z.x, y: z.y, w: z.w, h: z.h } };
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    cv.classList.add('moviendo'); dibujar();
  });
  cv.addEventListener('pointermove', function (e) {
    var p = punto(e);
    if (activo && ini) {
      var dx = p.x - ini.p.x, dy = p.y - ini.p.y, z0 = ini.z;
      /* que el elemento no se salga del diseño */
      if (!(activo.id === 'foto' && D.plant !== 1)) {
        var Wc = cv.width, Hc = cv.height;
        dx = z0.w <= Wc ? Math.max(-z0.x, Math.min(Wc - z0.x - z0.w, dx)) : dx;
        dy = z0.h <= Hc ? Math.max(-z0.y, Math.min(Hc - z0.y - z0.h, dy)) : dy;
      }
      OFF[activo.id].x = ini.o.x + dx;
      OFF[activo.id].y = ini.o.y + dy;
      dibujar(); return;
    }
    var z = tocar(p), antes = encima && encima.id;
    encima = z; cv.style.cursor = z ? (z.id === 'foto' ? 'grab' : 'move') : 'default';
    if ((z && z.id) !== antes) dibujar();
  });
  function soltar() { if (!activo) return; activo = null; ini = null; cv.classList.remove('moviendo'); dibujar(); }
  cv.addEventListener('pointerup', soltar);
  cv.addEventListener('pointercancel', soltar);
  cv.addEventListener('pointerleave', function () { if (!activo && encima) { encima = null; dibujar(); } });
  $('#disReset').addEventListener('click', function () { reiniciarPos(); dibujar(); });

  function grupo(sel2, fn) {
    var bs = $$(sel2 + ' [role=radio]');
    bs.forEach(function (b) {
      b.addEventListener('click', function () { bs.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); }); fn(b); dibujar(); });
    });
  }
  grupo('#disPlant', function (b) { D.plant = +b.dataset.v; reiniciarPos(); });
  grupo('#disForm', function (b) { D.form = b.dataset.v; reiniciarPos(); });
  grupo('#disColor', function (b) { D.color = b.dataset.color; });
  grupo('#disFoto', function (b) { cargarFoto(b.dataset.foto); });
  ['#dNombre', '#dTitulo', '#dTexto', '#dEtiqueta'].forEach(function (s) { $(s).addEventListener('input', dibujar); });
  $('#disSubir').addEventListener('change', function (e) {
    var f = e.target.files && e.target.files[0]; if (!f) return;
    var r = new FileReader(); r.onload = function () { $$('#disFoto [role=radio]').forEach(function (x) { x.setAttribute('aria-checked', 'false'); }); cargarFoto(r.result); }; r.readAsDataURL(f);
  });
  $('#disPanel').addEventListener('submit', function (e) { e.preventDefault(); });
  $('#disBajar').addEventListener('click', function () {
    guias = false; encima = null; dibujar();
    cv.toBlob(function (b) {
      guias = true; dibujar();
      if (!b) return;
      var a = d.createElement('a'); a.href = URL.createObjectURL(b);
      a.download = (norm(val('#dNombre')).replace(/[^a-z0-9]+/g, '-') || 'diseno') + '-' + D.form + '.png';
      d.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
    }, 'image/png');
  });
  $('#disElegir').addEventListener('click', function () { alternar('disenador'); });
  cargarFoto(D.fotoSrc);
  if (d.fonts && d.fonts.load) Promise.all([d.fonts.load('800 80px "Unbounded"'), d.fonts.load('600 40px "Figtree"'), d.fonts.load('800 34px "Figtree"')]).then(dibujar, dibujar);

  /* ---------------- arranque ---------------- */
  pintarChips(); pintarGrupos(); actualizar();
})();
