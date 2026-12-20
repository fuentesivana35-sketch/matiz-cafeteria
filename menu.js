/*
  Menú de MATIZ (datos de EJEMPLO para el prototipo). Edita precios, descripciones y disponibilidad aquí.
  disponibilidad: "ok" (disponible) | "poco" (pocas piezas) | "agotado"
  icono: símbolo SVG usado cuando no hay foto (taza, vaso, te, pastel, croissant, galleta, rol)
  foto: ruta de la imagen (solo bebidas de autor)
*/
window.SITE = window.SITE || {};
window.SITE.menu = [
  {
    id: "autor",
    titulo: "Bebidas de autor",
    destacada: true,
    items: [
      { id: "matiz-latte", nombre: "MATIZ LATTE", desc: "Espresso, leche cremosa, vainilla tostada y un toque de canela.", precio: 85, disp: "ok", foto: "assets/img/bebida-matiz-latte.webp" },
      { id: "orange-cloud", nombre: "ORANGE CLOUD", desc: "Espresso, naranja natural, hielo y espuma cremosa.", precio: 95, disp: "ok", foto: "assets/img/bebida-orange-cloud.webp" },
      { id: "maple-cinnamon", nombre: "MAPLE CINNAMON", desc: "Espresso, leche, maple y canela.", precio: 95, disp: "ok", foto: "assets/img/bebida-maple-cinnamon.webp" },
      { id: "pistachio-cream", nombre: "PISTACHIO CREAM", desc: "Espresso, leche y crema de pistache.", precio: 105, disp: "poco", foto: "assets/img/bebida-pistachio-cream.webp" },
      { id: "cocoa-mist", nombre: "COCOA MIST", desc: "Chocolate, espresso, leche y espuma de cacao.", precio: 90, disp: "ok", foto: "assets/img/bebida-cocoa-mist.webp" },
      { id: "berry-matcha", nombre: "BERRY MATCHA", desc: "Matcha, leche y una base de frutos rojos.", precio: 100, disp: "ok", foto: "assets/img/bebida-berry-matcha.webp" },
      { id: "caramel-salt", nombre: "CARAMEL SALT", desc: "Espresso, caramelo artesanal, leche y un toque de sal.", precio: 95, disp: "ok", foto: "assets/img/bebida-caramel-salt.webp" },
      { id: "dirty-chai", nombre: "DIRTY CHAI", desc: "Chai especiado, espresso y leche.", precio: 90, disp: "ok", foto: "assets/img/bebida-dirty-chai.webp" },
    ],
  },
  {
    id: "clasico",
    titulo: "Café clásico",
    items: [
      { id: "espresso", nombre: "Espresso", desc: "Doble shot, intenso y corto.", precio: 45, disp: "ok", icono: "taza" },
      { id: "americano", nombre: "Americano", desc: "Espresso largo con agua caliente.", precio: 50, disp: "ok", icono: "taza" },
      { id: "cappuccino", nombre: "Cappuccino", desc: "Espresso, leche vaporizada y espuma densa.", precio: 65, disp: "ok", icono: "taza" },
      { id: "latte", nombre: "Latte", desc: "Espresso con mucha leche cremosa.", precio: 70, disp: "ok", icono: "taza" },
      { id: "flat-white", nombre: "Flat White", desc: "Doble espresso con leche texturizada: más café que leche.", precio: 70, disp: "ok", icono: "taza" },
      { id: "mocha", nombre: "Mocha", desc: "Espresso, chocolate y leche.", precio: 75, disp: "ok", icono: "taza" },
      { id: "cold-brew", nombre: "Cold Brew", desc: "Café infusionado en frío, servido con hielo.", precio: 80, disp: "ok", icono: "vaso" },
      { id: "espresso-tonic", nombre: "Espresso Tonic", desc: "Espresso sobre agua tónica con hielo.", precio: 85, disp: "ok", icono: "vaso" },
    ],
  },
  {
    id: "sincafe",
    titulo: "Sin café",
    items: [
      { id: "matcha-latte", nombre: "Matcha Latte", desc: "Matcha con leche, caliente o frío.", precio: 80, disp: "ok", icono: "taza" },
      { id: "chai-latte", nombre: "Chai Latte", desc: "Té chai especiado con leche.", precio: 75, disp: "ok", icono: "taza" },
      { id: "choc-caliente", nombre: "Chocolate caliente", desc: "Chocolate con leche, espeso y bien caliente.", precio: 70, disp: "ok", icono: "taza" },
      { id: "choc-frio", nombre: "Chocolate frío", desc: "Chocolate con leche y hielo.", precio: 70, disp: "ok", icono: "vaso" },
      { id: "tisana", nombre: "Tisana de frutos rojos", desc: "Infusión de frutos rojos, sin cafeína.", precio: 60, disp: "ok", icono: "te" },
      { id: "te-temporada", nombre: "Té de temporada", desc: "Pregunta cuál toca hoy.", precio: 55, disp: "ok", icono: "te" },
      { id: "limonada", nombre: "Limonada natural", desc: "Limón exprimido al momento, con hielo.", precio: 55, disp: "ok", icono: "vaso" },
    ],
  },
  {
    id: "postres",
    titulo: "Postres",
    items: [
      { id: "cheesecake", nombre: "Cheesecake de frutos rojos", desc: "Base de galleta y mermelada de frutos rojos.", precio: 85, disp: "poco", icono: "pastel" },
      { id: "brownie", nombre: "Brownie de chocolate", desc: "Denso, de chocolate y con la orilla crujiente.", precio: 60, disp: "ok", icono: "pastel" },
      { id: "croissant", nombre: "Croissant de mantequilla", desc: "Hojaldrado, de horno del día.", precio: 55, disp: "ok", icono: "croissant" },
      { id: "galleta", nombre: "Galleta de chocolate", desc: "Grande, con trozos de chocolate.", precio: 40, disp: "ok", icono: "galleta" },
      { id: "rol-canela", nombre: "Rol de canela", desc: "Espiral de canela con glaseado.", precio: 65, disp: "ok", icono: "rol" },
      { id: "panque-limon", nombre: "Panqué de limón", desc: "Esponjoso, con glaseado de limón.", precio: 50, disp: "ok", icono: "pastel" },
      { id: "pastel-zanahoria", nombre: "Pastel de zanahoria", desc: "Con especias y betún de queso crema.", precio: 75, disp: "agotado", icono: "pastel" },
    ],
  },
];
