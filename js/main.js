/* ============================================================
   BASIL STUDIO — main.js
   Mobile nav, scroll reveal, scroll progress, gentle parallax
   and button micro interactions. No frameworks.
   ============================================================ */

(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ----- Mobile nav ----- */
  var toggle = document.getElementById('navToggle');
  var menu = document.getElementById('mobileMenu');

  function closeMenu() {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open navigation menu');
    menu.hidden = true;
    document.body.style.overflow = '';
  }

  function openMenu() {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close navigation menu');
    menu.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      if (open) closeMenu();
      else openMenu();
    });

    menu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960) closeMenu();
    });
  }

  /* ----- Reveal on scroll ----- */
  var reveals = document.querySelectorAll('.reveal');

  if (reducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
    );

    reveals.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ----- Scroll progress and parallax, one rAF loop ----- */
  var progress = document.getElementById('scrollProgress');
  var parallaxLayers = Array.prototype.slice.call(
    document.querySelectorAll('[data-parallax]')
  );
  var ticking = false;

  function updateScrollEffects() {
    ticking = false;

    if (progress) {
      var scrollable = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = scrollable > 0 ? window.scrollY / scrollable : 0;
      progress.style.width = Math.min(100, Math.max(0, ratio * 100)) + '%';
    }

    if (reducedMotion || window.innerWidth < 720) {
      parallaxLayers.forEach(function (layer) {
        layer.style.setProperty('--parallax-y', '0px');
      });
      return;
    }

    var viewportCentre = window.innerHeight / 2;

    parallaxLayers.forEach(function (layer) {
      var wrap = layer.closest('[data-parallax-wrap]') || layer.parentElement;
      var rect = wrap.getBoundingClientRect();

      if (rect.bottom < 0 || rect.top > window.innerHeight) return;

      var speed = parseFloat(layer.getAttribute('data-parallax')) || 0;
      var offset = (viewportCentre - (rect.top + rect.height / 2)) * speed;
      var clamped = Math.max(-26, Math.min(26, offset));

      layer.style.setProperty('--parallax-y', clamped.toFixed(1) + 'px');
    });
  }

  function requestScrollEffects() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener('scroll', requestScrollEffects, { passive: true });
  window.addEventListener('resize', requestScrollEffects);
  updateScrollEffects();

  /* ----- Magnetic buttons, desktop cursor only ----- */
  if (!reducedMotion && finePointer) {
    document.querySelectorAll('.btn').forEach(function (button) {
      button.addEventListener('pointermove', function (event) {
        var rect = button.getBoundingClientRect();
        var x = event.clientX - rect.left - rect.width / 2;
        var y = event.clientY - rect.top - rect.height / 2;

        button.style.transform =
          'translate(' + (x * 0.08).toFixed(1) + 'px, ' +
          (y * 0.14 - 2).toFixed(1) + 'px)';
      });

      button.addEventListener('pointerleave', function () {
        button.style.transform = '';
      });
    });
  }
})();
