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
- Agenda: las páginas llaman a `/crm/agenda-publica.php`. En un hosting con PHP, `crm/agenda-publica.php` reenvía las citas al CRM de Hostinger. En hosting estático la agenda muestra el aviso de WhatsApp/Instagram.
- `_herramientas/build.py`: script que generó este sitio desde la copia original.

Pendiente: 12 imágenes `paginaweb/img/modelos/*.webp` que la copia del 7-dic no capturó.
