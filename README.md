# MATIZ · sitio de demostración

Sitio web cinematográfico para una cafetería de especialidad ficticia: el scroll reproduce un video de apertura, menú por categorías y carrito que envía el pedido por WhatsApp.

> **Prototipo.** El menú, los precios, la disponibilidad y todos los datos de contacto (WhatsApp, correo, dirección, horarios, teléfono, Instagram) son ejemplos. Las fotos de bebidas y espacios están generadas por IA.

## Ver el sitio en local

```bash
python -m http.server 4173
# abrir http://127.0.0.1:4173/
```

Es HTML, CSS y JavaScript estáticos: no hay build ni dependencias. Las fuentes (Syne, DM Sans, DM Serif Display) se cargan desde Google Fonts.

## Qué editar

| Archivo | Para qué |
|---|---|
| `config.js` | Nombre, número de WhatsApp (solo dígitos con código de país), correo del formulario, `demo: true/false` |
| `menu.js` | Categorías, productos, precios y disponibilidad (`ok`, `poco`, `agotado`) |
| `index.html` | Textos y secciones |
| `estilo.css` | Colores y fuentes (tokens al inicio): ladrillo `#A3442B`, terracota `#C76C4A`, crema `#F3E9D8`, espresso `#33231E` |
| `assets/frames/` | 160 cuadros del video de apertura (WebP, escritorio y móvil) |

El formulario de contacto no envía nada mientras `contato.demo` sea `true`. Con un correo real, poner `demo: false`; FormSubmit pide activar la dirección la primera vez.
