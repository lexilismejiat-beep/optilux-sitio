(() => {
  const d = document, root = d.documentElement;
  root.classList.add('js');

  // Hero entrance
  d.querySelectorAll('.hero__title .ln > span').forEach((el, i) => el.style.setProperty('--i', i));
  const start = () => { void root.offsetWidth; setTimeout(() => root.classList.add('is-loaded'), 30); };
  if (d.readyState === 'complete') start(); else addEventListener('load', start, { once: true });
  setTimeout(start, 1200); // no esperar a imágenes lentas

  // Reveal on scroll, con escalonado entre hermanos
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const sibs = [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal'));
      const idx = Math.max(0, sibs.indexOf(el));
      el.style.setProperty('--d', `${Math.min(idx, 5) * 0.08}s`);
      el.classList.add('is-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
  d.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));

  // Línea de los pasos
  const steps = d.querySelector('[data-steps]');
  if (steps) {
    new IntersectionObserver(([e], o) => {
      if (e.isIntersecting) { steps.classList.add('is-in'); o.disconnect(); }
    }, { threshold: 0.35 }).observe(steps);
  }

  // Nav con fondo al hacer scroll + botón flotante de WhatsApp
  const nav = d.querySelector('[data-nav]');
  const fab = d.querySelector('[data-wa-float]');
  const hero = d.querySelector('.hero');
  const final = d.querySelector('.final');
  let heroOut = false, finalIn = false;
  const sync = () => fab && fab.classList.toggle('is-on', heroOut && !finalIn);
  const onScroll = () => nav.classList.toggle('is-scrolled', scrollY > 20);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();
  new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; sync(); }, { threshold: 0.15 }).observe(hero);
  new IntersectionObserver(([e]) => { finalIn = e.isIntersecting; sync(); }).observe(final);

  // Reels: uno a la vez, con sonido al tocar
  const reels = [...d.querySelectorAll('.reel')];
  reels.forEach((reel) => {
    const v = reel.querySelector('video');
    const b = reel.querySelector('.reel__play');
    b.addEventListener('click', () => {
      reels.forEach((r) => { if (r !== reel) r.querySelector('video').pause(); });
      v.controls = true;
      v.play();
    });
    v.addEventListener('play', () => reel.classList.add('is-playing'));
    v.addEventListener('pause', () => { if (!v.seeking) { reel.classList.remove('is-playing'); v.controls = false; } });
    v.addEventListener('ended', () => { reel.classList.remove('is-playing'); v.controls = false; v.currentTime = 0; });
  });

  // Solo un FAQ abierto
  const faqs = [...d.querySelectorAll('.faq details')];
  faqs.forEach((f) => f.addEventListener('toggle', () => {
    if (f.open) faqs.forEach((o) => { if (o !== f) o.open = false; });
  }));

  const y = d.querySelector('[data-year]'); if (y) y.textContent = new Date().getFullYear();
})();
