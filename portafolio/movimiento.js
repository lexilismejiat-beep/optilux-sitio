(() => {
  'use strict';

  const root = document.documentElement;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = window.matchMedia('(hover: hover) and (pointer: fine)');
  const top = document.querySelector('.top');
  const stage = document.querySelector('.stage');
  const scene = document.querySelector('.scene');
  const sections = document.querySelectorAll('[data-reveal]');
  let observer;
  let progressFrame = 0;
  let tiltFrame = 0;
  let x = 0;
  let y = 0;

  function updateProgress() {
    progressFrame = 0;
    const span = root.scrollHeight - root.clientHeight;
    const progress = span > 0 ? Math.max(0, Math.min(1, window.scrollY / span)) : 0;
    top.style.setProperty('--progress', progress.toFixed(4));
  }

  function requestProgress() {
    if (!progressFrame) progressFrame = requestAnimationFrame(updateProgress);
  }

  function setupReveal() {
    observer?.disconnect();
    root.classList.remove('animar');
    if (motion.matches || !('IntersectionObserver' in window)) return;

    observer = new IntersectionObserver((entries, watcher) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('visible');
        watcher.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -5% 0px' });

    for (const element of sections) {
      if (element.getBoundingClientRect().top <= window.innerHeight * .95) {
        element.classList.add('visible');
      } else if (!element.classList.contains('visible')) {
        observer.observe(element);
      }
    }
    root.classList.add('animar');
  }

  function resetTilt() {
    if (tiltFrame) cancelAnimationFrame(tiltFrame);
    tiltFrame = 0;
    scene.style.removeProperty('--rx');
    scene.style.removeProperty('--ry');
  }

  stage.addEventListener('pointermove', (event) => {
    if (motion.matches || !mouse.matches || event.pointerType !== 'mouse') return;
    const bounds = stage.getBoundingClientRect();
    x = (event.clientX - bounds.left) / bounds.width - .5;
    y = (event.clientY - bounds.top) / bounds.height - .5;
    if (tiltFrame) return;
    tiltFrame = requestAnimationFrame(() => {
      tiltFrame = 0;
      scene.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
      scene.style.setProperty('--ry', (x * 17).toFixed(2) + 'deg');
    });
  }, { passive: true });
  stage.addEventListener('pointerleave', resetTilt);
  mouse.addEventListener('change', resetTilt);
  motion.addEventListener('change', () => {
    resetTilt();
    setupReveal();
  });

  window.addEventListener('scroll', requestProgress, { passive: true });
  window.addEventListener('resize', requestProgress);
  window.addEventListener('load', requestProgress);
  setupReveal();
  requestProgress();
})();
