(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var S = { cfg: null, modo: null, ym: null, dias: {}, fecha: null, hora: null, busy: false, cache: {} };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hm12(hm) { var p = hm.split(':'), h = +p[0], m = p[1]; return (h % 12 || 12) + ':' + m + ' ' + (h >= 12 ? 'PM' : 'AM'); }
  function addMin(hm, min) { var p = hm.split(':'), t = (+p[0]) * 60 + (+p[1]) + min; return pad(Math.floor(t / 60)) + ':' + pad(t % 60); }
  function fechaLarga(f) { var p = f.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; }
  var API = window.AGENDA_API || '../crm/agenda-publica.php';
  // Origen del visitante (anuncios de Meta: ?utm_source=meta&utm_campaign=...): se guarda para la cita
  var UTM = (function () {
    var k = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'], o = {}, q = new URLSearchParams(location.search), st = null;
    try { st = JSON.parse(sessionStorage.getItem('opx_utm') || 'null'); } catch (e) {}
    k.forEach(function (n) { var v = q.get(n); if (v) o[n] = v.slice(0, 120); });
    if (!o.utm_source && q.get('fbclid')) o.utm_source = 'meta';
    if (o.utm_source) { try { sessionStorage.setItem('opx_utm', JSON.stringify(o)); } catch (e) {} return o; }
    return st || {};
  })();
  function px(ev, data, id) { try { if (window.fbq) fbq('track', ev, data || {}, id ? { eventID: id } : undefined); } catch (e) {} }
  function api(a, opt) { return fetch(API + '?a=' + a, opt).then(function (r) { return r.json().catch(function () { return { ok: false, error: 'Respuesta inválida' }; }).then(function (j) { j._status = r.status; return j; }); }); }

  var cal = $('cal'); if (!cal) return;

  function off() {
    document.querySelector('.modes').style.display = 'none';
    $('calBody').style.display = 'none';
    $('off').style.display = 'block';
  }

  api('config').then(function (c) {
    if (!c || !c.tz) return off();
    S.cfg = c;
    var P = c.presencial, V = c.virtual;
    if (!P.on && !V.on) return off();
    $('mPres').textContent = hm12(P.desde) + ' – ' + hm12(P.hasta);
    $('mVirt').textContent = hm12(V.desde) + ' – ' + hm12(V.hasta);
    $('agPres').textContent = 'De ' + hm12(P.desde) + ' a ' + hm12(P.hasta);
    $('agVirt').textContent = 'De ' + hm12(V.desde) + ' a ' + hm12(V.hasta);
    if (!P.on) { var b = document.querySelector('.mode[data-modo=presencial]'); b.disabled = true; }
    if (!V.on) { var b2 = document.querySelector('.mode[data-modo=virtual]'); b2.disabled = true; }
    if (c.direccion) $('footAddr').textContent = 'Tampa · ' + c.direccion;
    var now = new Date(c.ahora * 1000);
    S.hoy = now; S.ymMin = now.getFullYear() + '-' + pad(now.getMonth() + 1);
    setModo(P.on ? 'presencial' : 'virtual', true);
  }).catch(off);

  function setModo(m, first) {
    S.modo = m; S.fecha = null; S.hora = null; S.cache = {};
    [].forEach.call(document.querySelectorAll('.mode'), function (b) {
      var on = b.dataset.modo === m; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    $('form').classList.remove('on');
    $('slotsBox').innerHTML = '<div class="hint">Elige un día disponible para ver los horarios.</div>';
    loadMonth(first ? S.ymMin : S.ym, first ? 3 : 0);
  }

  function loadMonth(ym, autoJump) {
    S.ym = ym; S.busy = true; $('calBody').classList.add('loading');
    api('disponibilidad&modo=' + S.modo + '&mes=' + ym).then(function (r) {
      S.busy = false; $('calBody').classList.remove('loading');
      if (!r.ok) { S.dias = {}; render(); $('slotsBox').innerHTML = '<div class="hint">No pudimos cargar los horarios. Intenta de nuevo en un momento.</div>'; return; }
      S.dias = r.dias || {};
      if (autoJump > 0 && !Object.keys(S.dias).length) { return loadMonth(nextYm(ym, 1), autoJump - 1); }
      render();
    }).catch(function () { S.busy = false; $('calBody').classList.remove('loading'); S.dias = {}; render(); });
  }
  function nextYm(ym, d) { var p = ym.split('-'); var t = new Date(+p[0], +p[1] - 1 + d, 1); return t.getFullYear() + '-' + pad(t.getMonth() + 1); }

  function render() {
    var p = S.ym.split('-'), y = +p[0], m = +p[1] - 1;
    $('mes').textContent = MESES[m] + ' ' + y;
    $('prev').disabled = S.ym <= S.ymMin;
    var max = new Date(S.hoy.getTime() + (S.cfg.dias_max || 60) * 86400000);
    $('next').disabled = S.ym >= max.getFullYear() + '-' + pad(max.getMonth() + 1);
    var first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), html = '';
    for (var i = 0; i < lead; i++) html += '<span></span>';
    var hoy = S.hoy.getFullYear() + '-' + pad(S.hoy.getMonth() + 1) + '-' + pad(S.hoy.getDate());
    for (var d = 1; d <= n; d++) {
      var f = S.ym + '-' + pad(d), ok = !!S.dias[f];
      var cls = 'day' + (ok ? ' ok' : '') + (f === S.fecha ? ' sel' : '') + (f === hoy ? ' today' : '');
      html += ok ? '<button type="button" class="' + cls + '" data-f="' + f + '" aria-label="' + fechaLarga(f) + '">' + d + '</button>'
                 : '<span class="' + cls + '" aria-hidden="true">' + d + '</span>';
    }
    $('days').innerHTML = html;
    if (!Object.keys(S.dias).length && !S.fecha) $('slotsBox').innerHTML = '<div class="hint">No hay horarios libres en este mes. Prueba con el mes siguiente.</div>';
  }

  $('days').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-f]'); if (!b) return;
    S.fecha = b.dataset.f; S.hora = null; $('form').classList.remove('on');
    render(); showSlots();
  });
  function showSlots() {
    var arr = S.dias[S.fecha] || [];
    var h = '<div class="slots-h">' + esc(fechaLarga(S.fecha)) + '</div><div class="slots-sub">Reunión de 1 hora · hora de Tampa</div><div class="slots">';
    arr.forEach(function (t) { h += '<button type="button" class="slot' + (t === S.hora ? ' sel' : '') + '" data-h="' + t + '">' + hm12(t) + '</button>'; });
    $('slotsBox').innerHTML = h + '</div>';
  }
  $('slotsBox').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-h]'); if (!b) return;
    S.hora = b.dataset.h; showSlots();
    var dur = S.cfg.duracion || 60;
    $('sumA').textContent = (S.modo === 'virtual' ? 'Virtual por Google Meet' : 'Presencial en Tampa') + ' · ' + fechaLarga(S.fecha);
    $('sumB').textContent = hm12(S.hora) + ' – ' + hm12(addMin(S.hora, dur)) + ' (hora de Tampa)';
    $('err').textContent = '';
    var f = $('form'); f.classList.add('on');
    setTimeout(function () { f.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 60);
  });

  [].forEach.call(document.querySelectorAll('.mode'), function (b) {
    b.addEventListener('click', function () { if (!b.disabled && b.dataset.modo !== S.modo) setModo(b.dataset.modo, false); });
  });
  $('prev').addEventListener('click', function () { if (!S.busy) loadMonth(nextYm(S.ym, -1), 0); });
  $('next').addEventListener('click', function () { if (!S.busy) loadMonth(nextYm(S.ym, 1), 0); });

  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var f = e.target, err = $('err'); err.textContent = '';
    var d = { landing: 'paginaweb', modo: S.modo, fecha: S.fecha, hora: S.hora, utm_source: UTM.utm_source || '', utm_medium: UTM.utm_medium || '', utm_campaign: UTM.utm_campaign || '', utm_content: UTM.utm_content || '' };
    ['nombre', 'telefono', 'correo', 'negocio', 'mensaje', 'web'].forEach(function (k) { d[k] = f.elements[k] ? f.elements[k].value.trim() : ''; });
    if (!S.fecha || !S.hora) { err.textContent = 'Elige un día y una hora.'; return; }
    if (d.nombre.length < 2) { err.textContent = 'Escribe tu nombre.'; f.elements.nombre.focus(); return; }
    if (d.telefono.replace(/\D/g, '').length < 7) { err.textContent = 'Escribe un teléfono válido.'; f.elements.telefono.focus(); return; }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.correo)) { err.textContent = 'Escribe un correo válido.'; f.elements.correo.focus(); return; }
    var btn = $('send'); btn.disabled = true; var old = btn.innerHTML; btn.textContent = 'Agendando…';
    api('reservar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }).then(function (r) {
      btn.disabled = false; btn.innerHTML = old;
      if (!r.ok) {
        err.textContent = r.error || 'No pudimos agendar. Intenta de nuevo.';
        if (r.refresh) { S.hora = null; $('form').classList.remove('on'); loadMonth(S.ym, 0); setTimeout(function () { if (S.dias[S.fecha]) showSlots(); }, 500); }
        return;
      }
      // Meta: registro completado (evento que optimiza la campaña), cliente potencial y cita agendada
      var pd = { content_name: 'Cita ' + (r.cita.modo || S.modo), content_category: 'Agenda Páginas web' };
      px('CompleteRegistration', pd, 'reg-' + r.cita.id); px('Lead', pd, 'lead-' + r.cita.id); px('Schedule', pd, 'cita-' + r.cita.id);
      success(r.cita, d);
    }).catch(function () { btn.disabled = false; btn.innerHTML = old; err.textContent = 'Sin conexión. Intenta de nuevo.'; });
  });

  function row(icon, html) { return '<div><svg class="i"><use href="#i-' + icon + '"/></svg><span>' + html + '</span></div>'; }
  function success(c, d) {
    document.querySelector('.modes').style.display = 'none';
    $('calBody').style.display = 'none'; $('form').classList.remove('on');
    var v = c.modo === 'virtual', h = '';
    h += row('cal', '<b>' + esc(fechaLarga(c.fecha)) + '</b><br>' + hm12(c.hora) + ' – ' + hm12(c.fin) + ' (hora de Tampa)');
    if (v) {
      h += row('video', c.meet ? 'Google Meet: <a class="meet" href="' + esc(c.meet) + '" target="_blank" rel="noopener">' + esc(c.meet) + '</a>' : 'Reunión virtual por Google Meet. Te enviaremos el enlace a tu correo.');
    } else {
      h += row('pin', c.direccion ? esc(c.direccion) : 'Presencial en Tampa. Te confirmaremos la dirección por correo.');
    }
    $('doneBox').innerHTML = h;
    $('doneTxt').textContent = c.invitacion_google ? 'Te enviamos la invitación a ' + d.correo + '. Si no la ves, revisa tu carpeta de spam.' : 'Te escribiremos a ' + d.correo + ' con los detalles.';
    var dn = $('done'); dn.classList.add('on'); dn.focus();
    cal.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('again').addEventListener('click', function () {
    $('done').classList.remove('on'); $('form').reset();
    document.querySelector('.modes').style.display = ''; $('calBody').style.display = '';
    setModo(S.modo, true);
  });
})();
