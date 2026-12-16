/**
 * Mithran Automation — High-End Transitions & Smooth Scroll Engine
 * Powered by GSAP 3.12.5 + ScrollTrigger + Lenis Smooth Scroll
 */

document.addEventListener('DOMContentLoaded', () => {
  initLenisScroll();
  initPageEntrance();
  initPageLinksTransition();
  initScrollReveals();
});

function initLenisScroll() {
  if (typeof Lenis === 'undefined') return;

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.5
  });

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
  } else {
    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
  }
}

function initPageEntrance() {
  const curtain = document.getElementById('page-curtain');
  if (typeof gsap === 'undefined') return;

  if (curtain) {
    gsap.set(curtain, { autoAlpha: 1 });
    gsap.to(curtain, {
      autoAlpha: 0,
      duration: 0.45,
      ease: 'power2.out'
    });
  }

  const heroItems = document.querySelectorAll('.gsap-hero');
  if (heroItems.length) {
    gsap.from(heroItems, {
      y: 22,
      opacity: 0,
      duration: 0.75,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity'
    });
  }
}

function initPageLinksTransition() {
  const curtain = document.getElementById('page-curtain');
  if (!curtain || typeof gsap === 'undefined') return;

  const internalLinks = document.querySelectorAll('a[href$=".html"], a[href*=".html#"]');

  internalLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || link.target === '_blank' || e.metaKey || e.ctrlKey) return;

      // Skip transition if linking to hash on same page
      const currentFile = window.location.pathname.split('/').pop() || 'index.html';
      if (href === currentFile) return;

      e.preventDefault();
      gsap.to(curtain, {
        autoAlpha: 1,
        duration: 0.28,
        ease: 'power2.inOut',
        onComplete: () => {
          window.location.href = href;
        }
      });
    });
  });
}

function initScrollReveals() {
  const items = document.querySelectorAll('.gsap-reveal');
  if (!items.length) return;

  if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
    gsap.registerPlugin(ScrollTrigger);
    items.forEach((el) => {
      gsap.from(el, {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });
  }
}
