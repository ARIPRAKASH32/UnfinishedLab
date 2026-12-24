/* ==========================================================================
   Half-Finished Projects Museum — Home Page (index.js)
   Transparent-to-navy navbar, subtle parallax, snow canvas, featured grid.
   ========================================================================== */

(function () {
  'use strict';

  const container = document.getElementById('featured-exhibits');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.matchMedia('(max-width: 767.98px)').matches;

  function initScrollNavbar() {
    const update = () => {
      const nav = document.querySelector('.museum-navbar');
      if (!nav) return;
      nav.classList.toggle('is-scrolled', window.scrollY > 40);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('hfpm:auth-changed', () => setTimeout(update, 0));
    update();
  }

  function initParallax() {
    if (reducedMotion) return;
    const bg = document.getElementById('hero-bg-layer');
    if (!bg) return;

    let ticking = false;
    const onScroll = () => {
      if (isMobile() || ticking) {
        if (isMobile()) bg.style.transform = 'none';
        return;
      }
      ticking = true;
      window.requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, window.innerHeight);
        bg.style.transform = `translate3d(0, ${y * 0.16}px, 0) scale(1.03)`;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  function initSnow() {
    if (reducedMotion) return;
    const canvas = document.getElementById('hero-snow-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');

    let width = 0;
    let height = 0;
    let particles = [];

    function resize() {
      width = canvas.width = canvas.offsetWidth || window.innerWidth;
      height = canvas.height = canvas.offsetHeight || window.innerHeight;
      const count = isMobile() ? 22 : 58;
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 2.1,
        vy: 0.35 + Math.random() * 0.75,
        vx: (Math.random() - 0.5) * 0.35,
        a: 0.2 + Math.random() * 0.45
      }));
    }

    function step() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > height + 4) {
          p.y = -4;
          p.x = Math.random() * width;
        }
        if (p.x > width + 4) p.x = -4;
        if (p.x < -4) p.x = width + 4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 246, 233, ${p.a.toFixed(2)})`;
        ctx.fill();
      }
      window.requestAnimationFrame(step);
    }

    window.addEventListener('resize', resize);
    resize();
    step();
  }

  async function loadFeatured() {
    Common.renderLoading(container, { count: 6, type: 'cards' });
    try {
      const data = await API.listProjects({ sort: 'popular', page: 1, limit: 6 });
      const items = data.items || [];
      if (!items.length) {
        Common.renderEmpty(container, {
          title: 'No exhibits on display yet',
          message: 'Be the first to hang a half-finished project in the museum.',
          actionLabel: 'Post an Exhibit',
          actionHref: 'post.html'
        });
        return;
      }

      container.innerHTML = `
        <div class="row g-4">
          ${items.map(p => `<div class="col-12 col-sm-6 col-lg-4">${Common.renderExhibitCard(p)}</div>`).join('')}
        </div>`;
    } catch (err) {
      Common.renderError(container, {
        title: 'Could not load featured exhibits',
        message: err.message || 'Please try again in a moment.',
        onRetry: loadFeatured
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    initScrollNavbar();
    initParallax();
    initSnow();
    loadFeatured();
  });
})();
