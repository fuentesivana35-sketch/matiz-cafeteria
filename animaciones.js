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

    // superficie ondulada: rellena desde "nivel" hasta "fondo"
    const ola = (ctx, nivel, fondo, amp, t, fase, x0 = 260, x1 = 764) => {
      ctx.beginPath(); ctx.moveTo(x0, fondo);
      for (let i = 0; i <= 40; i++) ctx.lineTo(mezcla(x0, x1, i / 40), nivel + Math.sin(i * .42 + t * 3 + fase) * amp + Math.sin(i * .19 - t * 2 + fase) * amp * .6);
      ctx.lineTo(x1, fondo); ctx.closePath(); ctx.fill();
    };
    const chorro = (ctx, col, hasta, k, t) => {
      if (k <= 0 || k >= 1) return;
      ctx.strokeStyle = rgb(col); ctx.lineCap = "round"; ctx.lineWidth = 30 * Math.sin(Math.PI * k) + 4;
      ctx.beginPath(); ctx.moveTo(532, -700);
      ctx.bezierCurveTo(532 + Math.sin(t * 5) * 8, 0, 512 - Math.sin(t * 4) * 10, 200, 512, hasta); ctx.stroke();
    };
    const mancha = (ctx, x, y, r, col, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, rgb(col, a)); g.addColorStop(1, rgb(col, 0));
      ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const hielo = (ctx, x, y, lado, giro) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(giro);
      ctx.fillStyle = "rgba(255,255,255,.34)"; ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(-lado / 2, -lado / 2, lado, lado, lado * .22); ctx.fill(); ctx.stroke(); ctx.restore();
    };
    const vaso = (V) => {
      const media = (y) => mezcla(V.rb, V.rf, tramo(y, V.boca, V.base));
      const contorno = (ctx) => {
        ctx.beginPath(); ctx.moveTo(512 - V.rb, V.boca); ctx.lineTo(512 - V.rf, V.base);
        ctx.quadraticCurveTo(512, V.base + 34, 512 + V.rf, V.base); ctx.lineTo(512 + V.rb, V.boca);
      };
      const vidrio = (ctx) => {
        ctx.lineWidth = 5; ctx.strokeStyle = "rgba(51,35,30,.35)"; contorno(ctx); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(512, V.boca, V.rb, 30, 0, 0, 7); ctx.stroke();
        ctx.lineWidth = 12; ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineCap = "round";
        const y0 = V.boca + 60, y1 = V.base - 75;
        ctx.beginPath(); ctx.moveTo(512 - media(y0) + 26, y0); ctx.lineTo(512 - media(y1) + 24, y1); ctx.stroke();
      };
      return { contorno, vidrio };
    };
    const oleaje = (k) => 3 + 14 * Math.sin(Math.PI * limitar(k));

    /* Orange Cloud: naranja, hielo, espresso y espuma */
    const NARANJA = [242, 160, 12], CAFE = [62, 30, 12], ESPUMA = [250, 241, 222];
    const orange = (ctx, p, t) => {
      const V = { boca: 297, base: 838, rb: 193, rf: 148 }, v = vaso(V);
      const a = suave(tramo(p, .05, .24)), h = tramo(p, .22, .38), b = suave(tramo(p, .36, .53)), c = suave(tramo(p, .54, .68));
      const nJugo = mezcla(V.base + 24, 500, a), nCafe = mezcla(nJugo, 372, b), nEsp = mezcla(nCafe, 312, c);
      ctx.save(); v.contorno(ctx); ctx.clip();
      if (c > 0) { ctx.fillStyle = rgb(ESPUMA); ola(ctx, nEsp, nCafe + 26, oleaje(c), t, 2); }
      if (b > 0) {
        ctx.fillStyle = rgb(CAFE); ola(ctx, nCafe, nJugo + 26, oleaje(b), t, 4);
        for (let i = 0; i < 6; i++) mancha(ctx, 372 + i * 56 + Math.sin(t + i) * 12, nJugo + b * (18 + (i % 3) * 30), 24 + b * 34, CAFE, .8 * b);
      }
      if (a > 0) {
        const g = ctx.createLinearGradient(0, nJugo, 0, V.base);
        g.addColorStop(0, rgb(NARANJA)); g.addColorStop(1, rgb([228, 132, 0]));
        ctx.fillStyle = g;
        if (b > 0) ctx.globalAlpha = .92;
        ola(ctx, nJugo, 900, oleaje(a) * (1 - b * .6), t, 0); ctx.globalAlpha = 1;
      }
      [[430, 610, 108, -.3], [585, 540, 116, .45], [500, 725, 98, .15]].forEach(([x, y, l, g], i) => {
        const k = suave(tramo(h, i * .2, .6 + i * .2));
        if (k > 0) hielo(ctx, x, mezcla(-120, y + Math.sin(t * 2 + i) * 4, k), l, g * k);
      });
      ctx.restore();
      chorro(ctx, NARANJA, nJugo, tramo(p, .04, .25), t);
      chorro(ctx, CAFE, nCafe, tramo(p, .35, .54), t);
      if (c > 0) { // nube de espuma sobre el borde
        ctx.fillStyle = rgb(ESPUMA);
        [[440, 300, 62], [520, 272, 78], [600, 300, 60]].forEach(([x, y, r]) => { ctx.beginPath(); ctx.ellipse(x, y + (1 - c) * 40, r * c, r * .62 * c, 0, 0, 7); ctx.fill(); });
      }
      v.vidrio(ctx);
    };

    /* Matiz Latte: espresso, leche que dibuja el arte latte, vainilla y canela */
    const latte = (ctx, p, t) => {
      const cx = 509, cy = 432, rx = 172, ry = 80;
      const a = suave(tramo(p, .05, .22)), b = suave(tramo(p, .24, .50)), c = tramo(p, .50, .60), d = tramo(p, .58, .70);
      ctx.fillStyle = "#C76C4A"; ctx.beginPath(); ctx.ellipse(512, 630, 280, 112, 0, 0, 7); ctx.fill(); // plato
      const cuerpo = () => { ctx.beginPath(); ctx.moveTo(cx - rx, cy); ctx.bezierCurveTo(cx - rx + 8, 640, cx - 90, 668, cx, 668); ctx.bezierCurveTo(cx + 90, 668, cx + rx - 8, 640, cx + rx, cy); };
      ctx.strokeStyle = "#F4EADA"; ctx.lineWidth = 34; ctx.beginPath(); ctx.ellipse(690, 500, 52, 58, 0, -1.7, 1.7); ctx.stroke(); // asa
      ctx.fillStyle = "#F4EADA"; cuerpo(); ctx.fill();
      ctx.strokeStyle = "rgba(51,35,30,.3)"; ctx.lineWidth = 4; cuerpo(); ctx.stroke();
      ctx.fillStyle = "#D9CBB4"; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill();
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx - 12, ry - 9, 0, 0, 7); ctx.clip();
      if (a > 0) { // el nivel sube dentro de la taza
        ctx.fillStyle = tono([66, 32, 14], [190, 122, 58], b);
        ctx.beginPath(); ctx.ellipse(cx, mezcla(cy + 110, cy + 3, a), (rx - 12) * mezcla(.55, 1, a), (ry - 9) * mezcla(.55, 1, a), 0, 0, 7); ctx.fill();
      }
      // roseta: se dibuja hoja por hoja
      ctx.strokeStyle = "#FBF3E2"; ctx.lineCap = "round";
      for (let i = 0; i < 7; i++) {
        const k = suave(tramo(b, i / 9, i / 9 + .3)); if (!k) continue;
        const y = cy + 44 - i * 15, ancho = (78 - i * 8) * k;
        ctx.lineWidth = 11 - i * .7; ctx.beginPath(); ctx.moveTo(cx - ancho, y - 14 * k); ctx.quadraticCurveTo(cx, y + 18, cx + ancho, y - 14 * k); ctx.stroke();
      }
      if (b > .75) { ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(cx, cy + 62); ctx.lineTo(cx, mezcla(cy + 62, cy - 62, tramo(b, .75, 1))); ctx.stroke(); }
      for (let i = 0; i < 90; i++) { // canela espolvoreada
        const k = tramo(d, azar(i) * .6, azar(i) * .6 + .4); if (!k) continue;
        ctx.fillStyle = "rgba(122,62,22,.85)"; const x = cx + 30 + (azar(i + 3) - .3) * 150, y = cy + (azar(i + 7) - .5) * 100;
        ctx.beginPath(); ctx.arc(x, mezcla(y - 260, y, k), 2 + azar(i + 11) * 3, 0, 7); ctx.fill();
      }
      ctx.restore();
      chorro(ctx, [66, 32, 14], cy + 20, tramo(p, .04, .23), t);
      chorro(ctx, [251, 243, 226], cy, tramo(p, .23, .49), t);
      if (c > 0) { // la vaina de vainilla cae al plato
        const k = suave(c);
        ctx.save(); ctx.translate(mezcla(200, 345, k), mezcla(150, 625, k)); ctx.rotate(mezcla(-1.6, .92, k));
        ctx.strokeStyle = "#2E1B12"; ctx.lineWidth = 15; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-140, 0); ctx.quadraticCurveTo(0, 18, 140, -4); ctx.stroke(); ctx.restore();
      }
    };

    /* Berry Matcha: frutos rojos, leche y matcha que se tiñen entre sí */
    const FRUTA = [200, 36, 62], LECHE = [247, 240, 224], MATCHA = [128, 168, 52], MENTA = [198, 214, 132];
    const berry = (ctx, p, t) => {
      const V = { boca: 312, base: 812, rb: 168, rf: 126 }, v = vaso(V);
      const a = suave(tramo(p, .05, .26)), b = suave(tramo(p, .27, .47)), c = suave(tramo(p, .48, .68));
      const nFruta = mezcla(V.base + 24, 632, a), nLeche = mezcla(nFruta, 480, b), nMatcha = mezcla(nLeche, 346, c);
      ctx.save(); v.contorno(ctx); ctx.clip();
      if (c > 0) { ctx.fillStyle = tono(LECHE, MATCHA, c); ola(ctx, nMatcha, nFruta + 30, oleaje(c), t, 2); }
      if (b > 0) {
        const g = ctx.createLinearGradient(0, nLeche, 0, nFruta);
        g.addColorStop(0, tono(LECHE, MENTA, c)); g.addColorStop(.6, tono(LECHE, MENTA, c));
        g.addColorStop(1, tono(LECHE, [222, 112, 120], suave(tramo(p, .34, .54))));
        ctx.fillStyle = g; ola(ctx, nLeche, nFruta + 30, oleaje(b), t, 4);
      }
      for (let i = 0; i < 6 && c > 0; i++) mancha(ctx, 400 + i * 45 + Math.sin(t + i * 2) * 14, nLeche + c * (50 + (i % 3) * 45), 30 + c * 40, MATCHA, .75 * Math.sin(Math.PI * Math.min(.85, c)));
      if (a > 0) {
        const g = ctx.createLinearGradient(0, nFruta, 0, V.base);
        g.addColorStop(0, rgb(FRUTA)); g.addColorStop(1, rgb([150, 20, 46]));
        ctx.fillStyle = g; ola(ctx, nFruta, 870, oleaje(a) * (1 - b * .5), t, 0);
        for (let i = 0; i < 5 && b > 0; i++) mancha(ctx, 405 + i * 54, nFruta - b * (10 + (i % 3) * 22), 26 + b * 26, FRUTA, .6 * b);
      }
      ctx.restore();
      chorro(ctx, FRUTA, nFruta, tramo(p, .04, .27), t);
      chorro(ctx, LECHE, nLeche, tramo(p, .26, .48), t);
      chorro(ctx, MATCHA, nMatcha, tramo(p, .47, .69), t);
      v.vidrio(ctx);
    };

    [
      ["orange-cloud", orange, [NARANJA, ESPUMA, [132, 70, 20]]],
      ["matiz-latte", latte, [[150, 82, 34], [240, 226, 200], [190, 122, 58]]],
      ["berry-matcha", berry, [FRUTA, MENTA, MATCHA]],
    ].forEach(([id, dibujar, olas]) => {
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
      let actual = 0;
      alVer(caja, (t) => {
        const meta = limitar(-caja.getBoundingClientRect().top / (caja.offsetHeight - lienzo.clientHeight || 1));
        actual += (meta - actual) * .14; if (Math.abs(meta - actual) < .001) actual = meta;
        const p = actual, { ctx, W, H } = v.listo();
        ctx.fillStyle = FONDO; ctx.fillRect(0, 0, W, H);
        const lado = Math.min(W * 1.5, H * .98), real = suave(tramo(p, .70, .79));
        ctx.save(); ctx.translate((W - lado) / 2, (H - lado) / 2); ctx.scale(lado / 1024, lado / 1024);
        if (real < 1 && p < .93) { ctx.globalAlpha = 1 - real; dibujar(ctx, p, t); }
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
    const taza = imagen("assets/img/sobre.webp"), CREMA = color("--crema", "#F3E9D8");
    let actual = 0;
    alVer(caja, (t) => {
      const curso = caja.offsetHeight - innerHeight;
      const meta = limitar(-caja.getBoundingClientRect().top / (curso || 1));
      actual += (meta - actual) * .16; if (Math.abs(meta - actual) < .001) actual = meta;
      const p = actual;
      lienzo.style.opacity = tramo(p, 0, .16).toFixed(3);
      if (!p) return;
      const { ctx, W, H } = v.listo(), R = Math.hypot(W, H) / 2;
      const acerca = suave(tramo(p, .10, .36)), dentro = suave(tramo(p, .28, .40)), giro = suave(tramo(p, .60, .80)), latte = suave(tramo(p, .78, .93));
      // la cámara se acerca a la espuma
      if (dentro < 1 && origen.width) {
        const z = 1 + acerca * acerca * 5;
        ctx.save(); ctx.translate(W / 2, H * .46); ctx.scale(z, z); ctx.drawImage(origen, -W / 2, -H * .46, W, H); ctx.restore();
        ctx.fillStyle = `rgba(250,240,220,${suave(tramo(p, .24, .34))})`; ctx.fillRect(0, 0, W, H);
      }
      if (dentro > 0) {
        ctx.globalAlpha = dentro;
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, "#E9CFA4"); g.addColorStop(.35, "#9A5A2A"); g.addColorStop(1, "#3A1C0C");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // remolinos de café
        for (let i = 0; i < 9; i++) {
          ctx.strokeStyle = i % 2 ? "rgba(240,214,170,.4)" : "rgba(60,28,10,.55)"; ctx.lineWidth = 10 + azar(i) * 34; ctx.lineCap = "round";
          const r = R * (.14 + i * .11), a0 = t * (.5 + azar(i)) + i * 1.7 + p * 9;
          ctx.beginPath(); ctx.arc(W / 2, H / 2, r, a0, a0 + 1.6 + azar(i + 4) * 1.6); ctx.stroke();
        }
        // hielos que suben mientras la cámara cae
        for (let i = 0; i < (chico ? 7 : 14); i++) {
          const l = 40 + azar(i + 1) * 90, x = azar(i + 9) * W, y = ((azar(i + 5) * 1.4 - p * (2.2 + azar(i))) % 1.4 + 1.4) % 1.4 * H - .2 * H;
          ctx.save(); ctx.translate(x, y); ctx.rotate(t * .4 * (azar(i) - .5) + i);
          ctx.fillStyle = "rgba(255,248,232,.22)"; ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.roundRect(-l / 2, -l / 2, l, l, l * .22); ctx.fill(); ctx.stroke(); ctx.restore();
        }
        ctx.globalAlpha = 1;
      }
      // el remolino se cierra y se vuelve el latte de la siguiente sección
      if (giro > 0) {
        ctx.fillStyle = CREMA; ctx.beginPath(); ctx.rect(0, 0, W, H);
        const radio = mezcla(R * 1.1, Math.min(W, H) * .17, giro);
        ctx.moveTo(W / 2 + radio, H / 2); ctx.arc(W / 2, H / 2, radio, Math.PI * 2, 0, true); ctx.fill();
        ctx.strokeStyle = "rgba(251,243,226,.9)"; ctx.lineCap = "round"; ctx.lineWidth = radio * .08;
        ctx.beginPath();
        for (let i = 0; i <= 90; i++) { const a = i / 90 * 12 + t * 2, r = radio * .85 * i / 90; ctx.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); }
        ctx.globalAlpha = giro; ctx.stroke(); ctx.globalAlpha = 1;
      }
      if (latte > 0 && lista(taza)) {
        ctx.globalAlpha = latte; ctx.fillStyle = CREMA; ctx.fillRect(0, 0, W, H);
        // la taza de la foto (centro 935,375 de 1376×768) queda al centro de la pantalla
        const e = Math.min(W / 620, H / 560) * mezcla(.6, 1, latte);
        ctx.globalCompositeOperation = "multiply";
        ctx.drawImage(taza, W / 2 - 900 * e, H / 2 - 390 * e, 1376 * e, 768 * e);
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      }
    });
  });

  /* ═══ 3 · Fotos que se arman con el scroll: taza y tamper ═════════════════ */
  const arte = (selector, clave, preparar) => bloque(clave, () => {
    if (quieto) return;
    const original = $(selector); if (!original) return;
    fetch(`assets/img/anim/${clave}.json`).then((r) => (r.ok ? r.json() : Promise.reject(r.status))).then((meta) => {
      const fotos = { original: imagen(original.getAttribute("src")), base: imagen(`assets/img/anim/${clave}-base.webp`) };
      meta.forEach(([n]) => (fotos[n] = imagen(`assets/img/anim/${n}.webp`)));
      return Promise.all(Object.values(fotos).map((i) => i.decode())).then(() => {
        const lienzo = document.createElement("canvas");
        lienzo.width = 1376; lienzo.height = 768; lienzo.className = original.className; lienzo.setAttribute("aria-hidden", "true");
        const ctx = lienzo.getContext("2d"), pintar = preparar(ctx, fotos, meta);
        original.after(lienzo); original.style.display = "none";
        let actual = 0;
        alVer(original.parentElement, (t) => {
          const r = lienzo.getBoundingClientRect();
          const meta = limitar((innerHeight - r.top) / (innerHeight * .9));
          actual += (meta - actual) * .1; if (Math.abs(meta - actual) < .002) actual = meta;
          lienzo.style.transform = original.style.transform;
          ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, 1376, 768);
          pintar(actual, t);
        });
      });
    }).catch((e) => console.warn("Animación desactivada (" + clave + "):", e));
  });

  arte("#intro .arte", "sobre", (ctx, fotos, meta) => (p) => {
    if (p >= 1) return ctx.drawImage(fotos.original, 0, 0);
    const k = suave(p), falta = 1 - k, cx = 935, cy = 390;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(-.13 * falta); ctx.drawImage(fotos.base, -cx, -cy); ctx.restore();
    ctx.globalCompositeOperation = "multiply";
    meta.forEach(([n, x, y, w, h], i) => {
      const mx = x + w / 2 - cx, my = y + h / 2 - cy, ang = falta * (n.startsWith("grano") ? 2.2 + azar(i) : 1.9), lejos = 1 + falta * (n.startsWith("grano") ? .25 : .12);
      const px = cx + (mx * Math.cos(ang) - my * Math.sin(ang)) * lejos, py = cy + (mx * Math.sin(ang) + my * Math.cos(ang)) * lejos * .8 - Math.sin(Math.PI * k) * (60 + azar(i) * 60);
      ctx.save(); ctx.translate(px, py); ctx.rotate(falta * (azar(i + 2) - .5) * 6); ctx.drawImage(fotos[n], -w / 2, -h / 2); ctx.restore();
    });
    ctx.globalCompositeOperation = "source-over";
  });

  arte("#nosotros .arte", "filosofia", (ctx, fotos, meta) => {
    let golpe = -9, antes = 0;
    return (p, t) => {
      if (antes < .97 && p >= .97) golpe = t;
      antes = p;
      const k = limitar((t - golpe) / .9);
      if (p >= .97) ctx.drawImage(fotos.original, 0, 0);
      else {
        ctx.drawImage(fotos.base, 0, 0);
        const [n, x, y] = meta[0];
        ctx.drawImage(fotos[n], x, y - (1 - suave(p)) * 115);
      }
      if (k < 1) { // saltan algunos granos
        for (let i = 0; i < 9; i++) {
          const x = 585 + (i - 4) * (20 + azar(i) * 30) * k, y = 500 - Math.sin(Math.PI * k) * (70 + azar(i + 3) * 120) + k * 40;
          ctx.save(); ctx.translate(x, y); ctx.rotate(k * 7 + i); ctx.globalAlpha = 1 - tramo(k, .7, 1);
          ctx.fillStyle = "#4A2A16"; ctx.beginPath(); ctx.ellipse(0, 0, 15, 11, 0, 0, 7); ctx.fill();
          ctx.strokeStyle = "#1F0E06"; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, 5, 12, 0); ctx.stroke(); ctx.restore();
        }
      }
    };
  });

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
    const DIB = {
      naranja: '<circle cx="20" cy="20" r="18" fill="#F59A14"/><circle cx="20" cy="20" r="14" fill="#FFD27A"/><path d="M20 6v28M6 20h28M10 10l20 20M30 10L10 30" stroke="#F59A14" stroke-width="2.5"/>',
      canela: '<rect x="3" y="15" width="34" height="10" rx="3" fill="#9A5326"/><path d="M6 18h28M6 22h26" stroke="#6E3413" stroke-width="1.5"/>',
      grano: '<ellipse cx="20" cy="20" rx="11" ry="15" fill="#4A2A16"/><path d="M20 6c-7 8 7 20 0 28" fill="none" stroke="#1F0E06" stroke-width="2.5"/>',
      vainilla: '<path d="M6 34C14 24 24 14 35 5" fill="none" stroke="#2E1B12" stroke-width="5" stroke-linecap="round"/>',
      hoja: '<path d="M6 34C6 14 20 6 36 4c0 20-10 30-30 30Z" fill="#5E9A35"/><path d="M8 32L28 12" stroke="#3C6B1F" stroke-width="2" fill="none"/>',
      fruta: '<g fill="#C8243E"><circle cx="20" cy="12" r="7"/><circle cx="13" cy="20" r="7"/><circle cx="27" cy="20" r="7"/><circle cx="17" cy="29" r="7"/><circle cx="25" cy="28" r="7"/></g>',
      pistache: '<ellipse cx="20" cy="20" rx="10" ry="16" fill="#C9B47A" transform="rotate(30 20 20)"/><ellipse cx="20" cy="20" rx="6" ry="12" fill="#8FAE4A" transform="rotate(30 20 20)"/>',
      choco: '<rect x="7" y="7" width="26" height="26" rx="4" fill="#5A2E18"/><path d="M20 8v24M8 20h24" stroke="#3A1B0C" stroke-width="2"/>',
      sal: '<path d="M20 5l13 13-13 16L7 19Z" fill="#fff" stroke="#B9A58B" stroke-width="2"/>',
      caramelo: '<path d="M20 4C30 18 33 23 33 27a13 11 0 0 1-26 0c0-4 3-9 13-23Z" fill="#C97A1E"/>',
      anis: '<g fill="#7A3A17"><path id="p" d="M20 20L16 9l4-7 4 7Z"/><use href="#p" transform="rotate(60 20 20)"/><use href="#p" transform="rotate(120 20 20)"/><use href="#p" transform="rotate(180 20 20)"/><use href="#p" transform="rotate(240 20 20)"/><use href="#p" transform="rotate(300 20 20)"/></g>',
      maple: '<path d="M20 3l4 9 8-4-3 11 8 1-10 8 2 6-9-2-9 2 2-6L3 20l8-1-3-11 8 4Z" fill="#B4531C"/>',
    };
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
        s.innerHTML = `<svg viewBox="0 0 40 40">${DIB[INGREDIENTES[id][i % 3]]}</svg>`;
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
