(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var bar = document.querySelector('.topbar');
  function onScroll() { bar.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // aparición al hacer scroll
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else { rv.forEach(function (el) { el.classList.add('in'); }); }

  if (reduce || !window.matchMedia('(hover:hover)').matches) return;

  // inclinación 3D del hero
  var hv = document.getElementById('hv'), hvin = document.getElementById('hvin');
  if (hv && hvin) {
    hv.addEventListener('mousemove', function (e) {
      var r = hv.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      hvin.style.transform = 'rotateY(' + (x * 14).toFixed(2) + 'deg) rotateX(' + (-y * 12).toFixed(2) + 'deg)';
    });
    hv.addEventListener('mouseleave', function () { hvin.style.transform = ''; });
  }

  // inclinación + luz en los pilares
  [].forEach.call(document.querySelectorAll('[data-tilt]'), function (el) {
    el.addEventListener('mousemove', function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
      el.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      el.style.transform = 'rotateY(' + ((x - 0.5) * 7).toFixed(2) + 'deg) rotateX(' + (-(y - 0.5) * 7).toFixed(2) + 'deg) translateZ(0)';
    });
    el.addEventListener('mouseleave', function () { el.style.transform = ''; });
  });
})();

;(function(){var st=document.querySelector('.sticky'),ag=document.getElementById('agenda');if(!st||!ag||!('IntersectionObserver' in window))return;new IntersectionObserver(function(e){st.classList.toggle('hide',e[0].isIntersecting)},{threshold:.05}).observe(ag)})();
