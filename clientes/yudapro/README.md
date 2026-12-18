# YudaPro Cleaning · sitio web

Sitio de servicios de YudaPro Cleaning (limpieza de casas, limpieza profunda, antes y después de reuniones, mudanzas y oficinas en Tampa, FL). Estático: `index.html`, `styles.css`, `main.js` e `img/`.

## Idiomas
Español por defecto, inglés con el botón ES/EN o con `?lang=en` en el enlace (útil para los anuncios en inglés). Los textos en español están en `index.html`; los de inglés en el objeto `EN` de `main.js`.

## Formulario de cotización
- Con `CONFIG.endpoint` y `CONFIG.clave` vacíos (como está ahora), el botón abre un mensaje de texto al (813) 460-5402 con los datos del cliente.
- Para que cada solicitud entre como prospecto al CRM, pon en `main.js` la URL de `/api/leads` del CRM y la clave de leads. Ojo: hoy ese endpoint guarda los prospectos en Ventas de Optilux, junto a los de la agencia; la nota lleva "Servicio: …" y el negocio "YudaPro Cleaning" para distinguirlos.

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
