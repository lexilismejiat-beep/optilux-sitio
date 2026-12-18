(() => {
  const d = document, root = d.documentElement;
  const $ = (s, c = d) => c.querySelector(s);
  const $$ = (s, c = d) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);

  /* ---------- Fondo líquido del hero (WebGL) ---------- */
  const fluid = (canvas) => {
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs = `precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
      void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.6;float T=t*.05;
        vec2 q=vec2(fbm(p+T),fbm(p+vec2(5.2,1.3)-T));
        vec2 w=vec2(fbm(p+3.*q+vec2(1.7,9.2)+T*1.6+m*.35),fbm(p+3.*q+vec2(8.3,2.8)-T*1.2));
        float f=fbm(p+3.5*w);
        vec3 night=vec3(.027,.047,.13), navy=vec3(.06,.12,.32), blue=vec3(.14,.27,.78), violet=vec3(.24,.2,.6), gold=vec3(.79,.64,.29);
        vec3 c=mix(night,navy,smoothstep(.15,.6,f));
        c=mix(c,blue,smoothstep(.45,.85,length(q))*.85);
        c=mix(c,violet,smoothstep(.55,.9,w.y)*.55);
        c+=gold*pow(smoothstep(.62,.95,f*w.x*1.6),3.)*.55;
        c*=1.-.35*uv.x*uv.x*0.;
        gl_FragColor=vec4(c,1.);}`;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uM = gl.getUniformLocation(pr, 'm');
    const mouse = [0, 0], target = [0, 0];
    canvas.parentElement.addEventListener('pointermove', (e) => {
      const b = canvas.getBoundingClientRect();
      target[0] = (e.clientX - b.left) / b.width - 0.5; target[1] = (e.clientY - b.top) / b.height - 0.5;
    });
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5) * 0.6; // media resolución: más fluido
      canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    size(); addEventListener('resize', size);
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
    const t0 = performance.now();
    const frame = (now) => {
      if (visible) {
        mouse[0] += (target[0] - mouse[0]) * 0.04; mouse[1] += (target[1] - mouse[1]) * 0.04;
        gl.uniform2f(uR, canvas.width, canvas.height);
        gl.uniform1f(uT, reduce ? 20 : (now - t0) / 1000 + 20);
        gl.uniform2f(uM, mouse[0], -mouse[1]);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (!reduce) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };
  fluid($('[data-fluid]'));

  /* ---------- Siempre ---------- */
  const reels = $$('.reel');
  reels.forEach((reel) => {
    const v = $('video', reel);
    $('.reel__play', reel).addEventListener('click', () => {
      reels.forEach((r) => { if (r !== reel) $('video', r).pause(); });
      v.controls = true; v.play();
    });
    v.addEventListener('play', () => reel.classList.add('is-playing'));
    v.addEventListener('pause', () => { if (!v.seeking) { reel.classList.remove('is-playing'); v.controls = false; } });
    v.addEventListener('ended', () => { reel.classList.remove('is-playing'); v.controls = false; v.currentTime = 0; });
  });
  const faqs = $$('.faq details');
  faqs.forEach((f) => f.addEventListener('toggle', () => { if (f.open) faqs.forEach((o) => { if (o !== f) o.open = false; }); }));
  const y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();

  const nav = $('[data-nav]'); let lastY = 0;
  addEventListener('scroll', () => {
    const sy = scrollY;
    if (sy > 400 && sy > lastY + 6) nav.classList.add('is-hidden');
    else if (sy < lastY - 6 || sy < 400) nav.classList.remove('is-hidden');
    lastY = sy;
  }, { passive: true });

  const fab = $('[data-wa-float]'); let heroOut = false, finalIn = false;
  const syncFab = () => fab.classList.toggle('is-on', heroOut && !finalIn);
  new IntersectionObserver(([e]) => { heroOut = !e.isIntersecting; syncFab(); }, { threshold: 0.05 }).observe($('.hero'));
  new IntersectionObserver(([e]) => { finalIn = e.isIntersecting; syncFab(); }).observe($('#contacto'));

  // Partir la frase en palabras (respeta la cursiva)
  const splitWords = (el) => {
    const walk = (node) => {
      [...node.childNodes].forEach((c) => {
        if (c.nodeType === 3) {
          const frag = d.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) frag.append(w);
            else { const s = d.createElement('span'); s.className = 'w'; s.textContent = w; frag.append(s); }
          });
          c.replaceWith(frag);
        } else walk(c);
      });
    };
    walk(el); return $$('.w', el);
  };

  if (!hasGsap || reduce) { root.classList.add('no-anim'); return; }

  /* ---------- Animación ---------- */
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  if (window.Lenis) {
    const lenis = new window.Lenis({ duration: 1.1, anchors: { offset: -90 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Entrada
  const intro = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 });
  intro
    .from('[data-hero-card]', { scale: 0.94, opacity: 0, borderRadius: 60, duration: 1.4 }, 0)
    .to('.hero__title .ln > span', { y: 0, duration: 1.3, stagger: 0.09 }, 0.3)
    .fromTo('.hero [data-in]', { opacity: 0, y: 30, filter: 'blur(10px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, stagger: 0.1 }, 0.55)
    .from('.nav', { y: -80, opacity: 0, duration: 1, clearProps: 'transform,opacity' }, 0.4);

  // Hero: la tarjeta se encoge y se aleja al bajar
  gsap.to('[data-hero-card]', { scale: 0.92, y: 60, opacity: 0.4, borderRadius: 48, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero__panel', { y: -80, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

  // Franja: sola + reacciona al scroll
  const mq = gsap.to('[data-marquee]', { xPercent: -50, ease: 'none', duration: 40, repeat: -1 });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: (st) => {
      const v = st.getVelocity(); const dir = v < -20 ? -1 : 1;
      gsap.to(mq, { timeScale: dir * (1 + Math.min(Math.abs(v) / 300, 6)), duration: 0.25, overwrite: true });
      gsap.to(mq, { timeScale: dir, duration: 1.4, delay: 0.25 });
    },
  });

  // Aparición con desenfoque
  ScrollTrigger.batch($$('main [data-in]').filter((el) => !el.closest('.hero')), {
    start: 'top 88%',
    onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 40, filter: 'blur(12px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger: 0.08, overwrite: true }),
  });

  // Bento: las tarjetas entran por turnos con leve giro
  gsap.from('[data-bento] .tile', {
    opacity: 0, y: 70, rotateX: -12, scale: 0.96, transformOrigin: '50% 100%', duration: 1.1, ease: 'expo.out', stagger: { each: 0.08, from: 'start' },
    scrollTrigger: { trigger: '[data-bento]', start: 'top 82%' },
  });
  $$('[data-bento] .tile--photo img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: img.closest('.tile'), start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // Fotos en abanico: se abren con el scroll
  const mm = gsap.matchMedia();
  mm.add('(min-width: 621px)', () => {
    const tl = gsap.timeline({ scrollTrigger: { trigger: '[data-stack]', start: 'top 85%', end: 'center 40%', scrub: 0.8 } });
    tl.from('.s1', { rotate: 0, x: 120, y: 40, rotateY: -25 }, 0)
      .from('.s2', { rotate: 0, y: 60, rotateY: -10 }, 0)
      .from('.s3', { rotate: 0, x: -120, y: 40, rotateY: 25 }, 0);
  });
  mm.add('(max-width: 620px)', () => {
    gsap.from('.stack__card', { y: 80, opacity: 0, rotate: 0, stagger: 0.12, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '[data-stack]', start: 'top 85%' } });
  });
  // Inclinación 3D con el mouse
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const stack = $('[data-stack]');
    stack.addEventListener('pointermove', (e) => {
      const b = stack.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width - 0.5, yy = (e.clientY - b.top) / b.height - 0.5;
      gsap.to('.stack__card', { rotateY: x * 14, rotateX: -yy * 10, duration: 0.8, ease: 'power3.out', stagger: 0.03 });
    });
    stack.addEventListener('pointerleave', () => gsap.to('.stack__card', { rotateY: 0, rotateX: 0, duration: 1, ease: 'elastic.out(1,.5)' }));
  }

  // Frase: se ilumina palabra por palabra
  const words = splitWords($('[data-words]'));
  gsap.to(words, { opacity: 1, stagger: 0.08, ease: 'none', scrollTrigger: { trigger: '[data-words]', start: 'top 78%', end: 'bottom 45%', scrub: 0.5 } });

  // Reels en abanico
  gsap.from('[data-reels] .reel', {
    y: 120, rotate: (i) => (i - 1) * 6, rotateX: 20, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: 0.1,
    scrollTrigger: { trigger: '[data-reels]', start: 'top 85%' },
  });

  // Palabra gigante del pie
  gsap.from('[data-word]', { yPercent: 40, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top bottom', end: 'top 50%', scrub: true } });
  gsap.fromTo('[data-word] span', { scaleX: 1 }, { scaleX: 1.6, ease: 'none', scrollTrigger: { trigger: '.foot', start: 'top 80%', end: 'bottom bottom', scrub: true } });

  // Botones magnéticos
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('.pill').forEach((b) => {
      const xTo = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'elastic.out(1,.4)' });
      const yTo = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'elastic.out(1,.4)' });
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); xTo((e.clientX - r.left - r.width / 2) * 0.18); yTo((e.clientY - r.top - r.height / 2) * 0.3); });
      b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
  }

  addEventListener('load', () => ScrollTrigger.refresh());
})();
