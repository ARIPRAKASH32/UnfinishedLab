/* ==========================================================================
   UnfinishedLab — Home Page (index.js)
   Scroll-linked headline fade, anchored electric sparks (arm, neck, chest),
   and featured exhibits grid.
   ========================================================================== */

(function () {
  'use strict';

  const container = document.getElementById('featured-exhibits');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function initHeroScrollFade() {
    const title = document.getElementById('hero-title');
    if (!title) return;
    title.style.opacity = '1';

    const onScroll = () => {
      const h = Math.max(window.innerHeight, 1);
      const progress = Math.min(Math.max(window.scrollY / (h * 0.65), 0), 1);
      title.style.opacity = String(1 - progress);
      title.style.transform = reducedMotion ? 'none' : `translate3d(0, ${-progress * 64}px, 0)`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function initSparks() {
    if (reducedMotion) return;
    const canvas = document.getElementById('hero-sparks-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0;
    let sparks = [];
    let arcs = [];
    let flashes = [];

    // Anchored percentage points on the robot (arm joint, neck, chest)
    const ANCHORS = [
      { x: 0.435, y: 0.642 }, // missing arm joint
      { x: 0.490, y: 0.582 }, // neck
      { x: 0.500, y: 0.660 }  // chest
    ];

    function resize() {
      w = canvas.width = canvas.offsetWidth || window.innerWidth;
      h = canvas.height = canvas.offsetHeight || window.innerHeight;
    }

    function spawnBurst() {
      const idx = Math.floor(Math.random() * ANCHORS.length);
      const a = ANCHORS[idx];
      // same maths as object-fit: cover; object-position: center bottom
      const iw = Math.max(w, h * 16 / 9);
      const ih = iw * 9 / 16;
      const ox = (w - iw) / 2 + a.x * iw;
      const oy = h - ih + a.y * ih;

      // Flash "NI" coral when a spark fires at the neck
      if (idx === 1) {
        document.querySelectorAll('.hl-ni').forEach(el => {
          el.classList.add('is-coral-flash');
          setTimeout(() => el.classList.remove('is-coral-flash'), 180);
        });
      }

      // Short electric flash
      flashes.push({ x: ox, y: oy, r: 26 + Math.random() * 18, life: 1 });

      // Sparks (coral & white)
      const count = 8 + Math.floor(Math.random() * 8);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.6 + Math.random() * 3.8;
        sparks.push({
          x: ox + (Math.random() - 0.5) * 6,
          y: oy + (Math.random() - 0.5) * 6,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.8,
          life: 1,
          decay: 0.03 + Math.random() * 0.03,
          color: Math.random() > 0.35 ? '255, 107, 94' : '255, 255, 255'
        });
      }

      // Small jagged arc
      const pts = [{ x: ox, y: oy }];
      let px = ox, py = oy;
      for (let s = 0; s < 4; s++) {
        px += (Math.random() - 0.5) * 26;
        py += (Math.random() - 0.5) * 22;
        pts.push({ x: px, y: py });
      }
      arcs.push({ pts, life: 1 });
    }

    function step() {
      ctx.clearRect(0, 0, w, h);

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life -= 0.14;
        if (f.life <= 0) { flashes.splice(i, 1); continue; }
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        g.addColorStop(0, `rgba(255, 255, 255, ${f.life * 0.75})`);
        g.addColorStop(0.5, `rgba(255, 107, 94, ${f.life * 0.45})`);
        g.addColorStop(1, 'rgba(255, 107, 94, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let i = arcs.length - 1; i >= 0; i--) {
        const arc = arcs[i];
        arc.life -= 0.12;
        if (arc.life <= 0) { arcs.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.moveTo(arc.pts[0].x, arc.pts[0].y);
        for (let k = 1; k < arc.pts.length; k++) ctx.lineTo(arc.pts[k].x, arc.pts[k].y);
        ctx.strokeStyle = `rgba(255, 246, 233, ${arc.life})`;
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.12;
        s.life -= s.decay;
        if (s.life <= 0) { sparks.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.4 + s.life * 1.4, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${s.color}, ${s.life.toFixed(2)})`;
        ctx.fill();
      }

      window.requestAnimationFrame(step);
    }

    window.addEventListener('resize', resize);
    resize();
    setTimeout(spawnBurst, 450);

    function scheduleNext() {
      setTimeout(() => {
        if (!document.hidden) spawnBurst();
        scheduleNext();
      }, 1000 + Math.random() * 1000);
    }
    scheduleNext();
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
          message: 'Be the first to hang a half-finished project in UnfinishedLab.',
          actionLabel: 'Post an Exhibit',
          actionHref: 'post.html'
        });
        return;
      }
      container.innerHTML = `
        ${Common.renderCarousel(items)}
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
    initHeroScrollFade();
    initSparks();
    loadFeatured();
  });
})();
