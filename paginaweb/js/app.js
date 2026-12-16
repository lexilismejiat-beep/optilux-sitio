/* Optilux · interacción de la landing */
(function(){
  'use strict';
  var MSG = 'Quiero mi propuesta gratis para una página web profesional con efectos 3D.';
  /* el mensaje de la agenda se rellena solo si está vacío (o si es el que pusimos nosotros) */
  var ultimoMsg = '';
  window.OPX = { msg: function(t){ var ta = document.getElementById('f-msg'); if(!ta) return; if(!ta.value.trim() || ta.value === ultimoMsg){ ta.value = t; ultimoMsg = t; } } };
  function $(s,c){ return (c||document).querySelector(s); }
  function $$(s,c){ return Array.prototype.slice.call((c||document).querySelectorAll(s)); }
  var movil = window.matchMedia('(max-width:760px)');
  var hover = window.matchMedia('(hover:hover) and (pointer:fine)');
  var reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* botones que llevan a la agenda */
  $$('[data-ag]').forEach(function(a){ a.addEventListener('click', function(){ window.OPX.msg(MSG); }); });

  /* cabecera */
  var cab = $('#cab');
  function alScroll(){ cab.classList.toggle('solida', window.scrollY > 30); }
  alScroll(); window.addEventListener('scroll', alScroll, {passive:true});

  /* menú móvil */
  var burger = $('#burger'), menu = $('#movil');
  function cerrarMenu(){ menu.hidden = true; burger.setAttribute('aria-expanded','false'); burger.setAttribute('aria-label','Abrir menú'); }
  burger.addEventListener('click', function(){
    var abrir = menu.hidden;
    menu.hidden = !abrir;
    burger.setAttribute('aria-expanded', String(abrir));
    burger.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
  });
  $$('a', menu).forEach(function(a){ a.addEventListener('click', cerrarMenu); });

  document.addEventListener('keydown', function(e){
    if (e.key === 'Escape' && !menu.hidden) {
      cerrarMenu();
      burger.focus();
    }
  });
  var escritorio = window.matchMedia('(min-width:1181px)');
  if (escritorio.addEventListener) escritorio.addEventListener('change', function(e){
    if (e.matches) cerrarMenu();
  });

  /* ---------- galería de modelos ---------- */
  var MODELOS = window.OPX_MODELOS || [];
  var galeria = $('#galeria'), filtros = $('#filtros'), cuenta = $('#galeriaCuenta');
  var filtro = 'Todos', expandido = false, lista = [];
  var LIMITE = 9;
  var tipos = ['Todos'];
  MODELOS.forEach(function(m){ if(tipos.indexOf(m.t) < 0) tipos.push(m.t); });
  filtros.innerHTML = tipos.map(function(t){
    var n = t === 'Todos' ? MODELOS.length : MODELOS.filter(function(m){ return m.t === t; }).length;
    return '<button type="button" class="filtro" aria-pressed="'+(t==='Todos')+'" data-t="'+t+'">'+t+'<small>'+n+'</small></button>';
  }).join('');
  var mas = document.createElement('div');
  mas.className = 'mas-modelos';
  mas.innerHTML = '<button type="button" class="btn linea grande" id="verMas"></button>';
  galeria.parentNode.insertBefore(mas, galeria.nextSibling);
  var verMas = $('#verMas');

  function corto(n){ return n.split('·')[0].trim(); }
  function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function pintarGaleria(){
    lista = MODELOS.filter(function(m){ return filtro === 'Todos' || m.t === filtro; });
    var limitar = !movil.matches && !expandido && lista.length > LIMITE;
    var ver = limitar ? lista.slice(0, LIMITE) : lista;
    galeria.innerHTML = ver.map(function(m, i){
      return '<button type="button" class="mod" data-i="'+i+'" aria-label="Ver modelo '+esc(m.n)+'">'+
        '<div class="nav-falsa"><i></i><i></i><i></i><span>'+esc(corto(m.n))+'</span></div>'+
        '<div class="mod-pantalla"><img src="img/modelos/'+m.s+'.webp" alt="" loading="lazy" width="640" height="400"></div>'+
        '<span class="mod-ver">Ver completa</span>'+
        '<div class="mod-info"><span class="mod-tipo">'+esc(m.t)+'</span><b>'+esc(m.n)+'</b><span class="d">'+esc(m.d)+'</span></div>'+
      '</button>';
    }).join('');
    mas.hidden = !limitar && !(expandido && !movil.matches && lista.length > LIMITE);
    verMas.textContent = limitar ? 'Ver los '+lista.length+' modelos' : 'Ver menos modelos';
    galeria.scrollLeft = 0;
    contar();
    if(hover.matches) $$('.mod', galeria).forEach(prepararTarjeta);
  }

  function prepararTarjeta(el){
    var m = lista[+el.dataset.i];
    var pant = $('.mod-pantalla', el);
    if(m.l){
      el.addEventListener('mouseenter', function(){
        var larga = $('img.larga', pant);
        if(!larga){
          larga = new Image();
          larga.className = 'larga'; larga.alt = '';
          larga.style.opacity = '0'; larga.style.transition = 'opacity .4s, transform 6s cubic-bezier(.35,0,.25,1)';
          larga.onload = function(){ ajustar(); larga.style.opacity = '1'; };
          larga.src = 'img/modelos/'+m.s+'-l.webp';
          pant.appendChild(larga);
        } else ajustar();
        function ajustar(){
          var baja = Math.max(0, larga.getBoundingClientRect().height - pant.clientHeight);
          larga.style.setProperty('--baja', (-baja)+'px');
          larga.style.transitionDuration = '.4s, '+Math.min(9, Math.max(2.5, baja/320))+'s';
        }
      });
    }
    /* inclinación 3D */
    if(reducir) return;
    el.addEventListener('mousemove', function(e){
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left)/r.width - .5, y = (e.clientY - r.top)/r.height - .5;
      el.style.transform = 'perspective(900px) rotateY('+(x*9)+'deg) rotateX('+(-y*7)+'deg) translateY(-6px)';
    });
    el.addEventListener('mouseleave', function(){ el.style.transform = ''; });
  }

  filtros.addEventListener('click', function(e){
    var b = e.target.closest('.filtro'); if(!b) return;
    filtro = b.dataset.t; expandido = false;
    $$('.filtro', filtros).forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
    pintarGaleria();
  });
  verMas.addEventListener('click', function(){
    var estaba = expandido;
    expandido = !expandido; pintarGaleria();
    if(estaba) document.getElementById('modelos').scrollIntoView({behavior: reducir ? 'auto' : 'smooth'});
  });
  galeria.addEventListener('click', function(e){
    var b = e.target.closest('.mod'); if(b) abrirVisor(+b.dataset.i, b);
  });
  movil.addEventListener && movil.addEventListener('change', pintarGaleria);

  /* carruseles móviles: botones y contador */
  function pasoCarrusel(c){ var h = c.firstElementChild; return h ? h.getBoundingClientRect().width + 14 : c.clientWidth; }
  $$('[data-nav-de]').forEach(function(nav){
    var c = document.getElementById(nav.dataset.navDe);
    $$('.carr-b', nav).forEach(function(b){
      b.addEventListener('click', function(){ c.scrollBy({left: pasoCarrusel(c) * +b.dataset.dir, behavior: reducir ? 'auto' : 'smooth'}); });
    });
  });
  function contar(){
    if(!cuenta) return;
    var n = galeria.children.length; if(!n){ cuenta.textContent = ''; return; }
    var i = Math.round(galeria.scrollLeft / pasoCarrusel(galeria));
    cuenta.textContent = Math.min(n, i+1)+' / '+n;
  }
  galeria.addEventListener('scroll', function(){ window.requestAnimationFrame(contar); }, {passive:true});

  /* visor */
  var visorMsg = '', visor = $('#visor'), vImg = $('#visorImg'), vScroll = $('#visorScroll'), vActual = 0, vOrigen = null;
  function cargarVisor(i){
    vActual = (i + lista.length) % lista.length;
    var m = lista[vActual];
    vImg.removeAttribute('src');
    vImg.src = 'img/modelos/'+m.s+(m.l ? '-l' : '')+'.webp';
    vImg.alt = 'Vista de la página '+m.n;
    vScroll.scrollTop = 0;
    $('#visorUrl').textContent = corto(m.n);
    $('#visorTipo').textContent = m.t;
    $('#visorTit').textContent = m.n;
    $('#visorDesc').textContent = m.d;
    visorMsg = 'Vi el modelo "'+m.n+'" y quiero una página así para mi negocio. ¿Me hacen la propuesta gratis?';
  }
  function abrirVisor(i, origen){
    vOrigen = origen || null;
    cargarVisor(i);
    visor.hidden = false;
    document.body.style.overflow = 'hidden';
    $('#visorCerrar').focus();
  }
  function cerrarVisor(){
    visor.hidden = true;
    document.body.style.overflow = '';
    if(vOrigen) vOrigen.focus();
  }
  $('#visorCerrar').addEventListener('click', cerrarVisor);
  $('#visorWa').addEventListener('click', function(){ window.OPX.msg(visorMsg); visor.hidden = true; document.body.style.overflow = ''; });
  $('#visorAnt').addEventListener('click', function(){ cargarVisor(vActual-1); });
  $('#visorSig').addEventListener('click', function(){ cargarVisor(vActual+1); });
  visor.addEventListener('click', function(e){ if(e.target === visor) cerrarVisor(); });
  document.addEventListener('keydown', function(e){
    if(visor.hidden) return;
    if(e.key === 'Escape') cerrarVisor();
    else if(e.key === 'ArrowRight') cargarVisor(vActual+1);
    else if(e.key === 'ArrowLeft') cargarVisor(vActual-1);
    else if(e.key === 'Tab'){
      var f = $$('button, a[href]', visor).filter(function(x){ return x.offsetParent !== null; });
      var a = f[0], z = f[f.length-1];
      if(e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
      else if(!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
    }
  });

  pintarGaleria();

  /* ---------- demo: edítala tú mismo ---------- */
  var dm = {
    logo: $('#dmLogo'), titulo: $('#dmTitulo'), texto: $('#dmTexto'),
    foto: $('#dmFoto'), hero: $('#dmHero'), url: $('#dmUrl'), sitio: $('.demo-sitio')
  };
  function destello(el){ el.classList.remove('cambio'); void el.offsetWidth; el.classList.add('cambio'); }
  function vincular(idIn, el, defecto, alCambiar){
    var i = document.getElementById(idIn);
    i.addEventListener('input', function(){
      el.textContent = i.value.trim() || defecto;
      if(alCambiar) alCambiar(i.value);
    });
  }
  vincular('pNombre', dm.logo, 'Tu negocio', function(v){
    var d = (v || 'tunegocio').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
    dm.url.textContent = (d || 'tunegocio') + '.com';
  });
  vincular('pTitulo', dm.titulo, 'Tu título aquí');
  vincular('pTexto', dm.texto, 'Escribe aquí lo que quieras contar.');
  function ponerFoto(n){ dm.foto.style.backgroundImage = 'url(img/demo/'+n+'.webp)'; }
  ponerFoto('postre');
  function grupoRadio(sel, alElegir){
    var bs = $$(sel);
    bs.forEach(function(b, idx){
      b.addEventListener('click', function(){
        bs.forEach(function(x){ x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
        alElegir(b); destello(dm.sitio);
      });
      b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1;
      b.addEventListener('keydown', function(e){
        var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0);
        if(!d) return; e.preventDefault();
        var n = bs[(idx + d + bs.length) % bs.length]; n.focus(); n.click();
      });
    });
  }
  grupoRadio('.fotos button', function(b){ ponerFoto(b.dataset.foto); });
  grupoRadio('.colores button', function(b){ dm.hero.style.setProperty('--marca', b.dataset.color); });

  /* ---------- aparición al hacer scroll ---------- */
  if('IntersectionObserver' in window && !reducir){
    var obs = new IntersectionObserver(function(es){
      es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('visto'); obs.unobserve(e.target); } });
    }, {rootMargin:'0px 0px -8% 0px'});
    $$('.tit, .anuncio-in, .demo, .tarjeta-precio, .incluye-txt, .faq, .contacto-in, .editala-lista, .pasos').forEach(function(el){
      el.classList.add('revela'); obs.observe(el);
    });
  }

  $('#anio').textContent = new Date().getFullYear();
})();
