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
    refreshGrid() {},
  };
  window.JJMotion = api;

  if (reduced || !window.gsap || !window.ScrollTrigger || !window.Lenis) return;

  const { gsap, ScrollTrigger, Lenis } = window;
  gsap.registerPlugin(ScrollTrigger);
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
  const isMobile = () => matchMedia("(max-width: 860px)").matches;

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

  // ---------- Parallax del portafolio: cada tarjeta flota a distinta velocidad ----------
  let gridTweens = [];
  const SPEEDS = [-28, 36, -12, 48, -40, 18, 30, -22];
  api.refreshGrid = () => {
    gridTweens.forEach((t) => { t.scrollTrigger && t.scrollTrigger.kill(); t.kill(); });
    gridTweens = [];
    const k = isMobile() ? 0.35 : 1;
    gsap.utils.toArray("#grid .float").forEach((el, i) => {
      const d = SPEEDS[i % SPEEDS.length] * k;
      gridTweens.push(gsap.fromTo(el, { y: d }, {
        y: -d, ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 },
      }));
    });
    ScrollTrigger.refresh();
  };

  // Recalcular posiciones cuando cargan imágenes o fuentes (cambian las alturas)
  window.addEventListener("load", () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => api.refreshGrid(), 250); });
})();
