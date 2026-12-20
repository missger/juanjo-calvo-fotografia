(() => {
  "use strict";

  // Números de WhatsApp por país
  const WHATSAPP = {
    cl: { num: "56920611278", label: "Chile · +56 9 2061 1278", pais: "Chile" },
    pe: { num: "51993452960", label: "Perú · +51 993 452 960", pais: "Perú" },
  };

  const CATS = [
    { id: "todo", label: "Todo" },
    { id: "editorial", label: "Editorial & Moda" },
    { id: "comercial", label: "Comercial & Corporativo" },
    { id: "retrato", label: "Retrato & Marca personal" },
    { id: "films", label: "Films & Arte" },
  ];
  const catLabel = (id) => CATS.find((c) => c.id === id).label;

  // type: foto | reel.  w/h = tamaño de la miniatura para reservar espacio
  const ITEMS = [
    { t: "foto", cat: "editorial", src: "santelmo-1", w: 525, h: 700, title: "San Telmo", sub: "Editorial de calle · Buenos Aires" },
    { t: "reel", cat: "editorial", src: "r4", w: 480, h: 640, title: "San Telmo, detrás de cámara", sub: "Foto + video el mismo día" },
    { t: "foto", cat: "editorial", src: "rollerslam-1", w: 525, h: 700, title: "Rollerslam", sub: "Editorial de moda · dirección de arte @irkita_" },
    { t: "foto", cat: "editorial", src: "afterdark", w: 525, h: 700, title: "After dark", sub: "Retrato nocturno con @josefabenitez_" },
    { t: "reel", cat: "comercial", src: "r0", w: 361, h: 640, title: "Portafolio comercial", sub: "Corporativo, automotriz y gastronomía" },
    { t: "foto", cat: "editorial", src: "santelmo-2", w: 525, h: 700, title: "San Telmo", sub: "Editorial de calle · Buenos Aires" },
    { t: "reel", cat: "retrato", src: "r3", w: 361, h: 640, title: "Cuenta tu historia", sub: "Sesiones para personas, profesionales y marcas" },
    { t: "foto", cat: "editorial", src: "rollerslam-2", w: 525, h: 700, title: "Rollerslam", sub: "Detalle · modelo @chiojf" },
    { t: "reel", cat: "films", src: "r1", w: 360, h: 640, title: "Atardeceres rojos", sub: "Cortometraje · una fábula de fuego y flamenco" },
    { t: "foto", cat: "editorial", src: "santelmo-3", w: 525, h: 700, title: "San Telmo", sub: "Editorial de calle · Buenos Aires" },
    { t: "reel", cat: "editorial", src: "r8", w: 361, h: 640, title: "Rollerslam, backstage", sub: "Noticias de un partido en otro planeta" },
    { t: "foto", cat: "retrato", src: "agua", w: 700, h: 700, title: "Retrato en movimiento", sub: "Agua, luz y una toma exacta" },
    { t: "reel", cat: "retrato", src: "r10", w: 361, h: 640, title: "¿Eres fotogénico?", sub: "Ser interesante también se fotografía" },
    { t: "foto", cat: "editorial", src: "santelmo-4", w: 525, h: 700, title: "San Telmo", sub: "Editorial de calle · Buenos Aires" },
    { t: "reel", cat: "films", src: "r5", w: 361, h: 640, title: "La flor del tren", sub: "Dedal de oro · arte visual" },
    { t: "foto", cat: "editorial", src: "rollerslam-3", w: 525, h: 700, title: "Rollerslam", sub: "Editorial de moda deportiva" },
    { t: "reel", cat: "comercial", src: "r7", w: 361, h: 640, title: "Producción en locación", sub: "Backstage de una sesión" },
    { t: "foto", cat: "editorial", src: "santelmo-5", w: 525, h: 700, title: "Feria de San Pedro Telmo", sub: "Editorial de calle · Buenos Aires" },
    { t: "reel", cat: "films", src: "r6", w: 361, h: 640, title: "Zombie walk", sub: "Retrato de calle · “Debí tirar más fotos”" },
    { t: "foto", cat: "editorial", src: "santelmo-6", w: 525, h: 700, title: "San Telmo", sub: "Editorial de calle · Buenos Aires" },
    { t: "reel", cat: "retrato", src: "r11", w: 360, h: 640, title: "Este soy yo", sub: "Sesión de autorretrato" },
    { t: "foto", cat: "editorial", src: "santelmo-7", w: 525, h: 700, title: "San Telmo", sub: "Editorial de calle · Buenos Aires" },
    { t: "foto", cat: "films", src: "costa", w: 700, h: 297, title: "Costa", sub: "Paisaje" },
  ];

  const RAIL = ["r8", "r3", "r0", "r10", "r5", "r6", "r4", "r1"];

  const thumb = (it) => (it.t === "foto" ? `img/fotos/${it.src}-sm.jpg` : `img/reels/${it.src}.jpg`);
  const full = (it) => (it.t === "foto" ? `img/fotos/${it.src}.jpg` : `video/${it.src}.mp4`);
  const PLAY = '<svg viewBox="0 0 14 16" aria-hidden="true"><path d="M0 0v16l14-8z" fill="currentColor"/></svg>';
  const canHover = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches;

  // ---------- Portafolio ----------
  const grid = document.getElementById("grid");
  const filters = document.getElementById("filters");
  let current = "todo";
  let visible = ITEMS;

  CATS.forEach((c) => {
    const n = c.id === "todo" ? ITEMS.length : ITEMS.filter((i) => i.cat === c.id).length;
    const b = document.createElement("button");
    b.className = "filter";
    b.type = "button";
    b.setAttribute("role", "tab");
    b.dataset.cat = c.id;
    b.setAttribute("aria-selected", String(c.id === current));
    b.innerHTML = `${c.label}<small>${n}</small>`;
    b.addEventListener("click", () => setFilter(c.id));
    filters.appendChild(b);
  });

  function setFilter(id) {
    if (id === current) return;
    current = id;
    filters.querySelectorAll(".filter").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.cat === id)));
    // Con animaciones: motion.js reacomoda las tarjetas con GSAP Flip. Sin animaciones: cambio directo.
    if (window.JJMotion && window.JJMotion.filterGrid) window.JJMotion.filterGrid(applyFilter);
    else applyFilter();
  }

  function attachPreview(el, src, host = el) {
    if (!canHover || reduced) return;
    let v;
    el.addEventListener("mouseenter", () => {
      if (!v) {
        v = document.createElement("video");
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
        v.src = `video/${src}.mp4`;
        host.appendChild(v);
      }
      v.play().then(() => el.classList.add("previewing")).catch(() => {});
    });
    el.addEventListener("mouseleave", () => { if (v) { v.pause(); el.classList.remove("previewing"); } });
  }

  // Valores fijos por tarjeta (no aleatorios): rotación (-4° a 4°), profundidad (0,2 a 1),
  // tamaño en el lienzo y flotación en reposo.
  const ROT = [-3.2, 2.4, -1.4, 3.6, -2.6, 1.2, 2.9, -3.8, 0.8, -2.1, 3.3, -0.9];
  const DEPTH = [0.55, 0.9, 0.3, 0.75, 1, 0.4, 0.65, 0.2, 0.85, 0.5, 0.95, 0.35];
  const SIZE = ["l", "s", "m", "m", "l", "s", "m", "l", "s", "m", "s", "l"];
  const BOB_DUR = [5.2, 6.4, 4.3, 6.9, 4.8, 5.8, 4.1, 6.1, 5.5, 4.6, 6.6, 5.0];

  const floats = ITEMS.map((it, i) => {
    const f = document.createElement("div");
    f.className = "float";
    f.dataset.cat = it.cat;
    f.dataset.size = SIZE[i % SIZE.length];
    f.dataset.depth = DEPTH[i % DEPTH.length];
    f.style.setProperty("--bob-dur", `${BOB_DUR[i % BOB_DUR.length]}s`);
    f.style.setProperty("--bob-amp", `${4 + (i % 3)}px`);
    f.style.setProperty("--bob-delay", `${-((i * 1.37) % 7).toFixed(2)}s`);
    // Capas: .drop (entrada) > .mouse (parallax del mouse) > .depth (parallax del scroll) > .bob (flotación) > tarjeta
    f.innerHTML = '<div class="drop"><div class="mouse"><div class="depth"><div class="bob"></div></div></div></div>';
    const b = document.createElement("button");
    b.type = "button";
    b.className = "card";
    b.style.setProperty("--rot", `${ROT[i % ROT.length]}deg`);
    b.setAttribute("aria-label", `${it.t === "reel" ? "Ver reel" : "Ver foto"}: ${it.title}`);
    b.innerHTML = `
      <span class="card-media">
        <img src="${thumb(it)}" alt="${it.title}, ${it.sub}" width="${it.w}" height="${it.h}" loading="lazy">
        ${it.t === "reel" ? `<span class="card-badge">${PLAY}Reel</span>` : ""}
      </span>
      <span class="card-cap"><span class="card-title">${it.title}</span><span class="card-cat">${catLabel(it.cat)}</span></span>`;
    b.addEventListener("click", () => { const k = visible.indexOf(it); if (k >= 0) openLightbox(visible, k); });
    if (it.t === "reel") attachPreview(b, it.src, b.querySelector(".card-media"));
    f.querySelector(".bob").appendChild(b);
    grid.appendChild(f);
    return f;
  });

  // Muestra solo las tarjetas de la categoría elegida (el orden del visor sigue al filtro)
  function applyFilter() {
    visible = current === "todo" ? ITEMS : ITEMS.filter((i) => i.cat === current);
    floats.forEach((f) => { f.style.display = current === "todo" || f.dataset.cat === current ? "" : "none"; });
  }
  applyFilter();
  window.JJMotion && window.JJMotion.initGrid && window.JJMotion.initGrid(grid, floats);

  // ---------- Rail de reels ----------
  const rail = document.getElementById("rail");
  const railItems = RAIL.map((s) => ITEMS.find((i) => i.src === s));
  railItems.forEach((it, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "reel";
    b.setAttribute("aria-label", `Ver reel: ${it.title}`);
    b.innerHTML = `<span class="reel-media"><img src="${thumb(it)}" alt="" width="${it.w}" height="${it.h}" loading="lazy">
      <span class="reel-play">${PLAY}</span></span>
      <span class="reel-info"><b>${it.title}</b><span>${it.sub}</span></span>`;
    b.addEventListener("click", () => openLightbox(railItems, idx));
    attachPreview(b, it.src, b.querySelector(".reel-media"));
    rail.appendChild(b);
  });

  // ---------- Lightbox ----------
  const lb = document.getElementById("lightbox");
  const stage = document.getElementById("lbStage");
  const cap = document.getElementById("lbCaption");
  let lbList = [], lbIdx = 0;

  function showItem() {
    const it = lbList[lbIdx];
    stage.innerHTML = "";
    if (it.t === "foto") {
      const img = new Image();
      img.src = full(it);
      img.alt = `${it.title}, ${it.sub}`;
      stage.appendChild(img);
    } else {
      const v = document.createElement("video");
      v.src = full(it);
      v.poster = thumb(it);
      v.controls = true; v.autoplay = true; v.playsInline = true;
      stage.appendChild(v);
      v.play().catch(() => {});
    }
    cap.innerHTML = `<b>${it.title}</b><span>${it.sub} · ${catLabel(it.cat)} · ${lbIdx + 1}/${lbList.length}</span>`;
  }
  // Transiciones del visor (Web Animations API; sin animación si se prefiere menos movimiento)
  const EASE = "cubic-bezier(.2,.7,.2,1)";
  const anim = (el, frames, ms) => {
    if (reduced || !el.animate) return Promise.resolve();
    el.getAnimations().forEach((x) => x.cancel()); // evita acumular animaciones
    return el.animate(frames, { duration: ms, easing: EASE, fill: "both" }).finished.catch(() => {});
  };
  let busy = false;

  function openLightbox(list, idx) {
    lbList = list; lbIdx = idx;
    showItem();
    lb.showModal();
    window.JJMotion && window.JJMotion.stop();
    anim(lb, [{ opacity: 0 }, { opacity: 1 }], 320);
    anim(stage, [{ opacity: 0, transform: "translateY(18px) scale(.97)" }, { opacity: 1, transform: "none" }], 520);
    anim(cap, [{ opacity: 0 }, { opacity: 1 }], 520);
  }
  async function closeLightbox() {
    if (!lb.open || busy) return;
    busy = true;
    const v = stage.querySelector("video");
    if (v) v.pause();
    await Promise.all([
      anim(stage, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.97)" }], 260),
      anim(lb, [{ opacity: 1 }, { opacity: 0 }], 300),
    ]);
    lb.close();
    busy = false;
  }
  async function step(d) {
    if (busy) return;
    busy = true;
    const v = stage.querySelector("video");
    if (v) v.pause();
    await anim(stage, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: `translateX(${d * -28}px)` }], 200);
    lbIdx = (lbIdx + d + lbList.length) % lbList.length;
    showItem();
    await anim(stage, [{ opacity: 0, transform: `translateX(${d * 28}px)` }, { opacity: 1, transform: "none" }], 320);
    busy = false;
  }
  document.getElementById("lbPrev").addEventListener("click", () => step(-1));
  document.getElementById("lbNext").addEventListener("click", () => step(1));
  document.getElementById("lbClose").addEventListener("click", closeLightbox);
  lb.addEventListener("cancel", (e) => { e.preventDefault(); closeLightbox(); }); // tecla Esc
  lb.addEventListener("close", () => {
    stage.innerHTML = "";
    lb.getAnimations().forEach((a) => a.cancel());
    stage.getAnimations().forEach((a) => a.cancel());
    window.JJMotion && window.JJMotion.start();
  });
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target === stage) closeLightbox(); });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  });
  let tx = null;
  lb.addEventListener("touchstart", (e) => { tx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (tx === null) return;
    const dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    tx = null;
  });

  // ---------- Planes → formulario ----------
  const selPlan = document.getElementById("selPlan");
  document.querySelectorAll("[data-plan]").forEach((b) => b.addEventListener("click", () => {
    selPlan.value = b.dataset.plan;
    if (window.JJMotion) window.JJMotion.scrollTo("#contacto");
    else document.getElementById("contacto").scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    setTimeout(() => document.querySelector('#form [name="nombre"]').focus({ preventScroll: true }), 1500);
  }));

  // ---------- Formulario → WhatsApp ----------
  const form = document.getElementById("form");
  const selPais = document.getElementById("selPais");
  const btnEnviar = document.getElementById("btnEnviar");
  // Chile por defecto; Perú usa el número peruano
  const waFor = (p) => (p === "pe" ? WHATSAPP.pe : WHATSAPP.cl);
  const updBtn = () => { btnEnviar.textContent = `Enviar por WhatsApp ${waFor(selPais.value).label}`; };
  selPais.addEventListener("change", updBtn);
  updBtn();
  const err = document.getElementById("formError");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    if (!f.nombre.trim()) { err.textContent = "Escribe tu nombre para continuar."; form.nombre.focus(); return; }
    err.textContent = "";
    const wa = waFor(f.pais);
    const lines = [
      `Hola Juanjo, soy ${f.nombre.trim()}${f.marca.trim() ? ` de ${f.marca.trim()}` : ""}.`,
      `Me interesa: ${f.plan} (proyecto en ${f.pais === "otro" ? "otro país" : wa.pais}).`,
      f.mensaje.trim() ? `Mi idea: ${f.mensaje.trim()}` : "",
      "Lo vi en tu web.",
    ].filter(Boolean);
    window.open(`https://wa.me/${wa.num}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
  });

  // ---------- Botón flotante ----------
  const fab = document.querySelector(".fab");
  const hero = document.querySelector(".hero");
  const contact = document.getElementById("contacto");
  const plans = document.querySelector(".plans");
  let heroVisible = true, contactVisible = false, plansVisible = false;
  const upd = () => fab.classList.toggle("show", !heroVisible && !contactVisible && !plansVisible);
  new IntersectionObserver(([e]) => { plansVisible = e.isIntersecting; upd(); }).observe(plans);
  new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; upd(); }).observe(hero);
  new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; upd(); }, { threshold: 0.15 }).observe(contact);

  // Pausar el video del hero si el usuario prefiere menos movimiento
  if (reduced) document.querySelector(".phone-video").pause();
})();
