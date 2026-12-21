# Entrega · MATIZ (sitio de demostración)

- **Repositorio:** https://github.com/fuentesivana35-sketch/matiz-cafeteria (privado)
- **Rama:** main · **Commit publicado:** 727976a
- **Ambiente:** solo código en GitHub. **No está desplegado**: no hay URL pública, hosting ni dominio.
- **Tipo de sitio:** estático (HTML, CSS, JS). No hay build ni variables de entorno ni secretos.

## Verificado
- `verificar.py` de la skill: sin errores (10 MB; 3.5 MB de cuadros móviles).
- Navegador (Chrome) en 1440, 820 y 390 px: sin errores de consola ni desbordes; carrito y mensaje de WhatsApp correctos; teclado y `prefers-reduced-motion`.

## No verificado / pendiente
- Despliegue y pruebas en un ambiente publicado.
- Formulario de contacto: está en `demo: true` y no envía nada. Falta un correo real y activar FormSubmit.
- Datos de contacto, menú y precios son ejemplos (editar `config.js` y `menu.js`).

## Mantenimiento
Editar `config.js`, `menu.js`, `index.html`, `estilo.css`; commit y push a `main`.

## Volver a una versión anterior
`git log --oneline` para ver los commits y `git revert <commit>` para deshacer uno sin perder historial.

## Si se publica después
Vercel, Netlify o GitHub Pages sirven la carpeta raíz tal cual (sin comando de build). GitHub Pages en repos privados requiere un plan de pago; la alternativa es hacer el repo público: `gh repo edit fuentesivana35-sketch/matiz-cafeteria --visibility public --accept-visibility-change-consequences`.
