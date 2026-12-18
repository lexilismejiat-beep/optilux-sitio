# YudaPro Cleaning · sitio web

Sitio de servicios de YudaPro Cleaning (limpieza de casas, limpieza profunda, antes y después de reuniones, mudanzas y oficinas en Tampa, FL). Estático: `index.html`, `styles.css`, `main.js` e `img/`.

## Idiomas
Español por defecto, inglés con el botón ES/EN o con `?lang=en` en el enlace (útil para los anuncios en inglés). Los textos en español están en `index.html`; los de inglés en el objeto `EN` de `main.js`.

## Cotizaciones por WhatsApp
- No hay formulario. Todos los botones de cotizar, las tarjetas de servicio y la tarjeta final abren WhatsApp al (813) 460-5402 con un mensaje ya escrito, en el idioma de la página y con el servicio elegido.
- El número está en `CONFIG.whatsapp` de `main.js` (solo dígitos, con el 1 de EE. UU.).

## Material
- Fotos y video: los que mandó el cliente (Drive, carpeta "#2 YudaPro Cleaning"). La foto del lavabo está recortada para quitar a la persona del espejo. El inicio no lleva foto: usa el video del recorrido dentro de un celular.
- No se usan las imágenes "sucias" hechas con IA ni se dice que las fotos son trabajos de YudaPro.
- Sin precios, garantías, licencias ni seguros (reglas del cliente).

## Animación
GSAP 3.12 + ScrollTrigger y Lenis (scroll suave), copiados en `vendor/` para no depender de CDNs. Entrada del inicio por líneas, burbujas flotando, cinta amarilla que acelera con el scroll, servicios en carril horizontal fijo (escritorio), frase fija que se ilumina palabra por palabra, pasos con línea de progreso, foto que se abre con máscara y "Tampa" gigante que se desliza. Todo se apaga con "reducir movimiento".

## Probar en local
```
cd landings-clientes/yudapro
python3 -m http.server 8080
```
Abrir http://localhost:8080
