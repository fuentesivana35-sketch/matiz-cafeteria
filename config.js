window.SITE = {
  nome: "MATIZ",

  // SITIO DE DEMOSTRACIÓN: todos los datos de contacto son ejemplos. Cámbialos antes de publicar.
  whatsapp: {
    numero: "5215500000000", // solo dígitos, con código de país (ej.: 5215512345678)
    mensagem: "¡Hola, MATIZ! Me gustaría hacer un pedido.",
  },

  contato: {
    email: "hola@matiz.example",
    // Opcional: clave de Web3Forms (https://web3forms.com). Si está vacío, usa FormSubmit.
    web3formsChave: "",
    assunto: "Nuevo contacto por el sitio web MATIZ",
    // true = no envía nada (demostración). Pon false cuando el correo de destino sea real.
    demo: true,
  },

  moeda: "$",

  frames: {
    total: 160,
    desktop: "assets/frames/desktop/f_{n}.webp",
    mobile: "assets/frames/mobile/f_{n}.webp",
  },
};
