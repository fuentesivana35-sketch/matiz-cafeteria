/*  Animaciones añadidas sobre la página existente. No cambian textos, precios ni el carrito.
    Cada bloque va por separado: si uno falla, esa parte de la página se ve y funciona como antes.  */
(() => {
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const chico = matchMedia("(max-width: 760px)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const limitar = (v) => Math.min(1, Math.max(0, v));
  const tramo = (p, a, b) => limitar((p - a) / (b - a));
  const suave = (t) => t * t * (3 - 2 * t);
  const mezcla = (a, b, t) => a + (b - a) * t;
  const rgb = (c, a = 1) => `rgba(${c.map(Math.round).join(",")},${a})`;
  const tono = (a, b, t) => rgb(a.map((v, i) => mezcla(v, b[i], t)));
  const azar = (i) => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
  const raiz = getComputedStyle(document.documentElement);
  const color = (n, d) => raiz.getPropertyValue(n).trim() || d;
  const imagen = (src) => { const i = new Image(); i.src = src; return i; };
  const lista = (i) => i.complete && i.naturalWidth > 0;
  const bloque = (nombre, fn) => { try { fn(); } catch (e) { console.warn("Animación desactivada (" + nombre + "):", e); } };

  const menu = (window.SITE || {}).menu || [];
  const porId = new Map(menu.flatMap((c) => c.items).map((it) => [it.id, it]));
  const moneda = (window.SITE || {}).moeda || "$";
  const precio = (n) => moneda + Number(n).toLocaleString("es-MX");

  // secuencia de cuadros de un video: se descarga cuando "el" está por verse
  const secuencia = (el, carpeta, total = 96) => {
    const cuadros = new Array(total);
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect();
      // primero uno de cada 12 (ya se ve el movimiento completo) y luego los intermedios
      for (const paso of [12, 4, 2, 1]) for (let i = 0; i < total; i += paso)
        if (!cuadros[i]) cuadros[i] = imagen(`assets/anim/${carpeta}/f_${String(i + 1).padStart(3, "0")}.webp`);
    }, { rootMargin: "150% 0px" }).observe(el);
    const listo = (i) => cuadros[i] && lista(cuadros[i]);
    // el cuadro pedido o, mientras carga, el más cercano
    return (k) => {
      const n = Math.round(limitar(k) * (total - 1));
      for (let d = 0; d < total; d++) { if (listo(n - d)) return cuadros[n - d]; if (listo(n + d)) return cuadros[n + d]; }
      return null;
    };
  };

  // dibuja cada cuadro solo mientras "el" está en pantalla
  const alVer = (el, fn) => {
    let visible = false, cuadro = 0, roto = false;
    const paso = (ms) => {
      cuadro = 0;
      if (!visible || roto) return;
      try { fn(ms / 1000); } catch (e) { roto = true; console.warn("Animación desactivada:", e); if (el.dataset.quitable) el.remove(); return; }
      cuadro = requestAnimationFrame(paso);
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !cuadro) cuadro = requestAnimationFrame(paso); }).observe(el);
  };
  const lienzoDe = (lienzo) => {
    const ctx = lienzo.getContext("2d");
    const v = { ctx, W: 0, H: 0, dpr: 1 };
    v.listo = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2), W = lienzo.clientWidth, H = lienzo.clientHeight;
      if (W !== v.W || H !== v.H || dpr !== v.dpr) { Object.assign(v, { W, H, dpr }); lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      return v;
    };
    return v;
  };

  /* ═══ 1 · "Algo diferente": las tres bebidas se sirven por capas ═══════════ */
  bloque("algo diferente", () => {
    if (quieto) return;
    const destino = $("#destacados-lista");
    if (!destino) return;
    const FONDO = color("--fundo-2", "#EADCC3");

    const NARANJA = [242, 160, 12], ESPUMA = [250, 241, 222], FRUTA = [200, 36, 62], MATCHA = [128, 168, 52], MENTA = [198, 214, 132];

    [
      ["orange-cloud", [NARANJA, ESPUMA, [132, 70, 20]]],
      ["matiz-latte", [[150, 82, 34], [240, 226, 200], [190, 122, 58]]],
      ["berry-matcha", [FRUTA, MENTA, MATCHA]],
    ].forEach(([id, olas]) => {
      const bebida = porId.get(id); if (!bebida) return;
      const caja = document.createElement("div");
      caja.className = "vertido"; caja.dataset.quitable = "1"; caja.dataset.id = id; caja.setAttribute("aria-hidden", "true");
      caja.innerHTML = '<div class="vertido-palco"><canvas></canvas><p class="vertido-nombre"></p></div>';
      const lienzo = $("canvas", caja), nombre = $(".vertido-nombre", caja);
      nombre.textContent = bebida.nombre;
      const v = lienzoDe(lienzo); if (!v.ctx) return;
      destino.before(caja);
      const foto = imagen(bebida.foto);
      foto.onerror = () => caja.remove();
      const video = secuencia(caja, id);
      let actual = 0;
      alVer(caja, (t) => {
        const meta = limitar(-caja.getBoundingClientRect().top / (caja.offsetHeight - lienzo.clientHeight || 1));
        actual += (meta - actual) * .14; if (Math.abs(meta - actual) < .001) actual = meta;
        const p = actual, { ctx, W, H } = v.listo();
        ctx.fillStyle = FONDO; ctx.fillRect(0, 0, W, H);
        const lado = Math.min(W * 1.5, H * .98), real = suave(tramo(p, .70, .79));
        ctx.save(); ctx.translate((W - lado) / 2, (H - lado) / 2); ctx.scale(lado / 1024, lado / 1024);
        const cuadro = video(tramo(p, .03, .74));
        if (real < 1 && p < .93 && cuadro) { ctx.globalAlpha = 1 - real; ctx.globalCompositeOperation = "multiply"; ctx.drawImage(cuadro, 0, 0, 1024, 1024); ctx.globalCompositeOperation = "source-over"; }
        if (real > 0 && p < .93 && lista(foto)) { ctx.globalAlpha = real; ctx.globalCompositeOperation = "multiply"; ctx.drawImage(foto, 0, 0, 1024, 1024); }
        ctx.restore();
        // el líquido rebasa, tiñe la pantalla y sigue de largo para abrir lo siguiente
        const sube = suave(tramo(p, .84, .93)), sale = suave(tramo(p, .93, 1));
        if (sube > 0 && sale < 1) olas.forEach((col, n) => {
          const retraso = n * .08, amp = 26;
          const s = limitar((sube - retraso) / (1 - retraso));
          const arriba = mezcla(H + amp * 2, -amp * 2, s), abajo = mezcla(H + amp * 2, -amp * 2, limitar(sale * 1.16 - retraso));
          if (abajo <= arriba) return;
          ctx.fillStyle = rgb(col); ctx.beginPath();
          for (let i = 0; i <= 40; i++) ctx.lineTo(W * i / 40, arriba + Math.sin(i * .35 + t * 3 + n * 2) * amp);
          for (let i = 40; i >= 0; i--) ctx.lineTo(W * i / 40, sale > 0 ? abajo + Math.sin(i * .3 - t * 3 + n * 2) * amp : H);
          ctx.fill();
        });
        nombre.style.opacity = (tramo(p, .02, .08) * (1 - tramo(p, .84, .88))).toFixed(2);
      });
    });
  });

  /* ═══ 2 · Portada: a través de la espuma hasta el latte ═══════════════════ */
  bloque("portada", () => {
    if (quieto) return;
    const cine = $(".cine"), origen = $(".cine-canvas");
    if (!cine || !origen) return;
    const caja = document.createElement("div");
    caja.className = "travesia"; caja.dataset.quitable = "1"; caja.setAttribute("aria-hidden", "true");
    caja.innerHTML = '<div class="travesia-palco"><canvas></canvas></div>';
    const lienzo = $("canvas", caja), v = lienzoDe(lienzo);
    if (!v.ctx) return;
    cine.after(caja); document.documentElement.classList.add("con-travesia");
    const vertical = matchMedia("(max-aspect-ratio: 3/4)").matches;
    const video = secuencia(caja, vertical ? "portada-cel" : "portada"), CREMA = color("--crema", "#F3E9D8"), taza = imagen("assets/img/sobre.webp");
    let actual = 0;
    alVer(caja, () => {
      const curso = caja.offsetHeight - innerHeight;
      const meta = limitar(-caja.getBoundingClientRect().top / (curso || 1));
      actual += (meta - actual) * .16; if (Math.abs(meta - actual) < .001) actual = meta;
      const p = actual, cuadro = video(tramo(p, .10, .90));
      lienzo.style.opacity = cuadro ? tramo(p, 0, .14).toFixed(3) : "0";
      if (!p || !cuadro) return;
      const { ctx, W, H } = v.listo();
      const e = Math.max(W / cuadro.naturalWidth, H / cuadro.naturalHeight), w = cuadro.naturalWidth * e, h = cuadro.naturalHeight * e;
      const pintar = () => ctx.drawImage(cuadro, (W - w) / 2, (H - h) / 2, w, h);
      pintar();
      if (vertical) { // en celular: primero se funde a crema y luego entra la taza completa
        const fondo = suave(tramo(p, .70, .80)), entra = suave(tramo(p, .80, .90));
        if (fondo > 0) { ctx.globalAlpha = fondo; ctx.fillStyle = CREMA; ctx.fillRect(0, 0, W, H); }
        if (entra > 0 && lista(taza)) { const k = Math.min(W / 620, H / 560); ctx.globalAlpha = entra; ctx.globalCompositeOperation = "multiply"; ctx.drawImage(taza, W / 2 - 900 * k, H / 2 - 390 * k, 1376 * k, 768 * k); }
      } else {
        const crema = suave(tramo(p, .82, .92)); // el fondo blanco final se vuelve el crema del sitio
        if (crema > 0) { ctx.globalAlpha = crema; ctx.fillStyle = CREMA; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = "multiply"; pintar(); }
      }
    });
  });

  /* ═══ 3 · Fotos que se mueven con el scroll: taza y tamper ════════════════ */
  const arte = (selector, clave) => bloque(clave, () => {
    if (quieto) return;
    const original = $(selector); if (!original) return;
    const foto = imagen(original.getAttribute("src"));
    const lienzo = document.createElement("canvas");
    lienzo.width = 1376; lienzo.height = 768; lienzo.className = original.className; lienzo.setAttribute("aria-hidden", "true");
    const ctx = lienzo.getContext("2d"); if (!ctx) return;
    foto.decode().then(() => {
      ctx.drawImage(foto, 0, 0, 1376, 768);
      original.after(lienzo); original.style.display = "none";
      const video = secuencia(original.parentElement, clave);
      let actual = 0;
      alVer(original.parentElement, () => {
        const r = lienzo.getBoundingClientRect();
        const meta = limitar((innerHeight - r.top) / (innerHeight * .9));
        actual += (meta - actual) * .1; if (Math.abs(meta - actual) < .002) actual = meta;
        lienzo.style.transform = original.style.transform;
        ctx.drawImage((actual < 1 && video(actual)) || foto, 0, 0, 1376, 768); // al terminar, la foto de siempre
      });
    }).catch((e) => console.warn("Animación desactivada (" + clave + "):", e));
  });
  arte("#intro .arte", "sobre");
  arte("#nosotros .arte", "filosofia");

  /* Nosotros: los valores caen y se acomodan donde están hoy */
  bloque("valores", () => {
    const sellos = $(".sellos");
    if (quieto || !sellos || !sellos.animate) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      $$("li", sellos).forEach((li, i) => li.animate(
        [{ translate: "0 -90px", opacity: 0 }, { translate: "0 6px", opacity: 1, offset: .75 }, { translate: "0 0", opacity: 1 }],
        { duration: 650, delay: 200 + i * 110, easing: "cubic-bezier(.4,0,.6,1)", fill: "backwards" }));
    }, { threshold: .9 });
    io.observe(sellos);
  });

  /* ═══ 4 · El menú: ingredientes, salpicón y ola ═══════════════════════════ */
  bloque("menu", () => {
    const panel = $("#menu-painel"), seccion = $("#menu");
    if (quieto || !panel || !document.body.animate) return;
    const INGREDIENTES = {
      "matiz-latte": ["grano", "vainilla", "canela"], "orange-cloud": ["naranja", "grano", "naranja"], "maple-cinnamon": ["maple", "canela", "maple"],
      "pistachio-cream": ["pistache", "pistache", "grano"], "cocoa-mist": ["choco", "grano", "choco"], "berry-matcha": ["fruta", "hoja", "fruta"],
      "caramel-salt": ["caramelo", "sal", "caramelo"], "dirty-chai": ["anis", "canela", "grano"],
    };
    const saltar = (foto) => {
      if (foto.dataset.saltando) return;
      const id = $("[data-add]", foto.closest(".carta"))?.dataset.add; if (!INGREDIENTES[id]) return;
      foto.dataset.saltando = "1";
      const n = 6, fin = [];
      for (let i = 0; i < n; i++) {
        const s = document.createElement("span"); s.className = "ingrediente";
        s.appendChild(imagen(`assets/anim/ing/${INGREDIENTES[id][i % 3]}.webp`));
        foto.prepend(s);
        const ang = -Math.PI * (.08 + .84 * i / (n - 1)), r = foto.clientWidth * (.34 + azar(i) * .08);
        const x = Math.cos(ang) * r, y = Math.sin(ang) * r * .9, g = (azar(i + 4) - .5) * 160;
        const a = s.animate([
          { transform: "translate(0,0) scale(.3) rotate(0deg)", opacity: 0 },
          { transform: `translate(${x}px,${y}px) scale(1) rotate(${g}deg)`, opacity: 1, offset: .42 },
          { transform: `translate(${x * 1.04}px,${y * 1.04}px) scale(1) rotate(${g * 1.2}deg)`, opacity: 1, offset: .62 },
          { transform: "translate(0,0) scale(.3) rotate(0deg)", opacity: 0 },
        ], { duration: 1100, delay: i * 25, easing: "ease-in-out", fill: "backwards" });
        fin.push(a.finished.then(() => s.remove(), () => s.remove()));
      }
      Promise.all(fin).then(() => delete foto.dataset.saltando);
    };
    panel.addEventListener("pointerover", (e) => { const f = e.target.closest(".carta-foto"); if (f && e.pointerType === "mouse") saltar(f); });
    panel.addEventListener("click", (e) => { const f = e.target.closest(".carta-foto"); if (f) saltar(f); });

    // ola de líquido al cambiar de categoría (no intercepta clics)
    let categoria = $(".aba[aria-selected='true']")?.dataset.cat;
    new MutationObserver(() => {
      const nueva = $(".aba[aria-selected='true']")?.dataset.cat;
      if (!nueva || nueva === categoria) return;
      categoria = nueva;
      const o = document.createElement("div"); o.className = "ola-menu"; o.setAttribute("aria-hidden", "true");
      o.style.top = panel.offsetTop + "px";
      o.style.height = Math.min(panel.offsetHeight, innerHeight) + "px";
      o.innerHTML = '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 14C12 2 26 2 40 12s28 12 40 2 16-8 20-6v80c-12 12-26 12-40 2s-28-12-40-2-16 8-20 6Z"/></svg>';
      seccion.appendChild(o);
      o.firstChild.animate([{ transform: "translateY(105%)" }, { transform: "translateY(0)", offset: .45 }, { transform: "translateY(-108%)" }],
        { duration: chico ? 520 : 680, easing: "cubic-bezier(.45,0,.55,1)" }).onfinish = () => o.remove();
    }).observe($("#abas"), { subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
  });

  /* al agregar, una miniatura cae en "Mi pedido" con un salpicón (el carrito ya se actualizó) */
  bloque("salpicon", () => {
    if (quieto || !document.body.animate) return;
    document.documentElement.classList.add("con-salpicon");
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-add]"); if (!b || b.disabled) return;
      const it = porId.get(b.dataset.add), fab = $(".fab-pedido"); if (!it) return;
      const o = b.getBoundingClientRect(), d = (fab.hidden ? $(".btn-pedido") : fab).getBoundingClientRect();
      const x0 = o.left + o.width / 2, y0 = o.top, x1 = d.left + d.width / 2, y1 = d.top + d.height / 2;
      const m = document.createElement("div"); m.className = "miniatura"; m.setAttribute("aria-hidden", "true");
      if (it.foto) m.appendChild(imagen(it.foto));
      else m.innerHTML = `<svg><use href="#i-${it.icono || "taza"}"/></svg>`;
      document.body.appendChild(m);
      m.animate([
        { transform: `translate(${x0}px,${y0}px) scale(1) rotate(0deg)` },
        { transform: `translate(${(x0 + x1) / 2}px,${Math.max(40, Math.min(y0, y1) - 120)}px) scale(1.15) rotate(12deg)`, offset: .45 },
        { transform: `translate(${x1}px,${y1}px) scale(.35) rotate(-8deg)` },
      ], { duration: 650, easing: "cubic-bezier(.5,0,.7,1)" }).onfinish = () => {
        m.remove();
        for (let i = 0; i < 9; i++) {
          const g = document.createElement("div"); g.className = "gota"; document.body.appendChild(g);
          const a = -Math.PI * (.05 + .9 * i / 8), r = 30 + azar(i) * 34;
          g.animate([
            { transform: `translate(${x1}px,${y1}px) scale(1)`, opacity: 1 },
            { transform: `translate(${x1 + Math.cos(a) * r}px,${y1 + Math.sin(a) * r}px) scale(.9)`, opacity: 1, offset: .55 },
            { transform: `translate(${x1 + Math.cos(a) * r * 1.3}px,${y1 + Math.sin(a) * r + 30}px) scale(.3)`, opacity: 0 },
          ], { duration: 520, easing: "ease-out" }).onfinish = () => g.remove();
        }
      };
    });
  });

  /* ═══ 5 · La cafetería: la cámara cruza el arco hacia la siguiente foto ═══ */
  bloque("cafeteria", () => { if (!quieto) $("#galeria")?.classList.add("cruza"); });

  /* ═══ 6 · Contacto: el café baja como en el último sorbo ══════════════════ */
  bloque("contacto", () => {
    const s = $("#contacto");
    if (quieto || !s) return;
    const c = document.createElement("div"); c.className = "sorbo"; c.dataset.quitable = "1"; c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<div class="sorbo-cafe"><svg viewBox="0 0 100 10" preserveAspectRatio="none"><path d="M0 6C10 0 22 0 34 6s26 5 38 0 20-6 28-2v7H0Z"/></svg></div>';
    s.appendChild(c);
    const cafe = c.firstChild;
    let actual = 0, listo = false;
    alVer(s, () => {
      const r = s.getBoundingClientRect();
      const meta = s.contains(document.activeElement) ? 1 : limitar((innerHeight - r.top) / (innerHeight * .75));
      actual += (meta - actual) * .12; if (Math.abs(meta - actual) < .002) actual = meta;
      if (actual >= 1) listo = true;
      c.hidden = listo && actual >= 1;
      if (actual < 1) { c.hidden = false; cafe.style.transform = `translateY(${(actual * (Math.min(r.height, innerHeight * 1.1) / r.height) * 100 + (actual > .97 ? (actual - .97) * 3400 : 0)).toFixed(2)}%)`; }
    });
  });

  /* ═══ 7 · Sección nueva: "Encuentra tu matiz" ═════════════════════════════ */
  bloque("encuentra tu matiz", () => {
    const antes = $("#menu"); if (!antes) return;
    const ANTOJOS = [
      { t: "Fresco y frutal", o: [["Con café", "orange-cloud", "#F2A00C"], ["Sin café", "berry-matcha", "#C8243E"]] },
      { t: "Especiado", o: [["Canela y vainilla", "matiz-latte", "#BE7A3A"], ["Maple", "maple-cinnamon", "#B4531C"], ["Chai", "dirty-chai", "#8A4A22"]] },
      { t: "Dulce y cremoso", o: [["Chocolate", "cocoa-mist", "#5A2E18"], ["Pistache", "pistachio-cream", "#9DB25A"], ["Caramelo con sal", "caramel-salt", "#D08C2C"]] },
    ];
    if (ANTOJOS.some((a) => a.o.some(([, id]) => !porId.has(id)))) return;
    const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; };

    const s = el("section", "secao secao--matiz"); s.id = "encuentra";
    const cab = el("div", "painel painel--cabecalho revelar");
    cab.innerHTML = '<span class="rotulo"><svg><use href="#i-estrella"/></svg></span><h2>Encuentra tu <em>matiz</em></h2><p>Elige dos antojos y mezcla.</p>';
    const zona = el("div", "matiz-zona");
    const elegir = el("div", "painel matiz-elegir"), mesa = el("div", "painel matiz-mesa"), salida = el("div", "matiz-salida");
    salida.setAttribute("aria-live", "polite");

    const h1 = el("h3", null, "1 · ¿Qué se te antoja?"), f1 = el("div", "matiz-botones");
    const h2 = el("h3", null, "2 · Elige tu toque"), f2 = el("div", "matiz-botones");
    h2.hidden = f2.hidden = true;
    elegir.append(h1, f1, h2, f2);

    const lienzo = el("canvas", "matiz-vaso"); lienzo.setAttribute("aria-hidden", "true");
    const pista = el("p", "matiz-pista", "Tu vaso está vacío.");
    const mezclar = el("button", "botao", "Mezclar"); mezclar.type = "button"; mezclar.disabled = true;
    mesa.append(lienzo, pista, mezclar);
    zona.append(elegir, mesa);
    s.append(cab, zona, salida);
    antes.before(s);
    requestAnimationFrame(() => new IntersectionObserver(([e], o) => { if (e.isIntersecting) { cab.classList.add("visto"); o.disconnect(); } }).observe(cab));

    let antojo = null, toque = null, t1 = -9, t2 = -9, ocupado = false;
    const v = lienzoDe(lienzo);
    const pintar = (t) => {
      const { ctx, W, H } = v.listo(); if (!W) return;
      ctx.clearRect(0, 0, W, H);
      const e = Math.min(W / 240, H / 300);
      ctx.translate(W / 2, H / 2); ctx.scale(e, e);
      const forma = () => { ctx.beginPath(); ctx.moveTo(-80, -110); ctx.lineTo(-58, 116); ctx.quadraticCurveTo(0, 134, 58, 116); ctx.lineTo(80, -110); };
      const k1 = antojo ? (quieto ? 1 : suave(limitar((t - t1) / .9))) : 0, k2 = toque ? (quieto ? 1 : suave(limitar((t - t2) / .9))) : 0;
      ctx.save(); forma(); ctx.clip();
      const capa = (nivel, col) => {
        ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-90, 140);
        for (let i = 0; i <= 24; i++) ctx.lineTo(-90 + i * 7.5, nivel + (quieto ? 0 : Math.sin(i * .55 + t * 3) * 3));
        ctx.lineTo(90, 140); ctx.fill();
      };
      if (k2) capa(mezcla(mezcla(130, 30, k1), -66, k2), toque[2]);
      if (k1) capa(mezcla(130, 30, k1), "#4A2512");
      ctx.restore();
      [[k1, "#4A2512", 30], [k2, toque && toque[2], -66]].forEach(([k, col, n]) => {
        if (k > 0 && k < 1) { ctx.strokeStyle = col; ctx.lineWidth = 12 * Math.sin(Math.PI * k) + 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(8, -170); ctx.quadraticCurveTo(0, -100, 0, n + 30 * (1 - k)); ctx.stroke(); }
      });
      ctx.lineWidth = 3; ctx.strokeStyle = "#33231E"; forma(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -110, 80, 13, 0, 0, 7); ctx.stroke();
    };
    if (quieto) { const r = () => pintar(0); new ResizeObserver(r).observe(lienzo); lienzo.redibujar = r; }
    else alVer(lienzo, pintar);
    const redibujar = () => lienzo.redibujar && lienzo.redibujar();
    const ahora = () => performance.now() / 1000;

    const boton = (txt, marcado, fn) => {
      const b = el("button", "botao botao--linha", txt); b.type = "button"; b.setAttribute("aria-pressed", String(marcado));
      b.addEventListener("click", () => { $$("button", b.parentElement).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); fn(); });
      return b;
    };
    ANTOJOS.forEach((a) => f1.appendChild(boton(a.t, false, () => {
      antojo = a; toque = null; t1 = ahora(); mezclar.disabled = true; lienzo.classList.remove("listo"); salida.replaceChildren();
      h2.hidden = f2.hidden = false;
      f2.replaceChildren(...a.o.map((o) => boton(o[0], false, () => {
        toque = o; t2 = ahora(); mezclar.disabled = false; lienzo.classList.add("listo"); salida.replaceChildren();
        pista.textContent = "Haz un círculo sobre el vaso o toca «Mezclar»."; redibujar();
      })));
      pista.textContent = "Ahora elige tu toque."; redibujar();
    })));

    const revelar = () => {
      const [, id] = toque, it = porId.get(id);
      const d = el("article", "dest matiz-resultado");
      const foto = imagen(it.foto); foto.alt = it.nombre; foto.width = foto.height = 800;
      const info = el("div", "dest-info"); info.append(el("h3", null, it.nombre), el("p", null, it.desc));
      const pie = el("div", "dest-pie"), add = el("button", "add"); add.type = "button"; add.dataset.add = it.id; add.disabled = it.disp === "agotado";
      add.innerHTML = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/></svg>';
      add.append(el("span", null, add.disabled ? "Agotado" : "Agregar"));
      add.setAttribute("aria-label", (add.disabled ? "Agotado: " : "Agregar al pedido: ") + it.nombre);
      pie.append(el("span", "precio", precio(it.precio)), add); info.appendChild(pie);
      d.append(foto, info); salida.replaceChildren(d);
    };
    const hacer = () => {
      if (!toque || ocupado) return;
      if (quieto) return revelar();
      ocupado = true;
      const o = el("canvas", "matiz-remolino"); o.setAttribute("aria-hidden", "true"); document.body.appendChild(o);
      const w = lienzoDe(o), col = toque[2], inicio = ahora(), dur = chico ? 1 : 1.35;
      let mostrado = false;
      const paso = () => {
        const k = limitar((ahora() - inicio) / dur), { ctx, W, H } = w.listo(), R = Math.hypot(W, H);
        ctx.clearRect(0, 0, W, H);
        const crece = suave(tramo(k, 0, .45)), abre = suave(tramo(k, .55, 1));
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(W / 2, H / 2, R * .6 * crece, 0, 7);
        if (abre) ctx.moveTo(W / 2 + R * .62 * abre, H / 2), ctx.arc(W / 2, H / 2, R * .62 * abre, Math.PI * 2, 0, true);
        ctx.fill();
        ctx.save(); ctx.clip(); ctx.lineCap = "round";
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = i === 1 ? "rgba(74,37,18,.6)" : "rgba(251,243,226,.55)"; ctx.lineWidth = 26;
          ctx.beginPath();
          for (let j = 0; j <= 80; j++) { const a = j / 80 * 9 + k * 11 + i * 2.1, r = R * .55 * j / 80 * crece; ctx.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); }
          ctx.stroke();
        }
        ctx.restore();
        if (!mostrado && k >= .5) { mostrado = true; revelar(); salida.scrollIntoView({ block: "center", behavior: "instant" }); }
        if (k < 1) requestAnimationFrame(paso); else { o.remove(); ocupado = false; }
      };
      requestAnimationFrame(paso);
      setTimeout(() => { if (ocupado) { o.remove(); ocupado = false; if (!mostrado) revelar(); } }, 2600);
    };
    mezclar.addEventListener("click", hacer);

    // gesto: un círculo con el dedo o el cursor sobre el vaso
    let previo = null, vuelta = 0;
    lienzo.addEventListener("pointermove", (e) => {
      if (!toque) return;
      const r = lienzo.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
      if (previo != null) { let d = a - previo; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; vuelta += d; }
      previo = a;
      if (Math.abs(vuelta) > 5.5) { vuelta = 0; previo = null; hacer(); }
    });
    ["pointerleave", "pointerup", "pointercancel"].forEach((n) => lienzo.addEventListener(n, () => { previo = null; vuelta = 0; }));
  });
})();
