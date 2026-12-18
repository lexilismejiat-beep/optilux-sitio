# Sitio web de Optilux Consulting

Sitio estático unificado (HTML/CSS/JS a mano), armado el 16-dic-2026 a partir de la copia de optiluxboutiqueconsulting.com del 7-dic-2026.

| Ruta | Página |
|---|---|
| `/` | Inicio (consultoría, agenda) |
| `/paginaweb/` | Páginas web con efectos 3D (Three.js) |
| `/portafolio/` | Planes y precios (+ PDF) |
| `/bienvenida/` | Guía para clientes nuevos (accesos de Meta, ES/EN/PT) |
| `/landingpage/` | Redirige a `/` conservando `?utm_...` |

- `comun/sitio.css`: pie y menú comunes a todas las páginas.
- Agenda: las páginas llaman a `/crm/agenda-publica.php`; en Vercel `vercel.json` lo envía a `api/agenda.js`, que reenvía las citas al CRM de Hostinger (`_herramientas/agenda-publica.php` es la versión PHP para un hosting con PHP).
- `_herramientas/build.py`: script que generó este sitio desde la copia original.

Pendiente: 12 imágenes `paginaweb/img/modelos/*.webp` que la copia del 7-dic no capturó.

- Meta Pixel: 1482941046594540 en todas las páginas (PageView + Contact al tocar WhatsApp).
