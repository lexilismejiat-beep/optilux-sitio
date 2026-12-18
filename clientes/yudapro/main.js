/* YudaPro Cleaning · interacción, idioma y formulario */
(function () {
  "use strict";

  /* ---------- Configuración ----------
     Para que el formulario cree el prospecto en el CRM de Optilux, pon aquí la URL de
     /api/leads del CRM y su clave (Ajustes del CRM, "leads_clave").
     Ejemplo: endpoint: "https://crm.optilux.example/api/leads", clave: "xxxx".
     Mientras esté vacío, el formulario abre un mensaje de texto al número del negocio. */
  var CONFIG = {
    endpoint: "",
    clave: "",
    telefono: "+18134605402",
    negocio: "YudaPro Cleaning"
  };

  var doc = document.documentElement;
  doc.classList.add("js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Textos en inglés (el español está en el HTML) ---------- */
  var EN = {
    skip: "Skip to content",
    navLabel: "Main",
    navServicios: "Services",
    navComo: "How it works",
    navEspacios: "What we clean",
    navZona: "Service area",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    ctaCotizar: "Get a quote",
    ctaLlamar: "Call",
    ctaEmpezar: "Start my quote",
    heroStrip: "We clean your home and your spaces",
    heroH1a: "House cleaning",
    heroH1c: "in Tampa.",
    heroH1b: "You enjoy your family.",
    tag1: "Living room",
    tag2: "Kitchen",
    tag3: "Bathrooms",
    seeServices: "See services",
    heroLead: "Regular and deep cleaning, before and after gatherings, move-outs and offices. We serve Tampa and nearby areas, in English and Spanish.",
    chip1: "Homes",
    chip2: "Deep cleaning",
    chip3: "Parties and gatherings",
    chip4: "Move-outs",
    chip5: "Offices",
    altSala: "Clean living room with a white sofa, shiny tile floor and a glass table",
    altSalaGris: "Large living room with a light grey sofa and shiny floor",
    altDucha: "Bathroom with a glass shower and clean marble walls",
    altPatio: "Social area with an outdoor kitchen, dining table and clean stone floor",
    altCocina: "Kitchen with wood cabinets and a steel microwave",
    altLavabo: "Clean white sink with a black faucet, soap and a plant",
    srvH2: "Cleaning services for your home and your business",
    srvSub: "Tell us which spaces and when. We arrive with everything we need.",
    s1t: "House cleaning",
    s1d: "Living room, kitchen, bedrooms and bathrooms, whenever you need it.",
    s2t: "Deep cleaning",
    s2d: "For the corners that always get left for later.",
    s3t: "Before and after gatherings",
    s3d: "Welcome your people with everything ready, and forget the mess the next day.",
    s4t: "Move-outs",
    s4d: "Moving? Hand over the home you leave clean and stress-free.",
    s5t: "Offices and businesses",
    s5d: "Clean workspaces for your team and your clients. Ask about availability.",
    s5go: "Ask about availability",
    cardGo: "Get a quote for this",
    whyH2: "Why YudaPro",
    whyText: "We don't sell cleaning. We give you back time with your family: a slow dinner, a long chat after the meal and a free Sunday.",
    whySign: "You enjoy your family. We take care of the cleaning.",
    howH2: "Book your cleaning in three steps",
    p1t: "Call us or leave your details",
    p1d: "By phone or with the form on this page. We answer in English or Spanish.",
    p2t: "Get your quote",
    p2d: "Tell us which spaces you want cleaned and for what date, and we give you the price before we start.",
    p3t: "We arrive, clean, and you rest",
    p3d: "Spend that time on what matters. When you get back, your home is ready.",
    videoLabel: "Walkthrough of a clean home",
    videoPause: "Pause video",
    videoPlay: "Play video",
    roomsH2: "What we clean in each space",
    r1t: "Living and dining room",
    r1d: "Dust, surfaces, furniture and floors.",
    r2t: "Kitchen",
    r2d: "Countertops, cabinet fronts, appliance exteriors and sink.",
    r3t: "Bedrooms",
    r3d: "Dust, surfaces, mirrors and floors.",
    r4t: "Bathrooms",
    r4d: "Sink, toilet, shower or tub, mirrors and floors.",
    roomsNote: "Need something special? Tell us when you ask for your quote.",
    zoneH2: "Service area",
    zoneKicker: "Where we work",
    zoneText: "We clean homes, apartments and offices in Tampa and nearby areas. Not sure if we reach your area? Just ask.",
    zoneCta: "Ask about my area",
    quoteH2: "Get your cleaning quote",
    quoteLead: "Leave your details and we'll call you. If you'd rather talk now, give us a call.",
    quoteArea: "Tampa, FL and nearby areas",
    fNombre: "Name",
    fTel: "Phone",
    fServicio: "Service",
    fMsg: "Tell us a little (optional)",
    fSend: "Send my details",
    eNombre: "Please write your name.",
    eTel: "Please write a 10-digit phone number.",
    footLine: "House, office and move-out cleaning in Tampa, FL and nearby areas.",
    barLabel: "Quick contact",
    title: "YudaPro Cleaning · House and office cleaning in Tampa",
    okSent: "Thanks! We got your details and will call you soon.",
    okSms: "We opened a text message with your details. Just hit send.",
    errSend: "We couldn't send it. Please call us at (813) 460-5402.",
    smsHead: "Hi YudaPro, I'd like a cleaning quote."
  };
  var ES_EXTRA = {
    menuClose: "Cerrar menú",
    videoPlay: "Reproducir video",
    title: document.title,
    okSent: "¡Gracias! Recibimos tus datos y te llamamos pronto.",
    okSms: "Abrimos un mensaje de texto con tus datos. Solo dale enviar.",
    errSend: "No se pudo enviar. Llámanos al (813) 460-5402.",
    smsHead: "Hola YudaPro, quiero una cotización de limpieza."
  };

  // Guarda los textos originales en español
  var ES = Object.assign({}, ES_EXTRA);
  document.querySelectorAll("[data-i18n]").forEach(function (el) { ES[el.dataset.i18n] = el.textContent.trim(); });
  document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
    el.dataset.i18nAttr.split(";").forEach(function (pair) {
      var p = pair.split(":"); if (!(p[1] in ES)) ES[p[1]] = el.getAttribute(p[0]);
    });
  });

  var lang = "es";
  function t(k) { return (lang === "en" ? EN : ES)[k] || ES[k] || ""; }

  function setLang(l) {
    lang = l === "en" ? "en" : "es";
    doc.lang = lang;
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var v = t(el.dataset.i18n); if (v) el.textContent = v;
    });
    document.querySelectorAll("[data-i18n-attr]").forEach(function (el) {
      el.dataset.i18nAttr.split(";").forEach(function (pair) {
        var p = pair.split(":"); var v = t(p[1]); if (v) el.setAttribute(p[0], v);
      });
    });
    document.title = t("title");
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.lang === lang));
    });
    splitWords();
    syncMenuLabel();
    try { localStorage.setItem("yp-lang", lang); } catch (e) {}
  }

  document.querySelectorAll(".lang button").forEach(function (b) {
    b.addEventListener("click", function () {
      setLang(b.dataset.lang);
      var u = new URL(location.href); u.searchParams.set("lang", lang); history.replaceState(null, "", u);
    });
  });

  /* ---------- Frase que se ilumina con el scroll ---------- */
  var stmt = document.querySelector("[data-words]");
  var HI = /^(tiempo|familia|time|family)/i;
  var wordsP = reduce ? 1 : 0;
  function splitWords() {
    if (!stmt) return;
    var words = stmt.textContent.trim().split(/\s+/);
    stmt.innerHTML = words.map(function (w) {
      return '<span class="w' + (HI.test(w) ? " hi" : "") + '">' + w.replace(/</g, "&lt;") + "</span>";
    }).join(" ");
    paintWords(wordsP);
  }
  function paintWords(p) {
    if (!stmt) return;
    wordsP = p;
    var ws = stmt.querySelectorAll(".w");
    var n = Math.round(p * ws.length);
    ws.forEach(function (w, i) { w.classList.toggle("on", i < n); });
  }

  /* ---------- Nav ---------- */
  var nav = document.getElementById("nav");
  var lastY = 0;
  window.addEventListener("scroll", function () {
    var y = window.scrollY;
    nav.classList.toggle("is-scrolled", y > 8);
    nav.classList.toggle("is-hidden", y > 400 && y > lastY + 2 && menu.hidden);
    if (y < lastY - 2) nav.classList.remove("is-hidden");
    lastY = y;
  }, { passive: true });

  var menuBtn = document.querySelector(".nav__menu");
  var menu = document.getElementById("menu");
  function syncMenuLabel() {
    menuBtn.setAttribute("aria-label", t(menuBtn.getAttribute("aria-expanded") === "true" ? "menuClose" : "menuOpen"));
  }
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    syncMenuLabel();
  }
  menuBtn.addEventListener("click", function () { setMenu(menuBtn.getAttribute("aria-expanded") !== "true"); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { setMenu(false); menuBtn.focus(); } });

  /* ---------- Las tarjetas de servicio preseleccionan el formulario ---------- */
  var select = document.getElementById("f-servicio");
  document.querySelectorAll("[data-servicio]").forEach(function (a) {
    a.addEventListener("click", function () { select.value = a.dataset.servicio; });
  });

  /* ---------- Video del celular ---------- */
  var phone = document.getElementById("phone");
  var video = phone && phone.querySelector("video");
  var ctl = phone && phone.querySelector(".phone__ctl");
  var userPaused = false;
  function playState(paused) {
    phone.classList.toggle("is-paused", paused);
    ctl.setAttribute("aria-label", t(paused ? "videoPlay" : "videoPause"));
  }
  if (video) {
    ctl.addEventListener("click", function () {
      if (video.paused) { userPaused = false; video.play(); playState(false); }
      else { userPaused = true; video.pause(); playState(true); }
    });
    if (reduce) { video.removeAttribute("autoplay"); video.pause(); playState(true); }
    else if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) {
        en.forEach(function (x) {
          if (x.isIntersecting && !userPaused) { video.play().then(function () { playState(false); }).catch(function () { playState(true); }); }
          else if (!x.isIntersecting) { video.pause(); }
        });
      }, { threshold: 0.25 }).observe(video);
    }
  }

  /* ---------- Formulario ---------- */
  var form = document.getElementById("form");
  var status = form.querySelector(".form__status");
  function fieldErr(name, on) {
    var el = form.querySelector('[name="' + name + '"]').closest(".field");
    el.classList.toggle("has-err", on);
    form.querySelector('[name="' + name + '"]').setAttribute("aria-invalid", String(on));
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    status.className = "form__status"; status.textContent = "";
    var d = Object.fromEntries(new FormData(form).entries());
    var okName = (d.nombre || "").trim().length > 1;
    var digits = (d.telefono || "").replace(/\D/g, "");
    var okTel = digits.length === 10 || (digits.length === 11 && digits[0] === "1");
    fieldErr("nombre", !okName); fieldErr("telefono", !okTel);
    if (!okName) { form.nombre.focus(); return; }
    if (!okTel) { form.telefono.focus(); return; }
    if (d.web_url) return; // trampa para bots

    var servicio = select.options[select.selectedIndex].textContent.trim();
    if (CONFIG.endpoint && CONFIG.clave) {
      var btn = form.querySelector("button[type=submit]"); btn.disabled = true;
      fetch(CONFIG.endpoint + "?k=" + encodeURIComponent(CONFIG.clave), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: d.nombre, telefono: d.telefono, negocio: CONFIG.negocio, ciudad: "Tampa, FL",
          mensaje: "Servicio: " + servicio + (d.mensaje ? "\n" + d.mensaje : "") + "\nIdioma: " + lang,
          pagina: "Web YudaPro"
        })
      }).then(function (r) { return r.json(); }).then(function (r) {
        if (!r.ok) throw new Error(r.error);
        form.reset(); status.className = "form__status ok"; status.textContent = t("okSent");
      }).catch(function () {
        status.className = "form__status err"; status.textContent = t("errSend");
      }).finally(function () { btn.disabled = false; });
      return;
    }
    // Sin CRM conectado: abre un SMS con los datos al número del negocio
    var body = t("smsHead") + "\n" + d.nombre + " · " + d.telefono + "\n" + servicio + (d.mensaje ? "\n" + d.mensaje : "");
    location.href = "sms:" + CONFIG.telefono + "?&body=" + encodeURIComponent(body);
    status.className = "form__status ok"; status.textContent = t("okSms");
  });
  ["nombre", "telefono"].forEach(function (n) {
    form[n].addEventListener("input", function () { fieldErr(n, false); });
  });

  /* ---------- Arranque ---------- */
  var q = new URLSearchParams(location.search).get("lang");
  var saved = null; try { saved = localStorage.getItem("yp-lang"); } catch (e) {}
  setLang(q || saved || "es");

  var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Movimiento (GSAP + ScrollTrigger + Lenis) ---------- */
  var steps = document.querySelectorAll(".steps li");
  if (reduce || !window.gsap || !window.ScrollTrigger) {
    doc.classList.add("no-motion");
    paintWords(1);
    steps.forEach(function (s) { s.classList.add("is-on"); });
    var f = document.getElementById("stepsFill"); if (f) f.style.transform = "scaleY(1)";
    return;
  }
  var gsap = window.gsap, ST = window.ScrollTrigger;
  gsap.registerPlugin(ST);

  // Scroll suave
  var lenis = null;
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, smoothWheel: true });
    lenis.on("scroll", ST.update);
    gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        var el = id.length > 1 && document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: id === "#inicio" ? 0 : -8 });
        history.replaceState(null, "", id);
      });
    });
  }

  // Entrada del hero
  var intro = gsap.timeline({ defaults: { ease: "expo.out" } });
  intro.from(".hero__title .line > span", { yPercent: 115, duration: 1.2, stagger: 0.1 })
       .from(".hero [data-hero]", { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, 0.25)
       .from(".phone", { y: 80, scale: 0.92, duration: 1.4 }, 0.2)
       .from(".tag", { scale: 0, opacity: 0, duration: 0.8, stagger: 0.12, ease: "back.out(2)" }, 0.9)
       .from(".bubble", { scale: 0, opacity: 0, duration: 1.4, stagger: 0.07 }, 0.1);

  // Burbujas flotando
  gsap.utils.toArray(".bubble").forEach(function (b, i) {
    gsap.to(b, { y: gsap.utils.random(-40, 40), x: gsap.utils.random(-24, 24), duration: gsap.utils.random(4, 7), repeat: -1, yoyo: true, ease: "sine.inOut", delay: i * 0.2 });
  });

  // Parallax del hero al bajar
  var heroST = { trigger: ".hero", start: "top top", end: "bottom top", scrub: true };
  gsap.to(".hero__copy", { y: 120, opacity: 0.2, ease: "none", scrollTrigger: heroST });
  gsap.to(".phone", { y: -60, ease: "none", scrollTrigger: heroST });
  gsap.to(".tag--1", { y: -140, ease: "none", scrollTrigger: heroST });
  gsap.to(".tag--2", { y: -40, ease: "none", scrollTrigger: heroST });
  gsap.to(".tag--3", { y: -200, ease: "none", scrollTrigger: heroST });
  gsap.utils.toArray(".bubble").forEach(function (b, i) {
    gsap.to(b, { yPercent: -(60 + i * 40), ease: "none", scrollTrigger: heroST });
  });

  // Cinta infinita que acelera con el scroll
  var tape = gsap.to(".tape__track", { xPercent: -50, duration: 22, ease: "none", repeat: -1 });
  var boost = { v: 1 };
  ST.create({
    onUpdate: function (self) {
      var v = gsap.utils.clamp(-6, 6, self.getVelocity() / 300);
      gsap.to(boost, { v: v === 0 ? 1 : (self.direction < 0 ? -1 : 1) * (1 + Math.abs(v)), duration: 0.3, overwrite: true,
        onUpdate: function () { tape.timeScale(boost.v); },
        onComplete: function () { gsap.to(boost, { v: self.direction < 0 ? -1 : 1, duration: 1.2, onUpdate: function () { tape.timeScale(boost.v); } }); } });
    }
  });

  // Revelados
  gsap.utils.toArray(".reveal").forEach(function (el) {
    gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
  });

  var mm = gsap.matchMedia();

  // Servicios: carril horizontal fijo en escritorio
  mm.add("(min-width: 861px)", function () {
    var track = document.getElementById("track");
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth + parseFloat(getComputedStyle(track.parentElement).paddingLeft)); };
    var tl = gsap.to(track, { x: function () { return -dist(); }, ease: "none",
      scrollTrigger: { trigger: ".srv", start: "top top", end: function () { return "+=" + dist(); }, pin: ".srv__pin", scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1 } });
    gsap.to("#srvProg", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".srv", start: "top top", end: function () { return "+=" + dist(); }, scrub: true } });
    gsap.utils.toArray(".scard > img").forEach(function (img) {
      gsap.fromTo(img, { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { trigger: img.parentElement, containerAnimation: tl, start: "left right", end: "right left", scrub: true } });
    });
    gsap.from(".scard", { y: 80, opacity: 0, duration: 1, stagger: 0.08, ease: "expo.out", scrollTrigger: { trigger: ".srv", start: "top 70%", once: true } });
  });
  mm.add("(max-width: 860px)", function () {
    gsap.utils.toArray(".scard").forEach(function (c) {
      gsap.from(c, { y: 60, opacity: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: c, start: "top 90%", once: true } });
    });
  });

  // Frase: se fija y se ilumina palabra por palabra
  ST.create({ trigger: ".statement", start: "top top", end: "+=110%", pin: true, scrub: true,
    onUpdate: function (self) { paintWords(Math.min(1, self.progress * 1.15)); } });

  // Pasos: la línea se llena y cada paso se enciende
  var fill = document.getElementById("stepsFill");
  ST.create({ trigger: ".steps-wrap", start: "top 70%", end: "bottom 50%", scrub: true,
    onUpdate: function (self) {
      gsap.set(fill, { scaleY: self.progress });
      steps.forEach(function (s, i) { s.classList.toggle("is-on", self.progress >= i / steps.length + 0.02); });
    } });
  gsap.fromTo("#maskLavabo", { clipPath: "inset(18% 18% 18% 18% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", ease: "none",
    scrollTrigger: { trigger: "#maskLavabo", start: "top 90%", end: "top 35%", scrub: true } });
  gsap.fromTo("#maskLavabo img", { yPercent: -12 }, { yPercent: 0, ease: "none",
    scrollTrigger: { trigger: "#maskLavabo", start: "top bottom", end: "bottom top", scrub: true } });

  // Espacios
  gsap.from(".room", { y: 70, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: ".rooms", start: "top 85%", once: true } });

  // Tampa gigante que se desliza
  var big = document.getElementById("tampa");
  gsap.fromTo(big, { x: function () { return window.innerWidth * 0.1; } }, { x: function () { return -(big.scrollWidth - window.innerWidth * 0.9); }, ease: "none",
    scrollTrigger: { trigger: ".zona", start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true } });

  // Al cambiar de idioma cambian los anchos
  document.querySelectorAll(".lang button").forEach(function (b) { b.addEventListener("click", function () { ST.refresh(); }); });
  window.addEventListener("load", function () { ST.refresh(); });
})();
