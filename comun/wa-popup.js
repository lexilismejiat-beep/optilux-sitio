/* Pop-up de WhatsApp: aparece a los 3 s solo en la primera visita.
   Para volver a verlo: añade ?popup=1 a la URL, o borra la clave de localStorage. */
(function () {
  var CLAVE = 'optilux_wa_popup_visto';
  var ESPERA = 3000;
  var URL_WA = 'https://wa.me/18133379672?text=Hola%20Optilux%2C%20quiero%20impulsar%20mi%20negocio!';

  var forzar = /[?&]popup=1\b/.test(location.search);
  function visto() { try { return localStorage.getItem(CLAVE) === '1'; } catch (_) { return false; } }
  function marcar() { try { localStorage.setItem(CLAVE, '1'); } catch (_) {} }

  if (visto() && !forzar) return;

  // Si la persona ya pulsa un botón de WhatsApp antes de los 3 s, no hace falta el pop-up.
  var cancelado = false;
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a[href*="wa.me/"]') && !e.target.closest('.owp')) { cancelado = true; marcar(); }
  }, true);

  var css =
    '.owp{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(5,8,28,.55);opacity:0;transition:opacity .25s ease}' +
    '.owp.on{opacity:1}' +
    '.owp-card{position:relative;width:100%;max-width:400px;background:#0F1638;color:#F4F1EA;border:1px solid #242E66;border-radius:24px;padding:28px 26px 22px;box-shadow:0 30px 70px rgba(5,8,28,.5);font:16px/1.5 "DM Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;text-align:center;transform:translateY(14px) scale(.98);transition:transform .3s cubic-bezier(.2,.8,.2,1)}' +
    '.owp.on .owp-card{transform:none}' +
    '.owp-logo{width:56px;height:56px;border-radius:14px;display:block;margin:0 auto 14px;object-fit:cover}' +
    '.owp-t{margin:0 0 8px;font:800 24px/1.15 "Bricolage Grotesque","DM Sans",system-ui,sans-serif;color:#fff}' +
    '.owp-p{margin:0 0 20px;color:#B3BCD6}' +
    '.owp-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:54px;border-radius:40px;background:#25D366;color:#fff;font:700 17px "DM Sans",system-ui,sans-serif;text-decoration:none;box-shadow:0 12px 30px rgba(37,211,102,.28);transition:transform .15s}' +
    '.owp-btn:hover{transform:translateY(-1px)}' +
    '.owp-btn svg{width:24px;height:24px;flex:none}' +
    '.owp-no{margin-top:12px;background:none;border:0;color:#8f9bbb;font:500 14px "DM Sans",system-ui,sans-serif;cursor:pointer;padding:8px 12px}' +
    '.owp-no:hover{color:#fff}' +
    '.owp-x{position:absolute;top:10px;right:10px;width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:#8f9bbb;font-size:26px;line-height:1;cursor:pointer}' +
    '.owp-x:hover{background:rgba(255,255,255,.08);color:#fff}' +
    '.owp :focus-visible{outline:2px solid #FFC857;outline-offset:3px}' +
    '@media (max-width:560px){.owp{align-items:flex-end;padding:12px}.owp-card{max-width:none;border-radius:22px;padding:24px 20px 16px}.owp-t{font-size:22px}}' +
    '@media (prefers-reduced-motion:reduce){.owp,.owp-card{transition:none}}';

  var icono = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.05-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.04 21.5h-.01a9.45 9.45 0 0 1-4.82-1.32l-.35-.21-3.58.94.96-3.49-.23-.36a9.43 9.43 0 0 1-1.45-5.03c0-5.22 4.25-9.47 9.48-9.47 2.53 0 4.91.99 6.7 2.78a9.4 9.4 0 0 1 2.77 6.7c0 5.22-4.25 9.46-9.47 9.46zm8.06-17.53A11.32 11.32 0 0 0 12.04.63C5.76.63.65 5.74.65 12.02c0 2.01.52 3.97 1.52 5.69L.55 23.6l6.03-1.58a11.36 11.36 0 0 0 5.45 1.39h.01c6.28 0 11.39-5.11 11.39-11.39 0-3.04-1.18-5.9-3.33-8.05z"/></svg>';

  function mostrar() {
    if (cancelado || (visto() && !forzar) || document.querySelector('.owp')) return;
    marcar();

    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var previo = document.activeElement;
    var caja = document.createElement('div');
    caja.className = 'owp';
    caja.innerHTML =
      '<div class="owp-card" role="dialog" aria-modal="true" aria-labelledby="owp-t" aria-describedby="owp-p">' +
        '<button class="owp-x" type="button" aria-label="Cerrar">&times;</button>' +
        '<img class="owp-logo" src="/assets/img/logo-optilux.jpg" alt="" width="56" height="56">' +
        '<h2 class="owp-t" id="owp-t">¿Hablamos por WhatsApp?</h2>' +
        '<p class="owp-p" id="owp-p">Cuéntanos de tu negocio y agenda tu llamada, presencial en Tampa o virtual.</p>' +
        '<a class="owp-btn" href="' + URL_WA + '" target="_blank" rel="noopener">' + icono + 'Escribir por WhatsApp</a>' +
        '<button class="owp-no" type="button">Ahora no</button>' +
      '</div>';
    document.body.appendChild(caja);

    function cerrar() {
      caja.classList.remove('on');
      document.removeEventListener('keydown', teclas);
      setTimeout(function () { caja.remove(); }, 260);
      if (previo && previo.focus) { try { previo.focus(); } catch (_) {} }
    }
    function teclas(e) {
      if (e.key === 'Escape') { cerrar(); return; }
      if (e.key === 'Tab') { // mantener el foco dentro del pop-up
        var f = caja.querySelectorAll('button,a');
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    }

    caja.querySelector('.owp-x').addEventListener('click', cerrar);
    caja.querySelector('.owp-no').addEventListener('click', cerrar);
    caja.addEventListener('click', function (e) { if (e.target === caja) cerrar(); });
    document.addEventListener('keydown', teclas);
    caja.querySelector('.owp-btn').addEventListener('click', function () {
      if (window.fbq) { try { fbq('track', 'Contact', { content_name: 'Pop-up WhatsApp' }); } catch (_) {} }
      cerrar();
    });

    requestAnimationFrame(function () {
      caja.classList.add('on');
      caja.querySelector('.owp-btn').focus({ preventScroll: true });
    });
  }

  function iniciar() { setTimeout(mostrar, ESPERA); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
