import re, sys
p = sys.argv[1]
s = open(p, encoding='utf8').read()
WA = 'https://wa.me/18133379672?text=Hola%20Optilux%2C%20quiero%20impulsar%20mi%20negocio!'
A = f'href="{WA}" target="_blank" rel="noopener" data-wa'
ICON = '<svg class="i wa-ic" viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg>'
SYMBOL = '<symbol id="i-wa" viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2m0 1.67c4.54 0 8.24 3.7 8.24 8.24s-3.7 8.24-8.24 8.24c-1.48 0-2.93-.4-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24M8.53 7.33c-.16 0-.43.06-.66.31-.22.25-.87.86-.87 2.07s.89 2.39 1 2.56c.14.17 1.76 2.67 4.25 3.73.59.27 1.05.42 1.41.53.59.19 1.13.16 1.56.1.48-.07 1.46-.6 1.67-1.18s.21-1.07.15-1.18c-.07-.1-.23-.16-.48-.27-.25-.14-1.47-.74-1.69-.82-.23-.08-.37-.12-.56.12-.16.25-.64.81-.78.97-.15.17-.29.19-.53.07-.26-.13-1.06-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.12-.24-.01-.39.11-.5.11-.11.27-.29.37-.44.13-.14.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.11-.56-1.35-.77-1.84-.2-.48-.4-.42-.56-.43h-.47"/></symbol>'
def must(old, new, n=1):
    global s
    assert s.count(old) >= 1, old[:70]
    s = s.replace(old, new) if n == 0 else s.replace(old, new, n)

# icono WhatsApp en el sprite SVG
m = re.search(r'<symbol id="i-', s); assert m
s = s[:m.start()] + SYMBOL + s[m.start():]

# barra superior
must('<a class="btn btn-sm" href="#agenda">Agendar llamada</a>', f'<a class="btn btn-sm btn-wa-top" {A}>{ICON}Agenda tu llamada</a>')
# portada: botón grande
must('<a class="btn" href="#agenda">Agendar mi llamada <svg class="i"><use href="#i-arrow"/></svg></a>',
     f'<a class="btn btn-xl btn-pulse" {A}>{ICON}Agenda tu llamada</a>')
must('<a class="btn btn-ghost" href="#metodo">Ver cómo trabajamos</a>',
     '<a class="btn btn-ghost" href="#metodo">Ver cómo trabajamos</a>\n      </div>\n      <p class="cta-note rv d3">Te respondemos por WhatsApp al <b>+1 (813) 337-9672</b> y elegimos juntos el día y la hora.</p>\n      <div hidden>')
# soluciones
must('<a class="btn" href="#agenda">Hablemos de este camino</a>', f'<a class="btn" {A}>{ICON}Agenda tu llamada</a>')
must('<a class="btn btn-dark" href="#agenda">Hablemos de este camino</a>', f'<a class="btn btn-dark" {A}>{ICON}Agenda tu llamada</a>')
# pie y barra flotante
must('<a href="#agenda">Agendar llamada</a></div>', f'<a {A}>Agenda tu llamada</a></div>')
must('<a class="btn" href="#agenda">Agendar</a></div>', f'<a class="btn" {A}>{ICON}Agendar</a></div>')
must('<span>Agenda tu llamada<small>1 hora · Tampa o virtual</small></span>', '<span>Agenda tu llamada<small>Por WhatsApp · Tampa o virtual</small></span>')
must('<a href="/#agenda">Agendar llamada</a>', f'<a {A}>Agenda tu llamada</a>')

# sección agenda: tarjeta de WhatsApp en lugar del calendario del CRM
s = re.sub(r'<h2 class="rv d1" style="margin-top:20px">Elige el día y la hora\..*?</h2>',
    '<h2 class="rv d1" style="margin-top:20px">Escríbenos por WhatsApp. <span class="serif gold">Nosotros hacemos el resto.</span></h2>', s, count=1, flags=re.S)
s = s.replace('<p class="lead rv d2" style="margin-top:20px">Reserva una reunión de 1 hora con Optilux para conocer tu negocio y ver cómo llenar tu agenda de clientes.</p>',
    '<p class="lead rv d2" style="margin-top:20px">Agenda una reunión de 1 hora con Optilux para conocer tu negocio y ver cómo llenar tu agenda de clientes. Te contestamos por WhatsApp y elegimos juntos el día y la hora.</p>', 1)
i = s.index('<div class="cal rv d1" id="cal"'); j = s.index('</section>', i)
card = f'''<div class="wa-card rv d1">
      <span class="wa-badge">{ICON}</span>
      <h3>Agenda tu llamada</h3>
      <p>Un mensaje y listo. Te respondemos con los horarios disponibles.</p>
      <a class="btn btn-xl btn-pulse" {A}>{ICON}Agenda tu llamada</a>
      <p class="wa-num">WhatsApp <b>+1 (813) 337-9672</b></p>
    </div>
  </div>
'''
s = s[:i] + card + s[j:]
s = s.replace('<script src="assets/js/agenda.js" defer></script>', '')
s = s.replace('<script src="/assets/js/agenda.js" defer></script>', '')
# Pixel de Meta: evento Contact al tocar cualquier botón de WhatsApp
s = s.replace('</body>', '''<a class="wa-float" href="''' + WA + '''" target="_blank" rel="noopener" data-wa aria-label="Agenda tu llamada por WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-wa"/></svg><span>Agenda tu llamada</span></a>
<script>document.addEventListener('click',function(e){var a=e.target.closest('[data-wa]');if(a&&window.fbq){try{fbq('track','Contact',{content_name:'Agenda tu llamada (WhatsApp)'})}catch(_){}}});</script>
</body>''', 1)
open(p, 'w', encoding='utf8').write(s)
print('ok', s.count('data-wa'))
