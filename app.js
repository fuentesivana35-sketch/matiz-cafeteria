(() => {
  const S = window.SITE || {};
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const celular = matchMedia("(max-width: 760px)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const moeda = S.moeda || "$";
  const fmt = (n) => moeda + Number(n).toLocaleString("es-MX");

  /*  ── Desplazamiento que reproduce el video ─────────────────────────────  */
  const cine = $(".cine");
  const canvas = cine && $(".cine-canvas", cine);
  if (cine && canvas && S.frames && S.frames.total) {
    const ctx = canvas.getContext("2d");
    const total = S.frames.total;
    const padrao = celular ? S.frames.mobile : S.frames.desktop;
    const src = (i) => padrao.replace("{n}", String(i + 1).padStart(4, "0"));
    const quadros = new Array(total);
    const momentos = $$(".momento", cine);
    const deco = $(".deco", cine);
    let alvo = 0, atual = 0, desenhado = -1;

    const carregar = (i) => {
      if (quadros[i]) return quadros[i];
      const img = new Image();
      img.decoding = "async";
      img.src = src(i);
      img.onload = () => { if (Math.round(atual) === i || desenhado === -1) desenhar(i, true); };
      return (quadros[i] = img);
    };
    carregar(0);
    if (!reduzir) {
      const fila = [];
      for (const passo of [8, 4, 2, 1]) for (let i = 0; i < total; i += passo) if (!fila.includes(i)) fila.push(i);
      let k = 0;
      const lote = () => { for (let n = 0; n < 6 && k < fila.length; n++) carregar(fila[k++]); if (k < fila.length) setTimeout(lote, 40); };
      lote();
    }
    const pronto = (i) => quadros[i] && quadros[i].complete && quadros[i].naturalWidth;
    const maisProximo = (i) => {
      for (let d = 0; d < total; d++) {
        if (pronto(i - d)) return i - d;
        if (pronto(i + d)) return i + d;
      }
      return -1;
    };
    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      desenhado = -1;
      desenhar(Math.round(atual), true);
    };
    function desenhar(i, forcar) {
      const j = maisProximo(i);
      if (j < 0 || (j === desenhado && !forcar)) return;
      const img = quadros[j];
      const cw = canvas.width, ch = canvas.height;
      const escala = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const w = img.naturalWidth * escala, h = img.naturalHeight * escala;
      ctx.drawImage(img, (cw - w) / 2, (ch - h) / 2, w, h);
      desenhado = j;
    }
    const progresso = () => {
      const r = cine.getBoundingClientRect();
      const curso = cine.offsetHeight - innerHeight;
      return Math.min(1, Math.max(0, -r.top / (curso || 1)));
    };
    const atualizarMomentos = (p) => {
      for (const m of momentos) {
        const de = parseFloat(m.dataset.de || 0), ate = parseFloat(m.dataset.ate || 1);
        m.classList.toggle("ativo", p >= de && (p < ate || (ate >= 1 && p >= 1)));
      }
      cine.classList.toggle("andou", p > 0.02);
      if (deco) deco.style.setProperty("--p", p.toFixed(3));
    };
    const quadro = () => {
      alvo = progresso() * (total - 1);
      atual += (alvo - atual) * 0.18;
      if (Math.abs(alvo - atual) < 0.05) atual = alvo;
      desenhar(Math.round(atual));
      atualizarMomentos(atual / (total - 1));
      requestAnimationFrame(quadro);
    };
    addEventListener("resize", ajustar);
    ajustar();
    if (reduzir) atualizarMomentos(0); else requestAnimationFrame(quadro);
  }

  /*  ── Parallax leve ────────────────────────────────────────────────────────  */
  const artes = reduzir ? [] : $$(".arte");
  if (artes.length) {
    const mover = () => {
      for (const a of artes) {
        const r = a.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > innerHeight) continue;
        const c = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        a.style.transform = `translate3d(0, ${(c * -50).toFixed(1)}px, 0) scale(1.08)`;
      }
    };
    addEventListener("scroll", () => requestAnimationFrame(mover), { passive: true });
    mover();
  }

  /*  ── Encabezado, navegación móvil, revelar, año ─────────────────────────  */
  const topo = $(".topo");
  const whats = $(".whats");
  const burger = $(".burger");
  const nav = $("#menu-nav");
  let formNaTela = false;
  const aoRolar = () => {
    topo && topo.classList.toggle("rolou", scrollY > 40);
    whats && whats.classList.toggle("visivel", scrollY > innerHeight * 0.6 && !formNaTela);
  };
  const formEl = $(".form");
  if (formEl) new IntersectionObserver(([e]) => { formNaTela = e.isIntersecting; aoRolar(); }).observe(formEl);
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();

  const cerrarNav = () => { nav.classList.remove("abierto"); burger.setAttribute("aria-expanded", "false"); burger.setAttribute("aria-label", "Abrir menú de navegación"); };
  burger.addEventListener("click", () => {
    const abre = !nav.classList.contains("abierto");
    nav.classList.toggle("abierto", abre);
    burger.setAttribute("aria-expanded", String(abre));
    burger.setAttribute("aria-label", abre ? "Cerrar menú de navegación" : "Abrir menú de navegación");
  });
  $$("a", nav).forEach((a) => a.addEventListener("click", cerrarNav));
  addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarNav(); });

  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); }
  }), { threshold: 0.12 });
  $$(".revelar").forEach((el) => io.observe(el));
  $$("[data-ano]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /*  ── WhatsApp (chat directo) ──────────────────────────────────────────────  */
  const numWA = String((S.whatsapp && S.whatsapp.numero) || "").replace(/\D/g, "");
  const linkWA = (texto) => `https://wa.me/${numWA}?text=${encodeURIComponent(texto)}`;
  if (whats) whats.href = linkWA((S.whatsapp && S.whatsapp.mensagem) || "");
  $$("[data-whats-link]").forEach((a) => { a.href = linkWA((S.whatsapp && S.whatsapp.mensagem) || ""); a.target = "_blank"; a.rel = "noopener"; });

  /*  ── Menú ─────────────────────────────────────────────────────────────────  */
  const categorias = S.menu || [];
  const porId = new Map();
  categorias.forEach((c) => c.items.forEach((it) => porId.set(it.id, { ...it, cat: c.id })));
  const dispTxt = { ok: "Disponible", poco: "Pocas piezas", agotado: "Agotado hoy" };
  const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };
  const icono = (nombre, cls = "ico") => {
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    s.setAttribute("class", cls); s.setAttribute("aria-hidden", "true");
    const u = document.createElementNS("http://www.w3.org/2000/svg", "use");
    u.setAttribute("href", "#i-" + nombre); s.appendChild(u); return s;
  };
  const botonAdd = (it) => {
    const b = el("button", "add"); b.type = "button"; b.dataset.add = it.id;
    b.appendChild(icono("estrella")); // se sustituye abajo por un + dibujado
    b.replaceChildren();
    const mas = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    mas.setAttribute("viewBox", "0 0 14 14"); mas.setAttribute("aria-hidden", "true");
    mas.innerHTML = '<path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" fill="none"/>';
    b.append(mas, el("span", null, it.disp === "agotado" ? "Agotado" : "Agregar"));
    b.setAttribute("aria-label", (it.disp === "agotado" ? "Agotado: " : "Agregar al pedido: ") + it.nombre);
    if (it.disp === "agotado") b.disabled = true;
    return b;
  };
  const indicador = (it) => el("span", "disp disp--" + it.disp, dispTxt[it.disp] || "");

  const pintarAutor = (cat) => {
    const g = el("div", "rejilla-autor");
    cat.items.forEach((it, i) => {
      const c = el("article", "carta");
      const f = el("div", "carta-foto");
      f.append(el("span", "carta-num", String(i + 1).padStart(2, "0")), icono("estrella", "carta-estrella"));
      const img = new Image(); img.src = it.foto; img.alt = it.nombre; img.loading = "lazy"; img.width = 800; img.height = 800;
      f.appendChild(img);
      const cu = el("div", "carta-cuerpo");
      cu.append(el("h3", null, it.nombre), el("p", null, it.desc), indicador(it));
      const pie = el("div", "carta-pie"); pie.append(el("span", "precio", fmt(it.precio)), botonAdd(it));
      cu.appendChild(pie); c.append(f, cu); g.appendChild(c);
    });
    return g;
  };
  const pintarLista = (cat) => {
    const l = el("div", "lista");
    cat.items.forEach((it) => {
      const f = el("article", "fila");
      const info = el("div"); info.append(el("h3", null, it.nombre), el("p", null, it.desc), indicador(it));
      const der = el("div", "fila-der"); der.append(el("span", "precio", fmt(it.precio)), botonAdd(it));
      f.append(icono(it.icono || "taza"), info, der); l.appendChild(f);
    });
    return l;
  };

  const abas = $("#abas"), panel = $("#menu-painel");
  let catActual = null;
  const mostrar = (id, animar = true) => {
    const cat = categorias.find((c) => c.id === id) || categorias[0];
    if (!cat || cat.id === catActual) return;
    const hacer = () => {
      panel.replaceChildren(cat.destacada ? pintarAutor(cat) : pintarLista(cat));
      panel.id = "menu-painel"; panel.setAttribute("aria-labelledby", "aba-" + cat.id);
      panel.classList.remove("saliendo"); if (animar && !reduzir) { panel.classList.remove("entrando"); void panel.offsetWidth; panel.classList.add("entrando"); }
    };
    catActual = cat.id;
    $$(".aba", abas).forEach((a) => { const on = a.dataset.cat === cat.id; a.setAttribute("aria-selected", String(on)); a.tabIndex = on ? 0 : -1; });
    if (animar && !reduzir) { panel.classList.add("saliendo"); setTimeout(hacer, 200); } else hacer();
  };
  categorias.forEach((c) => {
    const b = el("button", "aba" + (c.destacada ? " aba--autor" : ""), c.titulo);
    b.type = "button"; b.role = "tab"; b.id = "aba-" + c.id; b.dataset.cat = c.id; b.setAttribute("aria-selected", "false");
    b.addEventListener("click", () => mostrar(c.id));
    b.addEventListener("keydown", (e) => {
      const bs = $$(".aba", abas); const i = bs.indexOf(b);
      const j = e.key === "ArrowRight" ? (i + 1) % bs.length : e.key === "ArrowLeft" ? (i - 1 + bs.length) % bs.length : -1;
      if (j >= 0) { e.preventDefault(); bs[j].focus(); bs[j].click(); }
    });
    abas.appendChild(b);
  });
  mostrar(categorias[0] && categorias[0].id, false);

  /* destacados (3 bebidas de autor) */
  const dl = $("#destacados-lista");
  if (dl) ["orange-cloud", "matiz-latte", "berry-matcha"].forEach((id, i) => {
    const it = porId.get(id); if (!it) return;
    const d = el("article", "dest revelar");
    const palabra = el("span", "dest-palabra", it.nombre.split(" ")[0]); palabra.setAttribute("aria-hidden", "true");
    const img = new Image(); img.src = it.foto; img.alt = it.nombre; img.loading = "lazy"; img.width = 800; img.height = 800;
    const info = el("div", "dest-info"); info.append(el("h3", null, it.nombre), el("p", null, it.desc));
    const pie = el("div", "dest-pie"); pie.append(el("span", "precio", fmt(it.precio)), botonAdd(it)); info.appendChild(pie);
    d.append(el("span", "dest-num", "Nº " + String(i + 1).padStart(2, "0")), palabra, img, info);
    dl.appendChild(d); io.observe(d);
  });

  /*  ── Galería de espacios ────────────────────────────────────────────────────  */
  const espacios = [
    { id: "barra", img: "assets/img/espacio-barra.webp", t: "La barra", d: "Azulejo terracota y espresso a la vista.", frase: "Buenos cafés, mejores momentos." },
    { id: "mesas", img: "assets/img/espacio-mesas.webp", t: "Las mesas", d: "Sillones, mármol y luz suave para conversar.", frase: "Encuentra tu rincón favorito." },
    { id: "trabajo", img: "assets/img/espacio-trabajo.webp", t: "Para trabajar", d: "Barra larga, enchufes a mano y mucha luz.", frase: "Un espacio para hacer una pausa." },
    { id: "detalle", img: "assets/img/espacio-detalle.webp", t: "Los detalles", d: "Tazas, plantas y cal en los muros.", frase: "Hay sabores que merecen una pausa." },
  ];
  const gal = $("#galeria");
  if (gal) {
    const escena = el("figure", "escena"); const ley = el("figcaption", "escena-leyenda"); ley.setAttribute("aria-live", "polite");
    const mins = el("div", "miniaturas");
    const imgs = espacios.map((e, i) => {
      const im = new Image(); im.src = e.img; im.alt = e.t + ": " + e.d; im.loading = "lazy"; im.width = 1376; im.height = 1032;
      if (i === 0) im.classList.add("activa"); escena.appendChild(im); return im;
    });
    escena.appendChild(ley);
    const sel = (i) => {
      imgs.forEach((im, k) => im.classList.toggle("activa", k === i));
      $$(".mini", mins).forEach((m, k) => m.setAttribute("aria-pressed", String(k === i)));
      ley.textContent = espacios[i].frase;
    };
    espacios.forEach((e, i) => {
      const b = el("button", "mini"); b.type = "button"; b.setAttribute("aria-pressed", "false");
      const th = new Image(); th.src = e.img; th.alt = ""; th.loading = "lazy"; th.width = 92; th.height = 76;
      const tx = el("div"); tx.append(el("b", null, e.t), el("span", null, e.d));
      b.append(th, tx); b.addEventListener("click", () => sel(i)); b.addEventListener("mouseenter", () => matchMedia("(hover:hover)").matches && sel(i));
      mins.appendChild(b);
    });
    gal.append(escena, mins); sel(0);
    if (!reduzir) { let k = 0, parar = false; gal.addEventListener("pointerdown", () => (parar = true)); gal.addEventListener("mouseenter", () => (parar = true));
      setInterval(() => { if (!parar && !document.hidden) { k = (k + 1) % espacios.length; sel(k); } }, 5200); }
  }

  /*  ── Carrito ───────────────────────────────────────────────────────────────  */
  const KEY = "matiz-pedido-v1";
  let carro = {};
  try {
    const g = JSON.parse(localStorage.getItem(KEY) || "{}");
    for (const [id, q] of Object.entries(g)) if (porId.has(id) && porId.get(id).disp !== "agotado") carro[id] = Math.min(20, Math.max(1, parseInt(q, 10) || 1));
  } catch (_) { carro = {}; }
  const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(carro)); } catch (_) {} };
  const cantidad = () => Object.values(carro).reduce((a, b) => a + b, 0);
  const total = () => Object.entries(carro).reduce((a, [id, q]) => a + porId.get(id).precio * q, 0);

  const aside = $("#carrito"), velo = $(".velo"), lista = $("#carrito-lista"), vacio = $("#carrito-vacio"), campos = $("#carrito-campos");
  const btnPedir = $("#realizar-pedido"), errEl = $("#carrito-error"), fab = $(".fab-pedido"), toast = $("#toast");
  let ultimoFoco = null, toastT;
  const decir = (t) => { toast.textContent = t; toast.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove("on"), 1800); };

  const pintarCarro = (animarId) => {
    const q = cantidad(), t = total();
    $$("[data-contador]").forEach((n) => { if (n.textContent !== String(q)) { n.textContent = q; n.classList.remove("salta"); void n.offsetWidth; n.classList.add("salta"); } });
    $$("[data-total]").forEach((n) => (n.textContent = fmt(t)));
    fab.hidden = q === 0 || aside.classList.contains("on");
    vacio.hidden = q > 0; campos.hidden = q === 0; btnPedir.disabled = q === 0;
    lista.replaceChildren();
    for (const [id, n] of Object.entries(carro)) {
      const it = porId.get(id);
      const li = el("li", "linea"); li.dataset.id = id;
      const mini = el("div", "linea-mini");
      if (it.foto) { const im = new Image(); im.src = it.foto; im.alt = ""; mini.appendChild(im); } else mini.appendChild(icono(it.icono || "taza", ""));
      const info = el("div"); info.append(el("h3", null, it.nombre), el("div", "linea-precio", fmt(it.precio) + " c/u"));
      const cant = el("div", "cant");
      const menos = el("button", null, "−"); menos.type = "button"; menos.dataset.menos = id; menos.setAttribute("aria-label", "Quitar uno: " + it.nombre);
      const out = el("output", null, String(n)); out.setAttribute("aria-label", "Cantidad de " + it.nombre);
      const mas = el("button", null, "+"); mas.type = "button"; mas.dataset.mas = id; mas.setAttribute("aria-label", "Agregar uno: " + it.nombre);
      cant.append(menos, out, mas);
      const der = el("div", "linea-der"); const quitar = el("button", "quitar", "Eliminar"); quitar.type = "button"; quitar.dataset.quitar = id;
      quitar.setAttribute("aria-label", "Eliminar del pedido: " + it.nombre);
      der.append(el("span", "linea-sub", fmt(it.precio * n)), cant, quitar);
      li.append(mini, info, der); lista.appendChild(li);
    }
  };
  const poner = (id, q) => { if (q <= 0) delete carro[id]; else carro[id] = Math.min(20, q); guardar(); pintarCarro(); };

  const abrir = () => {
    ultimoFoco = document.activeElement;
    velo.hidden = false; requestAnimationFrame(() => velo.classList.add("on"));
    aside.classList.add("on"); aside.setAttribute("aria-hidden", "false"); document.body.classList.add("bloqueado");
    ["main", ".topo", ".rodape", ".whats", ".fab-pedido", ".splash"].forEach((s) => $$(s).forEach((n) => n.inert = true));
    fab.hidden = true; errEl.textContent = "";
    setTimeout(() => ($(".carrito-cerrar", aside)).focus(), 60);
  };
  const cerrar = () => {
    velo.classList.remove("on"); aside.classList.remove("on"); aside.setAttribute("aria-hidden", "true"); document.body.classList.remove("bloqueado");
    ["main", ".topo", ".rodape", ".whats", ".fab-pedido", ".splash"].forEach((s) => $$(s).forEach((n) => n.inert = false));
    setTimeout(() => (velo.hidden = true), 350); fab.hidden = cantidad() === 0;
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  };
  $$("[data-abrir-carrito]").forEach((b) => b.addEventListener("click", abrir));
  $$("[data-cerrar-carrito]").forEach((b) => b.addEventListener("click", cerrar));
  addEventListener("keydown", (e) => {
    if (!aside.classList.contains("on")) return;
    if (e.key === "Escape") return cerrar();
    if (e.key === "Tab") {
      const f = $$("button:not([disabled]), a[href], input, textarea", aside).filter((n) => n.offsetParent !== null);
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  lista.addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const id = b.dataset.mas || b.dataset.menos || b.dataset.quitar; if (!id) return;
    if (b.dataset.mas) poner(id, (carro[id] || 0) + 1);
    else if (b.dataset.menos) poner(id, (carro[id] || 0) - 1);
    else { const li = b.closest(".linea"); li.classList.add("sale"); setTimeout(() => poner(id, 0), reduzir ? 0 : 280); }
  });

  /* agregar desde el menú, con animación de vuelo al botón del pedido */
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]"); if (!b || b.disabled) return;
    const it = porId.get(b.dataset.add); if (!it) return;
    poner(it.id, (carro[it.id] || 0) + 1);
    decir("Agregado: " + it.nombre);
    if (reduzir) return;
    const o = b.getBoundingClientRect();
    const destino = (fab.hidden ? $(".btn-pedido") : fab).getBoundingClientRect();
    const p = el("div", "vuelo"); document.body.appendChild(p);
    const x0 = o.left + o.width / 2, y0 = o.top + o.height / 2, x1 = destino.left + destino.width / 2, y1 = destino.top + destino.height / 2;
    const anim = p.animate([
      { transform: `translate(${x0}px, ${y0}px) scale(1)`, offset: 0 },
      { transform: `translate(${(x0 + x1) / 2}px, ${Math.min(y0, y1) - 90}px) scale(1.2)`, offset: 0.5 },
      { transform: `translate(${x1}px, ${y1}px) scale(.3)`, offset: 1 },
    ], { duration: 650, easing: "cubic-bezier(.5,0,.3,1)" });
    p.style.left = "0"; p.style.top = "0";
    anim.onfinish = () => p.remove();
    b.animate([{ transform: "scale(1)" }, { transform: "scale(.88)" }, { transform: "scale(1)" }], { duration: 260 });
  });

  /* mensaje de WhatsApp */
  btnPedir.addEventListener("click", () => {
    const nombre = $("#p-nombre").value.trim(), notas = $("#p-notas").value.trim();
    if (!cantidad()) return;
    if (nombre.length < 2) { errEl.textContent = "Escribe tu nombre para que sepamos a nombre de quién va el pedido."; $("#p-nombre").focus(); return; }
    errEl.textContent = "";
    const lineas = Object.entries(carro).map(([id, q]) => {
      const it = porId.get(id);
      return `${q}x ${it.nombre} - ${fmt(it.precio)}` + (q > 1 ? ` c/u = ${fmt(it.precio * q)}` : "");
    });
    const msg = [
      `¡Hola, ${S.nome || "MATIZ"}! Me gustaría realizar el siguiente pedido:`, "",
      `Nombre: ${nombre}`, "", ...lineas, "", `Total estimado: ${fmt(total())}`,
      ...(notas ? ["", `Comentarios: ${notas}`] : []), "",
      "¿Me podrían confirmar la disponibilidad y los detalles para recoger mi pedido?",
    ].join("\n");
    window.open(linkWA(msg), "_blank", "noopener");
  });
  pintarCarro();

  /*  ── Formulario de contacto ────────────────────────────────────────────────  */
  const form = $(".form");
  if (form && S.contato) {
    const status = $(".form-status", form), botao = $("button[type=submit]", form);
    const avisar = (txt, tipo) => { status.textContent = txt; status.className = `form-status campo--inteiro ${tipo || ""}`; };
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (form.elements._honey.value) return;
      let valido = true;
      $$("[required]", form).forEach((c) => {
        const ok = c.type === "email" ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.value) : c.value.trim().length > 1;
        c.closest(".campo").classList.toggle("erro", !ok); if (!ok) valido = false;
      });
      if (!valido) return avisar("Revisa los campos marcados.", "falha");
      if (S.contato.demo) { form.reset(); return avisar("Modo demostración: el mensaje no se envió. Configura el correo real en config.js.", "ok"); }
      const dados = Object.fromEntries(new FormData(form)); delete dados._honey;
      const assunto = S.contato.assunto || `Nuevo contacto por el sitio web ${S.nome || ""}`;
      let url, corpo;
      if (S.contato.web3formsChave) { url = "https://api.web3forms.com/submit"; corpo = { access_key: S.contato.web3formsChave, subject: assunto, from_name: S.nome, ...dados }; }
      else { url = `https://formsubmit.co/ajax/${encodeURIComponent(S.contato.email)}`; corpo = { _subject: assunto, _template: "table", _captcha: "false", ...dados }; }
      botao.disabled = true; avisar("Enviando…");
      try {
        const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(corpo) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || j.success === false || j.success === "false") throw new Error(j.message || r.status);
        form.reset(); avisar("Recibimos tu mensaje. Te respondemos pronto.", "ok");
      } catch (e) { console.warn("Fallo en el envío del formulario:", e); avisar("No se pudo enviar. Escríbenos por WhatsApp.", "falha"); }
      finally { botao.disabled = false; }
    });
  }
})();
