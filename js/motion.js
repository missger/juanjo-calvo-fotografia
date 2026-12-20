/* Animaciones del sitio: scroll suave (Lenis), parallax de tarjetas y entradas (GSAP + ScrollTrigger).
   Si el usuario prefiere menos movimiento, o si las librerías no cargan, el sitio funciona igual sin animaciones. */
(() => {
  "use strict";
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const headerOffset = () => -(document.querySelector(".site-header")?.offsetHeight || 68);

  // API mínima que usa app.js. Por defecto: comportamiento nativo, sin animaciones.
  const api = {
    enabled: false,
    scrollTo(target) {
      const el = typeof target === "string" ? document.querySelector(target) : target;
      if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    },
    stop() {},
    start() {},
  };
  window.JJMotion = api;

  if (reduced || !window.gsap || !window.ScrollTrigger || !window.Lenis) return;

  const { gsap, ScrollTrigger, Lenis } = window;
  const Flip = window.Flip; // opcional: sin Flip, el filtro cambia sin animación de reacomodo
  gsap.registerPlugin(ScrollTrigger);
  if (Flip) gsap.registerPlugin(Flip);
  api.enabled = true;

  // ---------- Scroll suave ----------
  const lenis = new Lenis({
    lerp: 0.1,
    smoothWheel: true,
    anchors: { offset: headerOffset() }, // los enlaces #ancla del menú también se desplazan con Lenis
  });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  api.scrollTo = (target) => lenis.scrollTo(target, { offset: headerOffset(), duration: 1.4 });
  api.stop = () => lenis.stop();
  api.start = () => lenis.start();

  const mm = gsap.matchMedia();

  // ---------- Entradas al hacer scroll (fundido + leve subida) ----------
  const revealGroups = [
    ".section-head > *",
    ".reels-intro > *",
    ".plans-head > *",
    ".steps li",
    ".plan",
    ".about-copy > *",
    ".contact-copy > :not(.contact-print)",
    ".form",
  ];
  revealGroups.forEach((sel) => {
    const els = gsap.utils.toArray(sel);
    if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 34 }); // opacity (no visibility) para que los campos sigan siendo enfocables
    ScrollTrigger.batch(els, {
      start: "top 90%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 1.05, ease: "power3.out", stagger: 0.09, overwrite: true }),
    });
  });

  // Entrada del hero al cargar
  gsap.from(".hero-copy > *", { autoAlpha: 0, y: 30, duration: 1.1, ease: "power3.out", stagger: 0.1, delay: 0.1 });
  gsap.from(".hero-media", { autoAlpha: 0, y: 50, duration: 1.3, ease: "power3.out", delay: 0.25 });
  // Fotos con parallax: solo fundido de entrada (el desplazamiento lo maneja el parallax)
  [".about-photo", ".contact-print"].forEach((sel) => {
    const el = document.querySelector(sel);
    if (el) gsap.from(el, { autoAlpha: 0, duration: 1.2, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
  });

  // ---------- Parallax suave en hero, sobre mí y contacto ----------
  mm.add(
    { desktop: "(min-width: 861px)", mobile: "(max-width: 860px)" },
    (ctx) => {
      const k = ctx.conditions.mobile ? 0.35 : 1; // menos intensidad en celulares
      const drift = (sel, dist, trigger) => {
        const el = document.querySelector(sel);
        if (!el) return;
        gsap.fromTo(el, { y: dist * k }, {
          y: -dist * k, ease: "none",
          scrollTrigger: { trigger: trigger || el, start: "top bottom", end: "bottom top", scrub: true },
        });
      };
      drift(".hero-print", 70, ".hero");
      drift(".phone", -30, ".hero");
      drift(".about-photo", 50);
      drift(".contact-print", 40);
    }
  );

  // =====================================================================
  // Portafolio como lienzo flotante (escritorio ≥ 900 px) o 2 columnas
  // desalineadas (celular y tablet). Posiciones calculadas con valores fijos.
  // =====================================================================
  const SIZES = { s: 0.15, m: 0.19, l: 0.23 };              // ancho de la tarjeta / ancho del lienzo
  const JX = [-0.012, 0.01, -0.005, 0.012, -0.009, 0.006, 0.011, -0.012, 0.003, -0.007]; // desfase horizontal fijo
  const GAP = [44, 96, 62, 124, 52, 104, 74, 36, 112, 84];   // separación vertical fija (px)
  const COL_START = { desk: [0, 72, 24, 116], mob: [0, 56] };
  const DROP_ROT = [-7, 5, -3, 8, -6, 4, 6, -8];

  let gridEl, floats = [], mode = null, dropped = new Set();

  const visibleFloats = () => floats.filter((f) => f.style.display !== "none");

  function layout() {
    if (!gridEl || !mode) return;
    const W = gridEl.clientWidth;
    const desk = mode === "desk";
    const cols = desk ? 4 : 2;
    const colW = W / cols;
    const vis = visibleFloats();
    vis.forEach((f) => { f.style.width = `${desk ? SIZES[f.dataset.size] * W : colW - 8}px`; });
    const hs = vis.map((f) => f.offsetHeight);
    const colY = COL_START[mode].slice();
    vis.forEach((f, i) => {
      let c = 0;
      for (let k = 1; k < cols; k++) if (colY[k] < colY[c] - 1) c = k;   // columna más baja
      const w = parseFloat(f.style.width);
      let x = desk ? (c + 0.5) * colW - w / 2 + JX[i % JX.length] * W : c * colW + (c ? 8 : 0);
      x = Math.max(0, Math.min(W - w, x));
      f.style.left = `${Math.round(x)}px`;
      f.style.top = `${Math.round(colY[c])}px`;
      colY[c] += hs[i] + (desk ? GAP[i % GAP.length] : 22);
    });
    gridEl.style.height = `${Math.round(Math.max(...colY))}px`;
  }

  // Parallax por profundidad: las tarjetas "cercanas" (profundidad 1) se mueven más
  function setupDepthParallax(range) {
    floats.forEach((f) => {
      const d = parseFloat(f.dataset.depth);
      gsap.fromTo(f.querySelector(".depth"), { y: d * range }, {
        y: -d * range, ease: "none",
        scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: 0.8 },
      });
    });
  }

  // Parallax del mouse: el lienzo se mueve en sentido contrario, máximo 30 px según profundidad
  function setupMouse(section) {
    const qs = floats.map((f) => {
      const m = f.querySelector(".mouse");
      return { d: parseFloat(f.dataset.depth),
        x: gsap.quickTo(m, "x", { duration: 1.1, ease: "power3.out" }),
        y: gsap.quickTo(m, "y", { duration: 1.1, ease: "power3.out" }) };
    });
    const move = (e) => {
      const nx = (e.clientX / innerWidth) * 2 - 1, ny = (e.clientY / innerHeight) * 2 - 1;
      qs.forEach((q) => { q.x(-nx * 30 * q.d); q.y(-ny * 30 * q.d); });
    };
    const reset = () => qs.forEach((q) => { q.x(0); q.y(0); });
    section.addEventListener("mousemove", move);
    section.addEventListener("mouseleave", reset);
    return () => { section.removeEventListener("mousemove", move); section.removeEventListener("mouseleave", reset); reset(); };
  }

  // Entrada: las tarjetas caen una tras otra sobre el lienzo, como fotos sobre una mesa
  function setupEntrance(soft) {
    const pending = floats.filter((f) => !dropped.has(f));
    if (!pending.length) return null;
    gsap.set(pending.map((f) => f.querySelector(".drop")), { opacity: 0 });
    return ScrollTrigger.batch(pending, {
      start: "top 92%",
      once: true,
      onEnter: (batch) => {
        batch.forEach((f) => dropped.add(f));
        gsap.fromTo(batch.map((f) => f.querySelector(".drop")),
          { opacity: 0, y: soft ? -40 : -110, scale: soft ? 1.03 : 1.08, rotation: (i) => DROP_ROT[i % DROP_ROT.length] * (soft ? 0.4 : 1) },
          { opacity: 1, y: 0, scale: 1, rotation: 0, duration: soft ? 0.8 : 1.15, ease: "power3.out", stagger: 0.11, overwrite: true });
      },
    });
  }
  function finishEntrance() {
    floats.forEach((f) => { if (!dropped.has(f)) { dropped.add(f); gsap.set(f.querySelector(".drop"), { opacity: 1, y: 0, scale: 1, rotation: 0 }); } });
  }

  api.initGrid = (grid, list) => {
    gridEl = grid; floats = list;
    grid.classList.add("is-canvas");
    const section = document.getElementById("portafolio");
    const fineHover = matchMedia("(hover: hover) and (pointer: fine)").matches;
    gsap.matchMedia().add({ desk: "(min-width: 900px)", mob: "(max-width: 899.98px)" }, (ctx) => {
      mode = ctx.conditions.desk ? "desk" : "mob";
      grid.classList.toggle("is-mobile", mode === "mob");
      layout();
      setupDepthParallax(mode === "desk" ? 60 : 24);           // celular: parallax suave
      const entrance = setupEntrance(mode === "mob");
      const unMouse = mode === "desk" && fineHover ? setupMouse(section) : null; // sin efecto de mouse en celular
      ScrollTrigger.refresh();
      return () => { unMouse && unMouse(); entrance && entrance.forEach((t) => t.kill()); };
    });
  };

  // Filtros: reacomodo con GSAP Flip; las que no corresponden se desvanecen
  api.filterGrid = (apply) => {
    finishEntrance();
    if (!Flip || !gridEl) { apply(); layout(); ScrollTrigger.refresh(); return; }
    const state = Flip.getState(floats, { props: "opacity" });
    apply();
    layout();
    Flip.from(state, {
      duration: 0.85,
      ease: "power3.inOut",
      absolute: true,
      stagger: 0.02,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.92 }, { opacity: 1, scale: 1, duration: 0.6, delay: 0.25, ease: "power2.out" }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.92, duration: 0.4, ease: "power2.in" }),
      onComplete: () => ScrollTrigger.refresh(),
    });
  };

  // Recalcular cuando cargan fuentes/imágenes o cambia el tamaño de la ventana
  const relayout = () => { layout(); ScrollTrigger.refresh(); };
  window.addEventListener("load", relayout);
  document.fonts && document.fonts.ready.then(relayout);
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(relayout, 200); });
})();
