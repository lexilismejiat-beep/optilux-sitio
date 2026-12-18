import os, re, shutil, sys
SRC, OUT = sys.argv[1], sys.argv[2]
shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(OUT)
# 1) Inicio = landing (con sus assets en la raíz)
shutil.copytree(f'{SRC}/landingpage/assets', f'{OUT}/assets')
shutil.copy(f'{SRC}/landingpage/index.html', f'{OUT}/index.html')
for d in ['paginaweb', 'portafolio', 'bienvenida']:
    shutil.copytree(f'{SRC}/{d}', f'{OUT}/{d}')
os.makedirs(f'{OUT}/comun'); os.makedirs(f'{OUT}/crm'); os.makedirs(f'{OUT}/landingpage')

PAGES = [('/', 'Inicio'), ('/paginaweb/', 'Páginas web'), ('/portafolio/', 'Planes y precios'), ('/bienvenida/', 'Clientes nuevos')]
def links(cur, cls=''):
    return ''.join(f'<a{cls} href="{u}"' + (' aria-current="page"' if u == cur else '') + f'>{t}</a>' for u, t in PAGES)
WA = 'https://wa.me/18133379672?text=Hola%20Optilux%2C%20quiero%20impulsar%20mi%20negocio!'
def footer(cur):
    return f'''
<div class="sx-pie" role="navigation" aria-label="Sitio Optilux">
  <div class="sx-pie-in">
    <a class="sx-marca" href="/"><img src="/assets/img/logo-optilux.jpg" alt="" width="40" height="35"><span>OPTILUX<small>Consulting LLC · Tampa, FL</small></span></a>
    <nav class="sx-links">{links(cur)}<a href="/#agenda">Agendar llamada</a></nav>
    <div class="sx-redes"><a href="{WA}" target="_blank" rel="noopener">WhatsApp</a><a href="https://instagram.com/optilux_consultingllc" target="_blank" rel="noopener">Instagram</a></div>
  </div>
</div>
'''
HEAD = '<link rel="stylesheet" href="/comun/sitio.css">\n<script>window.AGENDA_API="/crm/agenda-publica.php";</script>\n'
OFF_EXTRA = ' o por <a href="https://wa.me/18133379672" target="_blank" rel="noopener">WhatsApp</a>'

def edit(path, cur, fn):
    s = open(path, encoding='utf8').read()
    s = s.replace('</head>', HEAD + '</head>', 1)
    s = fn(s)
    s = s.replace('</body>', footer(cur) + '</body>', 1)
    open(path, 'w', encoding='utf8').write(s)

def must(s, old, new):
    assert old in s, old[:60]
    return s.replace(old, new, 1)

# Inicio
def f_home(s):
    s = re.sub(r'<nav class="nav" aria-label="Principal">.*?</nav>',
               '<nav class="nav" aria-label="Principal">\n      <a href="#servicios">Qué hacemos</a>\n      ' + links('/')[len('<a href="/" aria-current="page">Inicio</a>'):] + '\n    </nav>', s, 1, re.S)
    s = must(s, '@optilux_consultingllc</a> y coordinamos', '@optilux_consultingllc</a>' + OFF_EXTRA + ' y coordinamos')
    return s
edit(f'{OUT}/index.html', '/', f_home)

# Páginas web
def f_pw(s):
    s = re.sub(r'<nav class="cab-nav" aria-label="Principal">.*?</nav>',
               '<nav class="cab-nav" aria-label="Principal">\n    <a href="/">Inicio</a>\n    <a href="#modelos">Modelos</a>\n    <a href="#sistema">Tu sistema</a>\n    <a href="#preguntas">Preguntas</a>\n    <a href="/portafolio/">Planes y precios</a>\n    <a href="/bienvenida/">Clientes nuevos</a>\n  </nav>', s, 1, re.S)
    s = must(s, '<nav class="movil" id="movil" hidden aria-label="Menú móvil">\n', '<nav class="movil" id="movil" hidden aria-label="Menú móvil">\n  <a href="/">Inicio</a><a href="/portafolio/">Planes y precios</a><a href="/bienvenida/">Clientes nuevos</a>\n')
    s = must(s, '@optilux_consultingllc</a> y coordinamos', '@optilux_consultingllc</a>' + OFF_EXTRA + ' y coordinamos')
    return s
edit(f'{OUT}/paginaweb/index.html', '/paginaweb/', f_pw)

# Portafolio
def f_pf(s):
    s = re.sub(r'<nav aria-label="Portafolio">.*?</nav>',
               '<nav aria-label="Principal">\n        <a href="/">Inicio</a>\n        <a href="/paginaweb/">Páginas web</a>\n        <a href="#planes">Planes</a>\n        <a href="#comparar">Comparar</a>\n      </nav>', s, 1, re.S)
    s = s.replace('href="/landingpage/"', 'href="/#agenda"')
    s = re.sub(r'<footer><div class="wrap footer-inner">.*?</footer>', '', s, count=1, flags=re.S)
    return s
edit(f'{OUT}/portafolio/index.html', '/portafolio/', f_pf)

# Bienvenida
def f_bv(s):
    s = must(s, '<div class="langs notranslate"', '<nav class="sx-top notranslate" aria-label="Principal"><a href="/">Inicio</a><a href="/paginaweb/">Páginas web</a><a href="/portafolio/">Planes</a></nav>\n    <div class="langs notranslate"')
    return s
edit(f'{OUT}/bienvenida/index.html', '/bienvenida/', f_bv)

# /landingpage/: misma página que el inicio, con rutas absolutas a /assets/
_lp = open(f'{OUT}/index.html', encoding='utf8').read()
_lp = re.sub(r'(src|href)="assets/', r'\1="/assets/', _lp)
open(f'{OUT}/landingpage/index.html', 'w', encoding='utf8').write(_lp)
_OLD_REDIRECT = ('''<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Optilux Consulting</title>
<meta name="robots" content="noindex"><link rel="canonical" href="/">
<script>location.replace('/'+location.search+location.hash);</script>
<meta http-equiv="refresh" content="0;url=/"></head><body><a href="/">Ir a Optilux Consulting</a></body></html>''')
