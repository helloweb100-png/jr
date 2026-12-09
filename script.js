/* =========================================================
   JR Servicios de Soldadura — «ARCO ENCENDIDO»
   Todo el JS es mejora progresiva: sin él la página se ve completa.
   ========================================================= */
"use strict";

/* Único lugar del número de WhatsApp (formato internacional sin +). Vacío = se ocultan botón, CTAs y envío */
const WHATSAPP = "525522189940";

(function () {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const root = document.documentElement;
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(pointer:fine)").matches;
  const isDesk = () => innerWidth >= 900;
  const isMobile = () => innerWidth < 900;

  /* ---------- WhatsApp: todos los .js-wa ---------- */
  const waURL = (msg) => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(msg);
  if (!WHATSAPP) {
    root.classList.add("no-wa");
  } else {
    $$(".js-wa").forEach((a) => {
      a.href = waURL(a.dataset.msg || "Hola, vi su página web y quiero cotizar un proyecto.");
      a.target = "_blank";
      a.rel = "noopener";
    });
  }

  /* ---------- Cargador «Arco encendido» ---------- */
  const loader = $("#loader");
  const pctEl = $("#loaderPct");
  const msgEl = $("#loaderMsg");
  let heroIn = false;
  function enterHero() {
    if (heroIn) return;
    heroIn = true;
    root.classList.add("hero-in");
  }
  function endLoader() {
    root.classList.remove("is-loading");
    if (loader) loader.classList.add("done");
    enterHero();
  }
  (function runLoader() {
    // numeración de palabras del H1 para el escalonado
    $$(".hero__h1 .w i").forEach((el, i) => el.style.setProperty("--k", i));
    if (!loader || RM) { endLoader(); return; }
    const t0 = performance.now();
    (function tick(now) {
      const p = clamp((now - t0) / 1800);
      if (pctEl) pctEl.textContent = Math.round(p * 100) + " %";
      if (p < 1) requestAnimationFrame(tick);
      else if (msgEl) msgEl.textContent = "LISTO";
    })(t0);
    setTimeout(enterHero, 1950);
    setTimeout(endLoader, 2400);
  })();

  /* ---------- Header, menú y enlace activo ---------- */
  const hdr = $("#hdr");
  const burger = $("#burger");
  const menu = $("#menu");
  function setMenu(open) {
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    menu.setAttribute("aria-hidden", String(!open));
    root.style.overflow = open ? "hidden" : "";
  }
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  addEventListener("keydown", (e) => { if (e.key === "Escape" && menu.classList.contains("open")) setMenu(false); });
  addEventListener("resize", () => { if (isDesk()) setMenu(false); });

  const navLinks = $$(".nav a");
  const navTargets = navLinks.map((a) => $(a.getAttribute("href")));

  /* ---------- Revelado a prueba de fallos ---------- */
  const rvEls = $$(".rv");
  function revealGeometry() {
    const vh = innerHeight;
    rvEls.forEach((el) => {
      if (el.classList.contains("in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) el.classList.add("in");
    });
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    rvEls.forEach((el) => io.observe(el));
  }
  setTimeout(revealGeometry, 2000);
  setTimeout(revealGeometry, 3200);
  addEventListener("load", () => setTimeout(revealGeometry, 300));

  /* ---------- Manifiesto: palabra por palabra ---------- */
  const mText = $("#manifestText");
  let mWords = [];
  if (mText && !RM) {
    const words = mText.textContent.trim().split(/\s+/);
    mText.setAttribute("aria-label", mText.textContent.trim());
    mText.textContent = "";
    words.forEach((w) => {
      const s = document.createElement("span");
      s.className = "sw";
      s.setAttribute("aria-hidden", "true");
      s.textContent = w;
      mText.appendChild(s);
      mWords.push(s);
    });
  }

  /* ---------- Motor de scroll único ---------- */
  const scrubs = $$("[data-scrub]");
  const weld = $(".weld");
  const weldPct = $("#weldPct");
  const hudScroll = $("#hudScroll");
  const hero = $("#inicio");
  const capGrid = $("#capGrid");
  const capCards = $$(".capc");
  const capImgs = $$(".cap__img");
  const capPhs = $$(".capc__ph");
  const trustFrame = $(".trust__frame");
  const expand = $("#obra");
  const expTags = $("#expTags");
  const gal = $("#trabajos");
  const galTrack = $("#galTrack");
  const gCards = $$(".gcard");
  const ribs = [$("#ribA"), $("#ribB")];
  let capIdx = -1;
  let lastY = scrollY, hideAcc = 0, skew = 0;
  let dirty = true;
  let procP = 0;

  function setCap(i) {
    if (i === capIdx) return;
    capIdx = i;
    capCards.forEach((c, k) => c.classList.toggle("is-active", k === i));
    capImgs.forEach((im, k) => im.classList.toggle("is-active", k === i));
    if (capGrid) capGrid.style.setProperty("--ci", i);
  }

  function scrollUpdate() {
    const y = scrollY, vh = innerHeight;
    const docH = Math.max(1, root.scrollHeight - vh);
    const wp = clamp(y / docH);

    // cordón de scroll global
    if (weld) weld.style.setProperty("--wp", wp.toFixed(4));
    const pct = String(Math.round(wp * 100)).padStart(2, "0");
    if (weldPct) weldPct.textContent = pct + "%";
    if (hudScroll) hudScroll.textContent = "SCROLL " + pct + "%";

    // header
    hdr.classList.toggle("scrolled", y > 40);
    const dy = y - lastY;
    if (!menu.classList.contains("open")) {
      if (dy > 4 && y > 240) hdr.classList.add("hide");
      else if (dy < -4 || y < 240) hdr.classList.remove("hide");
    }
    // velocidad para la cinta
    hideAcc = dy;
    lastY = y;

    // scrub (pass / sticky)
    scrubs.forEach((el) => {
      const r = el.getBoundingClientRect();
      let p;
      if (el.dataset.scrub === "sticky") {
        const d = r.height - vh;
        p = d > 0 ? clamp(-r.top / d) : 0;
      } else {
        p = clamp((vh - r.top) / (vh + r.height));
      }
      el.style.setProperty("--p", p.toFixed(4));
      el._p = p;
    });

    // hero: parallax del monograma y progreso 3D
    if (hero) {
      const hh = hero.offsetHeight || 1;
      hero.style.setProperty("--hp", clamp(y / hh).toFixed(3));
      heroProg = clamp(y / hh);
    }

    // manifiesto
    if (mWords.length) {
      const p = $("#nosotros")._p || 0;
      const n = mWords.length;
      mWords.forEach((w, i) => {
        const k = clamp((p - 0.18 - (i / n) * 0.36) / 0.06);
        w.style.setProperty("--o", (0.18 + 0.82 * k).toFixed(3));
        w.style.setProperty("--c", k > 0.5 ? "#15187F" : "#0A0C2E");
      });
    }

    // capacidades: tarjeta más cercana al centro
    if (capCards.length) {
      let best = 0, bd = 1e9;
      capCards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const d = Math.abs(r.top + r.height / 2 - vh / 2);
        if (d < bd) { bd = d; best = i; }
      });
      setCap(best);
      capPhs.forEach((el) => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--cp", clamp((vh - r.top) / (vh + r.height)).toFixed(3));
      });
    }

    // proceso
    updateProcess();

    // expansión de foto
    if (expand) {
      const p = expand._p || 0;
      const e = clamp(p / 0.65);
      if (!RM) expand.style.setProperty("--e", e.toFixed(4));
      if (expTags) expTags.classList.toggle("show", p > 0.65 || RM);
    }

    // galería horizontal anclada
    updateGallery();

    // parallax foto de seguridad
    if (trustFrame) {
      const r = trustFrame.getBoundingClientRect();
      trustFrame.style.setProperty("--tp", clamp((vh - r.top) / (vh + r.height)).toFixed(3));
    }

    // enlace activo
    let act = -1;
    navTargets.forEach((t, i) => {
      if (!t) return;
      const r = t.getBoundingClientRect();
      if (r.top < vh * 0.4 && r.bottom > vh * 0.4) act = i;
    });
    navLinks.forEach((a, i) => a.classList.toggle("act", i === act));

    revealGeometry();
    dirty = false;
  }
  let heroProg = 0;
  const requestScroll = () => { dirty = true; };
  addEventListener("scroll", requestScroll, { passive: true });
  addEventListener("resize", () => { setupGallery(); setupProcess(); heroResize(); dirty = true; });

  /* ---------- Chispas (pool reutilizable) ---------- */
  class Sparks {
    constructor(cv, o) {
      this.cv = cv; this.ctx = cv.getContext("2d");
      this.g = o.g || 900; this.floor = o.floor || null;
      this.p = Array.from({ length: o.max }, () => ({ l: 0 }));
      this.resize();
    }
    resize() {
      const d = Math.min(devicePixelRatio || 1, 2);
      this.w = this.cv.clientWidth; this.h = this.cv.clientHeight;
      this.cv.width = Math.max(1, this.w * d); this.cv.height = Math.max(1, this.h * d);
      this.ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    emit(x, y, n, sp = 1) {
      for (let k = 0; k < n; k++) {
        const q = this.p.find((s) => s.l <= 0);
        if (!q) return;
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
        const v = (120 + Math.random() * 420) * sp;
        q.x = x; q.y = y; q.vx = Math.cos(a) * v; q.vy = Math.sin(a) * v;
        q.l = q.m = 0.5 + Math.random() * 0.9; q.b = 0;
      }
    }
    step(dt) {
      const c = this.ctx;
      c.clearRect(0, 0, this.w, this.h);
      c.globalCompositeOperation = "lighter";
      c.lineCap = "round";
      const fl = this.floor ? this.floor() : null;
      for (const q of this.p) {
        if (q.l <= 0) continue;
        q.l -= dt;
        q.vy += this.g * dt;
        q.x += q.vx * dt; q.y += q.vy * dt;
        if (fl !== null && q.y > fl && q.vy > 0) {
          if (q.b >= 2) { q.l = 0; continue; }
          q.y = fl; q.vy = -q.vy * 0.35; q.vx *= 0.7; q.b++;
        }
        const t = clamp(q.l / q.m);
        c.strokeStyle = t > 0.66 ? "rgba(255,255,255," + t.toFixed(2) + ")" : t > 0.33 ? "rgba(255,176,0," + (t * 1.6).toFixed(2) + ")" : "rgba(255,106,26," + (t * 2).toFixed(2) + ")";
        c.lineWidth = 1 + t * 1.6;
        c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x - q.vx * 0.022, q.y - q.vy * 0.022); c.stroke();
      }
    }
  }

  /* ---------- Hero: antorcha + chispas ---------- */
  const sparksCv = $("#sparks");
  const torchLine = $("#torchLine");
  const torchDot = torchLine ? $("i", torchLine) : null;
  let heroSp = null, heroVis = true;
  const ptr = { x: -999, y: -999, tx: -999, ty: -999, on: false, last: 0 };
  if (sparksCv && !RM) {
    const mob = isMobile();
    heroSp = new Sparks(sparksCv, { max: mob ? 70 : 140, g: 900, floor: () => (hero.offsetHeight || 700) * 0.92 });
  }
  function heroResize() { if (heroSp) heroSp.resize(); if (three) three.resize(); if (procSp) procSp.resize(); }
  if (hero) {
    hero.addEventListener("pointermove", (e) => {
      if (!FINE) return;
      const r = hero.getBoundingClientRect();
      ptr.tx = e.clientX - r.left; ptr.ty = e.clientY - r.top; ptr.on = true; ptr.last = performance.now();
      if (ptr.x < -900) { ptr.x = ptr.tx; ptr.y = ptr.ty; }
      px = (e.clientX / innerWidth - 0.5) * 2; py = (e.clientY / innerHeight - 0.5) * 2;
    });
    hero.addEventListener("pointerleave", () => { ptr.on = false; });
    hero.addEventListener("pointerdown", (e) => {
      if (!heroSp) return;
      const r = hero.getBoundingClientRect();
      heroSp.emit(e.clientX - r.left, e.clientY - r.top, 36, 1.2);
    });
  }
  let px = 0, py = 0;
  if ("IntersectionObserver" in window && hero) {
    new IntersectionObserver((es) => { heroVis = es[0].isIntersecting; }, { threshold: 0 }).observe(hero);
  }

  /* ---------- Armadura 3D (Three.js r128) ---------- */
  let three = null;
  function initTruss() {
    const host = $("#truss3d");
    if (!host || !window.THREE || RM && false) return null;
    const T = window.THREE;
    let renderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch (err) { return null; }
    if (!renderer || !renderer.domElement) return null;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, isMobile() ? 1.25 : 1.75));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.insertBefore(renderer.domElement, host.firstChild);

    const scene = new T.Scene();
    const cam = new T.PerspectiveCamera(35, 1, 0.1, 100);
    const wrap = new T.Group(); scene.add(wrap);
    const group = new T.Group(); wrap.add(group);
    group.rotation.y = -0.6;

    const mat = new T.MeshStandardMaterial({ color: 0xEEF2FF, metalness: 0.45, roughness: 0.4 });
    const lineMat = new T.LineBasicMaterial({ color: 0x7C9CFF, transparent: true, opacity: 0.55 });
    const up = new T.Vector3(1, 0, 0);
    function bar(a, b) {
      const dir = new T.Vector3().subVectors(b, a);
      const len = dir.length();
      const geo = new T.BoxGeometry(len, 0.14, 0.14);
      const m = new T.Mesh(geo, mat);
      m.position.copy(a).addScaledVector(dir, 0.5);
      m.quaternion.setFromUnitVectors(up, dir.clone().normalize());
      m.add(new T.LineSegments(new T.EdgesGeometry(geo), lineMat));
      group.add(m);
    }
    const MOD = 8, L = 10, H = 1.6, step = L / MOD;
    for (const z of [-0.5, 0.5]) {
      for (let i = 0; i < MOD; i++) {
        const x0 = -L / 2 + i * step, x1 = x0 + step;
        bar(new T.Vector3(x0, H / 2, z), new T.Vector3(x1, H / 2, z));
        bar(new T.Vector3(x0, -H / 2, z), new T.Vector3(x1, -H / 2, z));
        if (i % 2 === 0) bar(new T.Vector3(x0, -H / 2, z), new T.Vector3(x1, H / 2, z));
        else bar(new T.Vector3(x0, H / 2, z), new T.Vector3(x1, -H / 2, z));
      }
      for (let i = 0; i <= MOD; i++) {
        const x = -L / 2 + i * step;
        bar(new T.Vector3(x, -H / 2, z), new T.Vector3(x, H / 2, z));
      }
    }
    for (let i = 0; i <= MOD; i++) {
      const x = -L / 2 + i * step;
      bar(new T.Vector3(x, H / 2, -0.5), new T.Vector3(x, H / 2, 0.5));
      bar(new T.Vector3(x, -H / 2, -0.5), new T.Vector3(x, -H / 2, 0.5));
    }

    scene.add(new T.AmbientLight(0x7080c0, 0.65));
    const dl = new T.DirectionalLight(0x3D6BFF, 1.2); dl.position.set(3, 5, 5); scene.add(dl);
    const dl2 = new T.DirectionalLight(0xffffff, 0.55); dl2.position.set(-4, 3, -3); scene.add(dl2);
    const pl = new T.PointLight(0xFFB000, 2.4, 9, 1.6); group.add(pl);

    // chispas alrededor de la luz ámbar
    const NS = 70;
    const pos = new Float32Array(NS * 3), vel = [];
    for (let i = 0; i < NS; i++) vel.push({ x: 0, y: 0, z: 0, l: Math.random() });
    const sg = new T.BufferGeometry();
    sg.setAttribute("position", new T.BufferAttribute(pos, 3));
    const sm = new T.PointsMaterial({ color: 0xFFB000, size: 0.09, transparent: true, opacity: 0.95, blending: T.AdditiveBlending, depthWrite: false });
    const pts = new T.Points(sg, sm); group.add(pts);

    const host_ = host;
    function resize() {
      const w = host_.clientWidth || 300, h = host_.clientHeight || 300;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
      cam.aspect = w / h;
      const tan = Math.tan((cam.fov * Math.PI) / 360);
      const d = Math.max(11, (L * 1.15) / (2 * tan * cam.aspect));
      cam.position.set(0, 0.8, d);
      cam.lookAt(0, 0, 0);
      cam.updateProjectionMatrix();
    }
    resize();

    let tx = 0, ty = 0;
    function render(t, dt) {
      const ph = (t % 6) / 6, u = ph < 0.5 ? ph * 2 : 2 - ph * 2;
      const lx = -L / 2 + L * u;
      pl.position.set(lx, H / 2 + 0.1, 0);
      for (let i = 0; i < NS; i++) {
        const v = vel[i];
        v.l -= dt;
        if (v.l <= 0) {
          v.l = 0.4 + Math.random() * 0.7;
          pos[i * 3] = lx; pos[i * 3 + 1] = H / 2 + 0.1; pos[i * 3 + 2] = (Math.random() - 0.5) * 0.4;
          v.x = (Math.random() - 0.5) * 1.6; v.y = 0.6 + Math.random() * 1.6; v.z = (Math.random() - 0.5) * 1.2;
        } else {
          v.y -= 3.2 * dt;
          pos[i * 3] += v.x * dt; pos[i * 3 + 1] += v.y * dt; pos[i * 3 + 2] += v.z * dt;
        }
      }
      sg.attributes.position.needsUpdate = true;
      group.rotation.y += 0.0025;
      group.position.y = Math.sin(t * 1.2) * 0.08;
      tx = lerp(tx, py * 0.12, 0.05); ty = lerp(ty, px * 0.25, 0.05);
      wrap.rotation.x = tx + heroProg * 0.6;
      wrap.rotation.y = ty;
      const sc = 1 - heroProg * 0.25; wrap.scale.set(sc, sc, sc);
      renderer.render(scene, cam);
    }
    return { render, resize, renderer };
  }
  try { three = initTruss(); } catch (err) { three = null; }
  if (hero && !three) hero.classList.add("no3d");
  // si WebGL se pierde, se muestra el sello
  if (three) three.renderer.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); three = null; hero.classList.add("no3d"); });

  /* ---------- Proceso: cordón de soldadura ---------- */
  const procSec = $("#proceso");
  const procPath = $("#procPath");
  const procSvg = procSec ? $(".proc__svg", procSec) : null;
  const procWire = $("#procWire");
  const procHead = $("#procHead");
  const procCv = $("#procSparks");
  const pcs = $$(".pc");
  let procLen = 0, procSp = null, procVis = false;
  function setupProcess() {
    if (!procPath) return;
    try { procLen = procPath.getTotalLength(); } catch (e) { procLen = 0; }
    if (!procLen) return;
    pcs.forEach((c) => {
      const f = parseFloat(c.dataset.f);
      const pt = procPath.getPointAtLength(procLen * f);
      c.style.setProperty("--x", clamp((pt.x / 1200) * 100, 11, 89).toFixed(1) + "%");
    });
    if (procCv && !RM && isDesk()) {
      if (!procSp) procSp = new Sparks(procCv, { max: 90, g: 500 });
      else procSp.resize();
    }
    if (isDesk() && procLen) procPath.style.strokeDasharray = procLen;
    else procPath.style.strokeDasharray = "";
  }
  let procPrev = 0;
  function updateProcess() {
    if (!procSec || !procLen || !isDesk()) { pcs.forEach((c) => c.classList.remove("on")); return; }
    const p = procSec._p || 0;
    const pp = clamp((p - 0.04) / 0.88);
    procP = pp;
    procPath.style.strokeDashoffset = (procLen * (1 - pp)).toFixed(1);
    const pt = procPath.getPointAtLength(procLen * pp);
    const sr = procSvg.getBoundingClientRect(), wr = procWire.getBoundingClientRect();
    const hx = sr.left - wr.left + (pt.x / 1200) * sr.width;
    const hy = sr.top - wr.top + (pt.y / 300) * sr.height;
    procHead.style.transform = "translate(" + hx.toFixed(1) + "px," + hy.toFixed(1) + "px)";
    procHead.style.opacity = pp > 0.005 && pp < 0.995 ? 1 : 0.0;
    procHead._pos = { x: hx, y: hy + 60 };
    pcs.forEach((c) => c.classList.toggle("on", pp >= parseFloat(c.dataset.f) - 0.02));
    procPrev = pp;
  }
  if ("IntersectionObserver" in window && procSec) {
    new IntersectionObserver((es) => { procVis = es[0].isIntersecting; }, { threshold: 0 }).observe(procSec);
  }

  /* ---------- Galería horizontal anclada ---------- */
  let galDist = 0;
  function setupGallery() {
    if (!gal || !galTrack) return;
    if (isDesk() && root.classList.contains("js")) {
      gal.classList.add("gal--pin");
      galDist = Math.max(0, galTrack.offsetWidth - innerWidth);
      gal.style.setProperty("--gh", (galDist + innerHeight) + "px");
    } else {
      gal.classList.remove("gal--pin");
      gal.style.removeProperty("--gh");
      galTrack.style.removeProperty("--tx");
      galDist = 0;
    }
  }
  function updateGallery() {
    if (!gal) return;
    const vh = innerHeight, vw = innerWidth;
    const r = gal.getBoundingClientRect();
    if (gal.classList.contains("gal--pin")) {
      const d = r.height - vh;
      const p = d > 0 ? clamp(-r.top / d) : 0;
      galTrack.style.setProperty("--tx", (-p * galDist).toFixed(1) + "px");
    }
    if (r.bottom > -200 && r.top < vh + 200) {
      gCards.forEach((c) => {
        const cr = c.getBoundingClientRect();
        const gx = clamp(((cr.left + cr.width / 2) - vw / 2) / (vw / 2 + cr.width / 2), -1, 1);
        c.style.setProperty("--gx", (-gx).toFixed(3));
      });
    }
  }
  addEventListener("load", () => { setupGallery(); setupProcess(); dirty = true; });
  const galView = $("#galView");
  if (galView) galView.addEventListener("scroll", requestScroll, { passive: true });

  /* ---------- Lightbox con FLIP ---------- */
  const lb = $("#lb"), lbImg = $("#lbImg"), lbC = $("#lbC"), lbT = $("#lbT");
  const photoCards = gCards.filter((c) => $(".gcard__btn", c));
  let lbI = 0, lastBtn = null;
  function lbFill(i) {
    lbI = (i + photoCards.length) % photoCards.length;
    const c = photoCards[lbI], im = $("img", c);
    lbImg.src = im.currentSrc || im.src;
    lbImg.alt = im.alt;
    lbC.textContent = String(lbI + 1).padStart(2, "0") + "/" + String(photoCards.length).padStart(2, "0");
    lbT.textContent = $(".gcard__cap", c).textContent.replace(c.dataset.lbl || "", "").trim() || im.alt;
    const nx = photoCards[(lbI + 1) % photoCards.length];
    const pre = new Image(); pre.src = $("img", nx).currentSrc || $("img", nx).src;
  }
  function lbOpen(i, btn) {
    lastBtn = btn;
    lbFill(i);
    if (lb.showModal) { if (!lb.open) lb.showModal(); } else lb.setAttribute("open", "");
    root.style.overflow = "hidden";
    if (!RM && btn && lbImg.animate) {
      const from = btn.getBoundingClientRect();
      const go = () => {
        const to = lbImg.getBoundingClientRect();
        if (!to.width) return;
        const dx = from.left + from.width / 2 - (to.left + to.width / 2);
        const dy = from.top + from.height / 2 - (to.top + to.height / 2);
        const s = Math.max(from.width / to.width, from.height / to.height);
        lbImg.animate([{ transform: "translate(" + dx + "px," + dy + "px) scale(" + s + ")", opacity: 0.4 }, { transform: "none", opacity: 1 }], { duration: 650, easing: "cubic-bezier(.2,.8,.2,1)" });
      };
      if (lbImg.complete) go(); else lbImg.addEventListener("load", go, { once: true });
    }
  }
  function lbClose() {
    if (lb.close) lb.close(); else lb.removeAttribute("open");
    root.style.overflow = "";
    if (lastBtn) lastBtn.focus({ preventScroll: true });
  }
  photoCards.forEach((c, i) => {
    const b = $(".gcard__btn", c);
    b.addEventListener("click", () => lbOpen(i, b));
  });
  $("#lbX").addEventListener("click", lbClose);
  $("#lbP").addEventListener("click", () => lbFill(lbI - 1));
  $("#lbN").addEventListener("click", () => lbFill(lbI + 1));
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb__fig")) lbClose(); });
  lb.addEventListener("close", () => { root.style.overflow = ""; });
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") lbFill(lbI - 1);
    if (e.key === "ArrowRight") lbFill(lbI + 1);
  });
  let tsx = 0;
  lb.addEventListener("touchstart", (e) => { tsx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tsx;
    if (Math.abs(dx) > 50) lbFill(lbI + (dx < 0 ? 1 : -1));
  }, { passive: true });

  /* ---------- Sectores: acordeón con auto-rotación ---------- */
  const acc = $("#acc");
  const sps = acc ? $$(".sp", acc) : [];
  let spI = 0, spPause = false, spVis = false, altFlip = false;
  function setSp(i) {
    spI = i;
    sps.forEach((s, k) => s.classList.toggle("is-active", k === i));
  }
  sps.forEach((s, i) => {
    s.addEventListener("click", () => setSp(i));
    s.addEventListener("focus", () => { spPause = true; setSp(i); });
    s.addEventListener("blur", () => { spPause = false; });
    s.addEventListener("mouseenter", () => { if (isDesk() && FINE) { spPause = true; setSp(i); } });
    s.addEventListener("mouseleave", () => { spPause = false; });
    s.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSp(i); } });
  });
  if (acc && "IntersectionObserver" in window) {
    new IntersectionObserver((es) => { spVis = es[0].isIntersecting; }, { threshold: 0.3 }).observe(acc);
  }
  if (sps.length && !RM) {
    setInterval(() => {
      if (spPause || !spVis || document.hidden) return;
      setSp((spI + 1) % sps.length);
    }, 5000);
    setInterval(() => {
      if (!spVis || document.hidden) return;
      altFlip = !altFlip;
      sps[0].classList.toggle("alt", altFlip);
    }, 3500);
  }

  /* ---------- Contadores ---------- */
  const counters = $$("[data-count]");
  function runCount(el) {
    if (el._done) return; el._done = true;
    const to = parseFloat(el.dataset.count), suf = el.dataset.suf || "", sep = el.dataset.sep;
    const fmt = (v) => (sep ? Math.round(v).toLocaleString("en-US") : String(Math.round(v))) + suf;
    if (RM) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 1600;
    (function f(now) {
      const p = clamp((now - t0) / dur);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }
  if ("IntersectionObserver" in window) {
    const cio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { runCount(e.target); cio.unobserve(e.target); } }), { threshold: 0.4 });
    counters.forEach((c) => cio.observe(c));
  }
  function countGeometry() {
    counters.forEach((c) => {
      if (c._done) return;
      const r = c.getBoundingClientRect();
      if (r.top < innerHeight * 0.9 && r.bottom > 0) runCount(c);
    });
  }
  addEventListener("scroll", countGeometry, { passive: true });
  setTimeout(countGeometry, 2000);

  /* ---------- Tilt 3D de tarjetas sociales ---------- */
  if (FINE) {
    $$("[data-tilt]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty("--ry", ((x - 0.5) * 12).toFixed(2) + "deg");
        el.style.setProperty("--rx", ((0.5 - y) * 12).toFixed(2) + "deg");
        el.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
    });
  }

  /* ---------- Botones magnéticos ---------- */
  if (FINE) {
    $$(".mag").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        if (!isDesk()) return;
        const r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
  }

  /* ---------- Cursor antorcha ---------- */
  const cursor = $("#cursor");
  const cur = { x: 0, y: 0, tx: 0, ty: 0 };
  if (cursor && FINE) {
    addEventListener("pointermove", (e) => {
      cur.tx = e.clientX; cur.ty = e.clientY; cursor.classList.add("on");
      cursor.classList.toggle("grow", !!e.target.closest("a,button,summary,.sp,.gcard__btn,input,select,textarea"));
    }, { passive: true });
    document.addEventListener("mouseleave", () => cursor.classList.remove("on"));
  }

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $("#form");
  const note = $("#formNote");
  if (form) {
    if (!WHATSAPP) {
      $("#formBtn").style.display = "none";
      note.textContent = "El envío por WhatsApp estará disponible muy pronto.";
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!WHATSAPP) return;
      const nombre = form.nombre.value.trim(), tipo = form.tipo.value, zona = form.zona.value.trim(), det = form.detalles.value.trim();
      let ok = true;
      [["nombre", !nombre], ["tipo", !tipo]].forEach(([n, bad]) => {
        form[n].closest(".fld").classList.toggle("bad", bad);
        if (bad) ok = false;
      });
      if (!ok) { note.textContent = "Completa los campos marcados para continuar."; (nombre ? form.tipo : form.nombre).focus(); return; }
      const msg = "Hola, soy " + nombre + ". Quiero cotizar: " + tipo + ". Zona: " + (zona || "por definir") + ". Detalles: " + (det || "por comentar") + ". Los contacté desde su página web.";
      note.textContent = "Abriendo WhatsApp con tu mensaje…";
      window.open(waURL(msg), "_blank", "noopener");
    });
    form.addEventListener("input", (e) => { const f = e.target.closest(".fld"); if (f && e.target.value) f.classList.remove("bad"); });
  }

  /* ---------- Pie: JR con degradado que sigue al puntero + volver arriba ---------- */
  const foot = $("#foot"), footJr = $(".foot__jr");
  if (foot && footJr && FINE) {
    foot.addEventListener("pointermove", (e) => {
      const r = footJr.getBoundingClientRect();
      footJr.style.setProperty("--fx", (e.clientX - r.left) + "px");
      footJr.style.setProperty("--fy", (e.clientY - r.top) + "px");
    });
  }
  const toTop = $("#toTop");
  if (toTop) toTop.addEventListener("click", () => {
    if (!RM && toTop.animate) {
      const r = toTop.getBoundingClientRect();
      for (let i = 0; i < 8; i++) {
        const s = document.createElement("i");
        s.style.cssText = "position:fixed;z-index:999;width:4px;height:4px;border-radius:50%;pointer-events:none;background:" + (i % 2 ? "#FFB000" : "#fff") + ";left:" + (r.left + r.width / 2) + "px;top:" + r.top + "px;box-shadow:0 0 8px #FFB000";
        document.body.appendChild(s);
        const a = s.animate([{ transform: "translate(0,0)", opacity: 1 }, { transform: "translate(" + ((Math.random() - 0.5) * 120) + "px," + (-30 - Math.random() * 80) + "px)", opacity: 0 }], { duration: 700 + Math.random() * 300, easing: "ease-out" });
        a.onfinish = () => s.remove();
      }
    }
    scrollTo({ top: 0, behavior: RM ? "auto" : "smooth" });
  });

  /* ---------- Etiqueta del botón flotante (una sola vez) ---------- */
  const waTip = $("#waTip");
  if (waTip && WHATSAPP) {
    setTimeout(() => { waTip.classList.add("show"); setTimeout(() => waTip.classList.remove("show"), 5000); }, 5000);
  }

  /* ---------- Bucle principal (rAF) ---------- */
  let tPrev = performance.now(), tAcc = 0, torchAcc = 0, ptrAcc = 0, procAcc = 0;
  function loop(now) {
    const dt = Math.min(0.05, (now - tPrev) / 1000);
    tPrev = now; tAcc += dt;

    if (dirty) scrollUpdate();

    // cinta: sesgo y aceleración por velocidad de scroll
    const target = clamp(hideAcc * 0.35, -8, 8);
    skew = lerp(skew, target, 0.1);
    hideAcc *= 0.9;
    if (!RM) {
      ribs.forEach((r, i) => { if (r) r.style.setProperty("--sk", (i ? -skew : skew).toFixed(2) + "deg"); });
    }

    // cursor
    if (cursor && FINE) {
      cur.x = lerp(cur.x, cur.tx, 0.2); cur.y = lerp(cur.y, cur.ty, 0.2);
      cursor.style.transform = "translate(" + cur.x.toFixed(1) + "px," + cur.y.toFixed(1) + "px)";
    }

    // hero
    if (heroVis && !document.hidden) {
      const u = ((tAcc % 6) / 6); const uu = u < 0.5 ? u * 2 : 2 - u * 2;
      if (torchLine && torchDot) {
        const lr = torchLine.getBoundingClientRect(), hr = hero.getBoundingClientRect();
        const x = lr.width * uu;
        torchDot.style.transform = "translateX(" + x.toFixed(1) + "px)";
        if (heroSp) {
          torchAcc += dt;
          while (torchAcc > 0.014) { torchAcc -= 0.014; heroSp.emit(lr.left - hr.left + x, lr.top - hr.top + 1, 1, 0.55); }
          // antorcha que sigue al puntero (escritorio)
          if (ptr.on && FINE && isDesk()) {
            ptr.x = lerp(ptr.x, ptr.tx, 0.18); ptr.y = lerp(ptr.y, ptr.ty, 0.18);
            ptrAcc += dt;
            while (ptrAcc > 0.02) { ptrAcc -= 0.02; heroSp.emit(ptr.x, ptr.y, 1, 0.8); }
          }
        }
      }
      if (heroSp) heroSp.step(dt);
      if (three && !RM) three.render(tAcc, dt);
    }

    // chispas del proceso
    if (procSp && procVis && isDesk()) {
      if (procHead._pos && procP > 0.01 && procP < 0.99) {
        procAcc += dt;
        while (procAcc > 0.03) { procAcc -= 0.03; procSp.emit(procHead._pos.x, procHead._pos.y, 1, 0.6); }
      }
      procSp.step(dt);
    }
    requestAnimationFrame(loop);
  }

  // arranque
  setupGallery();
  setupProcess();
  if (RM && three) { three.render(1.5, 0.016); }
  scrollUpdate();
  if (RM) { revealGeometry(); rvEls.forEach((el) => el.classList.add("in")); counters.forEach(runCount); }
  requestAnimationFrame(loop);
  // respaldo final: nada se queda oculto
  setTimeout(() => { rvEls.forEach((el) => { if (!el.classList.contains("in")) { const r = el.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) el.classList.add("in"); } }); }, 2200);
})();
