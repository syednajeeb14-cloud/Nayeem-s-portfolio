/**
 * NAYEEM PORTFOLIO – MAIN JAVASCRIPT
 * Parallax · Scroll Reveal · Animated Counters · Nav · Mobile Menu
 */

'use strict';

/* ─── DOM READY ─── */
document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initScrollReveal();
  initParallax();
  initCounters();
  initMobileMenu();
  initSmoothScroll();
});

/* ══════════════════════════════════════════════════════
   1. NAVIGATION – scroll-dependent styles
══════════════════════════════════════════════════════ */
function initNav() {
  const navbar = document.getElementById('navbar');

  const updateNav = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav(); // run on load
}

/* ══════════════════════════════════════════════════════
   2. MOBILE HAMBURGER MENU
══════════════════════════════════════════════════════ */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.querySelector('.nav-links');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    // Animate hamburger → X
    const spans = hamburger.querySelectorAll('span');
    if (navLinks.classList.contains('open')) {
      spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    });
  });
}

/* ══════════════════════════════════════════════════════
   3. SCROLL REVEAL – IntersectionObserver fade + slide-up
══════════════════════════════════════════════════════ */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target); // animate once
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  elements.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════════════════════
   4. PARALLAX – hero zoom + section movement
══════════════════════════════════════════════════════ */
function initParallax() {
  const hero          = document.getElementById('hero');
  const heroBg        = document.getElementById('heroBg');
  const parallaxSects = document.querySelectorAll('.parallax-section');

  let mouseX = 0;
  let mouseY = 0;
  let ticking = false;

  // -- Mouse Interactive Movement --
  if (hero && heroBg) {
    hero.addEventListener('mousemove', (e) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 40; // max 20px shift
      mouseY = (e.clientY / window.innerHeight - 0.5) * 40;
      if (!ticking) {
        requestAnimationFrame(updateParallax);
        ticking = true;
      }
    });
  }

  const onScroll = () => {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  };

  const updateParallax = () => {
    const scrollY = window.scrollY;
    const windowH = window.innerHeight;

    // Hero: scroll zoom/translate + mouse shift + dynamic blur
    if (heroBg) {
      const scrollOffset = scrollY * 0.45;
      const scrollRatio  = Math.min(scrollY / windowH, 1);
      const scale        = 1.05 + scrollY * 0.0002;
      
      // Dynamic Blur: reduce from 4px to 0px as user scrolls
      const currentBlur  = Math.max(4 - scrollRatio * 8, 0); 
      // Dynamic Opacity: slightly darken overlay as user scrolls down
      const overlay      = document.querySelector('.hero-overlay');
      if (overlay) overlay.style.opacity = 1 + scrollRatio * 0.5;

      // Combine mouse movement (slowly) with scroll movement
      heroBg.style.transform = `translate(${mouseX}px, ${mouseY + scrollOffset}px) scale(${Math.min(scale, 1.25)})`;
      heroBg.style.filter    = `blur(${currentBlur}px) brightness(0.65)`;
      
      // Headline scaling for extra premium feel
      const heroHeadline = document.querySelector('.hero-headline');
      if (heroHeadline) {
        heroHeadline.style.transform = `translateY(${scrollY * 0.15}px)`;
        heroHeadline.style.opacity   = 1 - scrollRatio * 1.5;
      }
    }

    // Generic parallax sections
    parallaxSects.forEach(section => {
      const rect   = section.getBoundingClientRect();
      const factor = parseFloat(section.dataset.parallax) || 0.2;
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        const relY   = (window.innerHeight / 2 - rect.top) * factor;
        const bg     = section.querySelector('.leadership-bg');
        if (bg) bg.style.transform = `translateY(${relY}px)`;
      }
    });

    ticking = false;
  };

  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ══════════════════════════════════════════════════════
   5. ANIMATED COUNTERS – count up when in view
══════════════════════════════════════════════════════ */
function initCounters() {
  // About section quick-stat counters
  const statNums = document.querySelectorAll('.stat-num[data-count]');
  // Achievements section
  const counterEls = document.querySelectorAll('.counter[data-target]');

  const allCounters = [
    ...Array.from(statNums).map(el => ({ el, target: parseInt(el.dataset.count, 10), duration: 1200 })),
    ...Array.from(counterEls).map(el => ({ el, target: parseInt(el.dataset.target, 10), duration: 1600 })),
  ];

  if (!allCounters.length) return;

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const item = allCounters.find(c => c.el === entry.target);
        if (item) animateCounter(item.el, item.target, item.duration);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  allCounters.forEach(({ el }) => counterObserver.observe(el));
}

function animateCounter(el, target, duration) {
  const start     = performance.now();
  const startVal  = 0;

  const step = (now) => {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // Ease-out quart
    const eased    = 1 - Math.pow(1 - progress, 4);
    el.textContent = Math.round(startVal + eased * (target - startVal));
    if (progress < 1) requestAnimationFrame(step);
  };

  requestAnimationFrame(step);
}

/* ══════════════════════════════════════════════════════
   6. SMOOTH SCROLL for all anchor links
══════════════════════════════════════════════════════ */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const navHeight = document.getElementById('navbar').offsetHeight;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ══════════════════════════════════════════════════════
   7. SKILL CARDS – magnetic hover micro-effect
══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const cards = document.querySelectorAll('.skill-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width  / 2;
      const cy     = rect.top  + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width  / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `translateY(-8px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
});

/* ══════════════════════════════════════════════════════
   8. ACHIEVEMENT CARDS – staggered entry
══════════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  const achCards = document.querySelectorAll('.achievement-card');
  achCards.forEach((card, i) => {
    card.style.transitionDelay = `${i * 0.1}s`;
  });
});
