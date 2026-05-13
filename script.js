/* ============================================================
   Mishnan Basheer Portfolio — script.js
   0. Char font-cycle — each character swaps typeface independently
   1. Smooth scroll
   2. Scroll-triggered fade-in (IntersectionObserver)
   3. Mobile hamburger menu
   4. Typewriter effect — cycling website types
   5. Stat counter — numbers count up on scroll into view
   ============================================================ */

(function () {
  'use strict';


  /* ============================================================
     0. Char font-cycle — metaphorical per-word font palettes
        Each word cycles through a curated set of typefaces that
        match its meaning. Characters fade 90 ms during the swap
        and never sync, so the effect is always in motion.

        Fast      — random chaos across diverse styles (speed)
        Sharp     — alternates Inter ↔ Bodoni Moda, whose ultra-thin
                    hairlines and razor serifs literally look sharp
        Effective — always bold condensed display fonts; starts bold
                    on load and never uses a soft typeface
     ============================================================ */
  var WORD_CONFIGS = [
    {
      /* Fast: diverse fonts, unpredictable — chaos is speed */
      fonts:      [ '', "'Playfair Display',serif", "'Space Mono',monospace", "'Oswald',sans-serif" ],
      holdMin:    1500,
      holdRange:  2700,
      delayMax:   3000,
      initBold:   false,
    },
    {
      /* Sharp: Inter vs Bodoni Moda — Bodoni's hairlines are razor-thin */
      fonts:      [ '', "'Bodoni Moda',serif", "'Bodoni Moda',serif" ],
      holdMin:    2000,
      holdRange:  3000,
      delayMax:   2500,
      initBold:   false,
    },
    {
      /* Effective: always heavy, always commanding — starts bold immediately */
      fonts:      [ "'Anton',sans-serif", "'Bebas Neue',sans-serif", "'Oswald',sans-serif" ],
      holdMin:    2500,
      holdRange:  2500,
      delayMax:   1500,
      initBold:   true,
    },
  ];

  function startFontCycle(el, cfg) {
    var hold  = cfg.holdMin + Math.random() * cfg.holdRange;
    var delay = Math.random() * cfg.delayMax;

    function swap() {
      el.style.opacity = '0';
      setTimeout(function () {
        el.style.fontFamily = cfg.fonts[Math.floor(Math.random() * cfg.fonts.length)];
        el.style.opacity    = '1';
        setTimeout(swap, hold);
      }, 90);
    }

    setTimeout(swap, delay);
  }

  document.querySelectorAll('.wrd').forEach(function (wrd, wi) {
    var cfg  = WORD_CONFIGS[wi] || WORD_CONFIGS[0];
    var text = wrd.textContent;
    wrd.innerHTML = '';

    for (var i = 0; i < text.length; i++) {
      var ch = text[i];

      if (ch === ' ') {
        wrd.appendChild(document.createTextNode(' '));
        continue;
      }

      var span         = document.createElement('span');
      span.className   = 'char';
      span.textContent = ch;
      span.setAttribute('aria-hidden', 'true');

      if (cfg.initBold) {
        span.style.fontFamily = cfg.fonts[Math.floor(Math.random() * cfg.fonts.length)];
      }

      wrd.appendChild(span);
      startFontCycle(span, cfg);
    }
  });


  /* ============================================================
     1. Smooth scroll
     ============================================================ */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      var href = this.getAttribute('href');

      if (href === '#') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      var target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
        if (navLinks && navLinks.classList.contains('open')) {
          closeMobileNav();
        }
      }
    });
  });


  /* ============================================================
     2. Scroll-triggered fade-in
     ============================================================ */
  var fadeEls = document.querySelectorAll('.fade-in');

  if ('IntersectionObserver' in window) {
    var fadeObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            fadeObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    fadeEls.forEach(function (el) { fadeObserver.observe(el); });
  } else {
    fadeEls.forEach(function (el) { el.classList.add('visible'); });
  }


  /* ============================================================
     3. Hamburger menu
     ============================================================ */
  var hamburger = document.querySelector('.nav-hamburger');
  var navLinks  = document.querySelector('.nav-links');

  function openMobileNav() {
    navLinks.classList.add('open');
    hamburger.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
  }

  function closeMobileNav() {
    navLinks.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', function () {
      navLinks.classList.contains('open') ? closeMobileNav() : openMobileNav();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        closeMobileNav();
        hamburger.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (
        navLinks.classList.contains('open') &&
        !navLinks.contains(e.target) &&
        !hamburger.contains(e.target)
      ) {
        closeMobileNav();
      }
    });
  }


  /* ============================================================
     4. Typewriter effect
     ============================================================ */
  var typingTarget = document.getElementById('typing-target');

  var phrases = [
    'Tax Consultant Sites.',
    'E-commerce Stores.',
    'Restaurant Websites.',
    'Portfolio Pages.',
    'Real Estate Platforms.',
    'Law Firm Websites.',
    'SaaS Landing Pages.',
    'Business Directories.',
    'Booking Platforms.',
    'Agency Websites.',
  ];

  var phraseIndex = 0;
  var charIndex   = 0;
  var isDeleting  = false;

  var TYPE_SPEED   = 75;
  var DELETE_SPEED = 38;
  var PAUSE_TYPED  = 1800;
  var PAUSE_EMPTY  = 400;

  function tick() {
    var phrase = phrases[phraseIndex];

    if (isDeleting) {
      charIndex--;
      typingTarget.textContent = phrase.slice(0, charIndex);
      if (charIndex === 0) {
        isDeleting  = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        setTimeout(tick, PAUSE_EMPTY);
        return;
      }
      setTimeout(tick, DELETE_SPEED);
    } else {
      charIndex++;
      typingTarget.textContent = phrase.slice(0, charIndex);
      if (charIndex === phrase.length) {
        isDeleting = true;
        setTimeout(tick, PAUSE_TYPED);
        return;
      }
      setTimeout(tick, TYPE_SPEED);
    }
  }

  if (typingTarget) {
    setTimeout(tick, 800);
  }


  /* ============================================================
     5. Stat counters — count up when scrolled into view
     ============================================================ */
  var statEls = document.querySelectorAll('.stat-number[data-target]');

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function animateCount(el) {
    var target   = parseInt(el.dataset.target, 10);
    var suffix   = el.dataset.suffix || '';
    var duration = 1400;
    var start    = null;

    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round(easeOutCubic(progress) * target) + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  if (statEls.length && 'IntersectionObserver' in window) {
    var statsGrid    = document.querySelector('.stats-grid');
    var statsObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            statEls.forEach(animateCount);
            statsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );
    if (statsGrid) statsObserver.observe(statsGrid);
  }


})();
