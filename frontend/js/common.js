/* ==========================================================================
   Half-Finished Projects Museum — Shared UI Components & Helpers
   Navbar, Footer, Toasts, Confirm Modal, Loading/Empty/Error states, Cards.
   ========================================================================== */

(function (global) {
  'use strict';

  const REASON_LABELS = {
    no_time: 'Ran out of time',
    got_stuck: 'Got stuck',
    lost_interest: 'Lost interest',
    no_money: 'Out of budget',
    no_team: 'Needed a team',
    other: 'Other reason'
  };

  const CATEGORY_LABELS = {
    code: 'Code',
    idea: 'Idea',
    drawing: 'Drawing',
    other: 'Other'
  };

  const ICONS = {
    logo: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 21v-6h6v6"/></svg>`,
    heart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`,
    remix: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/></svg>`,
    comment: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
    frame: `<svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>`,
    search: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>`,
    alert: `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
    plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
    menu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>`
  };

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(iso) {
    if (!iso) return '';
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return '';
    }
  }

  function reasonLabel(reason) {
    return REASON_LABELS[reason] || 'Other reason';
  }

  function categoryLabel(cat) {
    return CATEGORY_LABELS[cat] || 'Other';
  }

  /* ------------------------------------------------------------------------
     Navbar & Footer
     ------------------------------------------------------------------------ */
  function currentPage() {
    const parts = window.location.pathname.split('/');
    return parts[parts.length - 1] || 'index.html';
  }

  function renderNavbar() {
    const mount = document.getElementById('site-navbar');
    if (!mount) return;
    const page = currentPage();
    const user = global.Auth ? global.Auth.getUser() : null;

    const active = (name) => (page === name ? 'active' : '');

    const isAdminPage = window.location.pathname.includes('admin');
    const authHtml = isAdminPage
      ? `
        <button type="button" class="btn btn-primary btn-sm d-inline-flex align-items-center gap-2 ms-auto" id="admin-nav-logout-btn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          <span>Log Out</span>
        </button>
      `
      : user
      ? `
        <a href="post.html" class="btn btn-primary btn-sm">
          ${ICONS.plus}<span>Post a project</span>
        </a>
        <div class="dropdown">
          <button class="btn btn-outline-navy btn-sm dropdown-toggle d-inline-flex align-items-center gap-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
            <img src="${escapeHtml(user.avatarUrl || '')}" alt="" class="nav-avatar">
            <span>@${escapeHtml(user.username)}</span>
          </button>
          <ul class="dropdown-menu dropdown-menu-end museum-dropdown">
            <li><a class="dropdown-item" href="profile.html?u=${encodeURIComponent(user.username)}">My Profile</a></li>
            <li><a class="dropdown-item" href="settings.html">Settings</a></li>
            <li><hr class="dropdown-divider"></li>
            <li><button type="button" class="dropdown-item text-danger" id="nav-logout-btn">Sign Out</button></li>
          </ul>
        </div>
      `
      : `
        <a href="login.html" class="btn btn-outline-navy btn-sm">Sign In</a>
        <a href="register.html" class="btn btn-primary btn-sm">Join Lab</a>
      `;

    mount.innerHTML = `
      <nav class="navbar navbar-expand-md museum-navbar py-3" aria-label="Primary navigation">
        <div class="container">
          ${isAdminPage ? '<span class="museum-brand" style="cursor:default;">' : '<a class="museum-brand" href="index.html">'}
            <img src="assets/logo.svg" alt="UnfinishedLab" width="34" height="34" style="border-radius:9px;flex-shrink:0;">
            <span>UnfinishedLab</span>
          ${isAdminPage ? '</span>' : '</a>'}
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#museumNavCollapse" aria-controls="museumNavCollapse" aria-expanded="false" aria-label="Toggle navigation">
            ${ICONS.menu}
          </button>
          <div class="collapse navbar-collapse" id="museumNavCollapse">
            ${window.location.pathname.includes('admin') ? '' : `<ul class="navbar-nav mx-auto mb-2 mb-md-0 gap-md-3">
              <li class="nav-item"><a class="nav-link ${active('index.html')}" href="index.html">Home</a></li>
              <li class="nav-item"><a class="nav-link ${active('explore.html')}" href="explore.html">Explore</a></li>
              <li class="nav-item"><a class="nav-link ${active('post.html')}" href="post.html">Post a project</a></li>
            </ul>`}
            <div class="d-flex flex-wrap align-items-center gap-2 ${isAdminPage ? 'ms-auto' : ''}">
              ${authHtml}
            </div>
          </div>
        </div>
      </nav>
    `;

    const adminLogoutBtn = document.getElementById('admin-nav-logout-btn');
    if (adminLogoutBtn) {
      adminLogoutBtn.addEventListener('click', () => {
        sessionStorage.removeItem('unfinishedlab_admin_ok');
        window.location.href = 'login.html';
      });
    }

    const logoutBtn = document.getElementById('nav-logout-btn');
    if (logoutBtn && global.Auth) {
      logoutBtn.addEventListener('click', () => {
        global.Auth.logout('index.html');
      });
    }
  }

  function renderFooter() {
    const mount = document.getElementById('site-footer');
    if (!mount) return;
    mount.innerHTML = `
      <footer class="museum-footer py-5">
        <div class="container">
          <div class="row g-4 align-items-start">
            <div class="col-md-5">
              <div class="d-flex align-items-center gap-2 mb-2">
                <img src="assets/logo.svg" alt="UnfinishedLab" width="30" height="30" style="border-radius:8px;flex-shrink:0;">
                <span class="font-heading fs-5 fw-bold text-white">UnfinishedLab</span>
              </div>
              <p class="museum-footer-muted mb-0">
                Your abandoned idea is someone else's starting point. Every remix keeps the original creator credited.
              </p>
            </div>
            <div class="col-6 col-md-3">
              <h2 class="h6 mb-3 font-heading text-white">Exhibits</h2>
              <ul class="list-unstyled d-flex flex-column gap-2 mb-0 small">
                <li><a href="explore.html">Browse all exhibits</a></li>
                <li><a href="explore.html?sort=popular">Most admired</a></li>
                <li><a href="post.html">Post a project</a></li>
              </ul>
            </div>
            <div class="col-6 col-md-4">
              <h2 class="h6 mb-3 font-heading text-white">UnfinishedLab</h2>
              <ul class="list-unstyled d-flex flex-column gap-2 mb-0 small">
                <li><a href="index.html#how-it-works">How credit works</a></li>
                <li><a href="login.html">Sign in</a></li>
                <li><a href="register.html">Join Lab</a></li>
              </ul>
            </div>
          </div>
          <hr class="my-4" style="border-color:rgba(255,246,233,0.18);">
          <div class="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small museum-footer-muted">
            <span>&copy; ${new Date().getFullYear()} UnfinishedLab</span>
            <span class="small text-white" style="opacity:0.8;">Nothing good is ever truly wasted.</span>
          </div>
        </div>
      </footer>
    `;
  }

  /* ------------------------------------------------------------------------
     Toasts
     ------------------------------------------------------------------------ */
  function ensureToastContainer() {
    let container = document.getElementById('museum-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'museum-toast-container';
      container.className = 'museum-toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'true');
      document.body.appendChild(container);
    }
    return container;
  }

  function toast(message, type = 'info', durationMs = 3400) {
    const container = ensureToastContainer();
    const el = document.createElement('div');
    el.className = `museum-toast ${type === 'success' ? 'is-success' : type === 'error' ? 'is-error' : ''}`;
    el.setAttribute('role', type === 'error' ? 'alert' : 'status');
    el.innerHTML = `
      <span>${escapeHtml(message)}</span>
      <button type="button" class="museum-toast-close" aria-label="Dismiss notification">&times;</button>
    `;
    container.appendChild(el);

    const dismiss = () => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'opacity 150ms ease, transform 150ms ease';
      setTimeout(() => el.remove(), 160);
    };

    el.querySelector('.museum-toast-close').addEventListener('click', dismiss);
    setTimeout(dismiss, durationMs);
  }

  /* ------------------------------------------------------------------------
     In-Page Confirmation Modal
     ------------------------------------------------------------------------ */
  function confirm({
    title = 'Are you sure?',
    message = 'This action cannot be undone.',
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    danger = true
  } = {}) {
    return new Promise((resolve) => {
      let modalEl = document.getElementById('museum-confirm-modal');
      if (modalEl) modalEl.remove();

      modalEl = document.createElement('div');
      modalEl.id = 'museum-confirm-modal';
      modalEl.className = 'modal fade museum-modal';
      modalEl.tabIndex = -1;
      modalEl.setAttribute('aria-labelledby', 'museum-confirm-title');
      modalEl.setAttribute('aria-hidden', 'true');
      modalEl.innerHTML = `
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <h2 class="modal-title h5 mb-0" id="museum-confirm-title">${escapeHtml(title)}</h2>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
              <p class="mb-0 text-muted-museum">${escapeHtml(message)}</p>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-navy btn-sm" data-bs-dismiss="modal">${escapeHtml(cancelText)}</button>
              <button type="button" class="btn ${danger ? 'btn-danger-soft' : 'btn-primary'} btn-sm" id="museum-confirm-ok">${escapeHtml(confirmText)}</button>
            </div>
          </div>
        </div>
      `;
      document.body.appendChild(modalEl);

      let settled = false;
      const done = (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };

      const bsModal = new bootstrap.Modal(modalEl);
      modalEl.querySelector('#museum-confirm-ok').addEventListener('click', () => {
        done(true);
        bsModal.hide();
      });
      modalEl.addEventListener('hidden.bs.modal', () => {
        done(false);
        modalEl.remove();
      });
      bsModal.show();
    });
  }

  /* ------------------------------------------------------------------------
     Reusable State Views (Loading / Empty / Error)
     ------------------------------------------------------------------------ */
  function renderLoading(container, { count = 6, type = 'cards' } = {}) {
    if (!container) return;
    if (type === 'cards') {
      const card = `
        <div class="col-12 col-sm-6 col-lg-4">
          <div class="skeleton-card" aria-hidden="true">
            <div class="skeleton-shimmer" style="aspect-ratio:4/3;"></div>
            <div class="p-3">
              <div class="skeleton-shimmer mb-2" style="height:20px;width:72%;border-radius:4px;"></div>
              <div class="skeleton-shimmer mb-2" style="height:14px;width:94%;border-radius:4px;"></div>
              <div class="skeleton-shimmer mb-3" style="height:14px;width:58%;border-radius:4px;"></div>
              <div class="skeleton-shimmer" style="height:8px;width:100%;border-radius:99px;"></div>
            </div>
          </div>
        </div>`;
      container.innerHTML = `
        <div class="row g-4" role="status" aria-label="Loading exhibits">
          ${Array.from({ length: count }).map(() => card).join('')}
        </div>`;
      return;
    }

    container.innerHTML = `
      <div class="museum-state-box" role="status">
        <div class="btn-spinner mb-2" style="width:1.6rem;height:1.6rem;"></div>
        <p class="mb-0 text-muted-museum">Loading from the museum archive...</p>
      </div>`;
  }

  function renderEmpty(container, {
    title = 'Nothing on this wall yet',
    message = 'Try adjusting your filters or be the first to hang an exhibit here.',
    actionLabel = '',
    actionHref = ''
  } = {}) {
    if (!container) return;
    const actionHtml = actionLabel && actionHref
      ? `<a href="${escapeHtml(actionHref)}" class="btn btn-primary btn-sm mt-3">${escapeHtml(actionLabel)}</a>`
      : '';
    container.innerHTML = `
      <div class="museum-state-box">
        <div class="museum-state-icon">${ICONS.search}</div>
        <h3 class="h5 mb-2">${escapeHtml(title)}</h3>
        <p class="mb-0 text-muted-museum">${escapeHtml(message)}</p>
        ${actionHtml}
      </div>`;
  }

  function renderError(container, {
    title = 'Could not load this exhibit',
    message = 'Something went wrong while contacting the museum.',
    onRetry = null
  } = {}) {
    if (!container) return;
    container.innerHTML = `
      <div class="museum-state-box is-error" role="alert">
        <div class="museum-state-icon">${ICONS.alert}</div>
        <h3 class="h5 mb-2">${escapeHtml(title)}</h3>
        <p class="mb-0">${escapeHtml(message)}</p>
        ${onRetry ? `<button type="button" class="btn btn-outline-navy btn-sm mt-3" data-retry-btn>Try Again</button>` : ''}
      </div>`;
    if (onRetry) {
      const btn = container.querySelector('[data-retry-btn]');
      if (btn) btn.addEventListener('click', onRetry);
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap 5 Exhibits Carousel
     ------------------------------------------------------------------------ */
  function renderCarousel(items = []) {
    const list = items.filter(p => p.images && p.images[0]).slice(0, 6);
    if (list.length < 2) return '';
    const id = 'exhibitsCarousel';
    return `
      <div id="${id}" class="carousel slide mb-5 overflow-hidden border" data-bs-ride="carousel" style="border-color:var(--color-border-strong)!important;border-radius:var(--radius-md);box-shadow:var(--shadow-md);">
        <div class="carousel-inner">
          ${list.map((p, idx) => `
            <div class="carousel-item ${idx === 0 ? 'active' : ''}" data-bs-interval="${idx === 0 ? 5000 : 3500}">
              <a href="project.html?id=${encodeURIComponent(p.id)}" class="d-block position-relative">
                <img src="${escapeHtml(p.images[0])}" class="d-block w-100" alt="${escapeHtml(p.title)}" style="height:360px;object-fit:cover;" onerror="this.style.display='none'">
                <div class="position-absolute bottom-0 start-0 end-0 p-3 p-md-4" style="background:linear-gradient(180deg,transparent 0%,rgba(11,18,34,0.88) 100%);">
                  <span class="museum-badge museum-badge-coral mb-1">${escapeHtml(categoryLabel(p.category))}</span>
                  <h3 class="h5 text-white mb-0">${escapeHtml(p.title)}</h3>
                </div>
              </a>
            </div>`).join('')}
        </div>
        <button class="carousel-control-prev" type="button" data-bs-target="#${id}" data-bs-slide="prev">
          <span class="carousel-control-prev-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Previous</span>
        </button>
        <button class="carousel-control-next" type="button" data-bs-target="#${id}" data-bs-slide="next">
          <span class="carousel-control-next-icon" aria-hidden="true"></span>
          <span class="visually-hidden">Next</span>
        </button>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     Exhibit Card Component
     ------------------------------------------------------------------------ */
  function renderExhibitCard(p) {
    const placeholderHtml = `<div class="exhibit-card-placeholder">
           <span class="small fw-semibold px-2">${escapeHtml(p.title)}</span>
         </div>`;
    const cover = p.images && p.images.length > 0
      ? `<img src="${escapeHtml(p.images[0])}" alt="${escapeHtml(p.title)}" loading="lazy" onerror="this.onerror=null;this.replaceWith(Object.assign(document.createElement('div'),{className:'exhibit-card-placeholder',innerHTML:'<span class=&quot;small fw-semibold px-2&quot;>'+this.alt.replace(/[<>&]/g,'')+'</span>'}));">`
      : placeholderHtml;

    const remixBadge = p.remixType
      ? `<span class="museum-badge museum-badge-coral position-absolute top-0 end-0 m-2">${escapeHtml(p.remixType === 'continue' ? 'Continued' : 'Remix')}</span>`
      : '';

    const creatorName = p.creator ? `@${escapeHtml(p.creator.username)}` : '@unknown';
    const likedClass = p.likedByMe ? 'is-liked' : '';

    return `
      <article class="exhibit-card">
        <a href="project.html?id=${encodeURIComponent(p.id)}" class="exhibit-card-media d-block" aria-label="View exhibit: ${escapeHtml(p.title)}">
          ${cover}
          ${remixBadge}
        </a>
        <div class="exhibit-card-body">
          <div class="d-flex flex-wrap gap-2 mb-2">
            <span class="museum-badge">${escapeHtml(categoryLabel(p.category))}</span>
            <span class="museum-badge">${escapeHtml(reasonLabel(p.reason))}</span>
          </div>
          <h3 class="exhibit-card-title">
            <a href="project.html?id=${encodeURIComponent(p.id)}" class="link-underline-coral">${escapeHtml(p.title)}</a>
          </h3>
          <p class="exhibit-card-desc">${escapeHtml(p.description)}</p>
          <div class="mt-auto">
            <div class="d-flex justify-content-between align-items-center small mb-1">
              <span class="text-muted-museum">Progress</span>
              <span class="fw-semibold">${Number(p.progress) || 0}%</span>
            </div>
            <div class="museum-progress mb-3" role="progressbar" aria-valuenow="${Number(p.progress) || 0}" aria-valuemin="0" aria-valuemax="100">
              <div class="museum-progress-bar" style="width:${Number(p.progress) || 0}%"></div>
            </div>
            <div class="d-flex justify-content-between align-items-center gap-2 pt-2 border-top" style="border-color:var(--color-border)!important;">
              <a href="profile.html?u=${encodeURIComponent(p.creator ? p.creator.username : '')}" class="small fw-semibold link-underline-coral text-truncate">${creatorName}</a>
              <div class="d-flex align-items-center gap-2 small text-muted-museum">
                <span class="${likedClass ? 'text-danger fw-semibold' : ''} d-inline-flex align-items-center gap-1" title="Likes">${ICONS.heart}${Number(p.likeCount) || 0}</span>
                <span class="d-inline-flex align-items-center gap-1" title="Remixes">${ICONS.remix}${Number(p.remixCount) || 0}</span>
                <span class="d-inline-flex align-items-center gap-1" title="Comments">${ICONS.comment}${Number(p.commentCount) || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  /* ------------------------------------------------------------------------
     Button Loading State
     ------------------------------------------------------------------------ */
  function setButtonLoading(btn, isLoading, loadingText = 'Saving...') {
    if (!btn) return;
    if (isLoading) {
      if (!btn.dataset.originalHtml) btn.dataset.originalHtml = btn.innerHTML;
      btn.disabled = true;
      btn.innerHTML = `<span class="btn-spinner" aria-hidden="true"></span><span>${escapeHtml(loadingText)}</span>`;
    } else {
      btn.disabled = false;
      if (btn.dataset.originalHtml) {
        btn.innerHTML = btn.dataset.originalHtml;
        delete btn.dataset.originalHtml;
      }
    }
  }

  function initScrollChrome() {
    const updateNav = () => {
      const nav = document.querySelector('.museum-navbar');
      if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 36);
    };
    window.addEventListener('scroll', updateNav, { passive: true });
    updateNav();

    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const targets = document.querySelectorAll('.reveal-on-scroll');
    if (reduced || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach(el => io.observe(el));
  }

  /* Global Scrolling Page Loader (Uiverse.io by andrew-manzyk) */
  function initPageLoader() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (document.getElementById('ul-loader-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'ul-loader-overlay';
    overlay.className = 'ul-loader-overlay';
    overlay.setAttribute('aria-label', 'Loading');
    overlay.innerHTML = `
      <div class="ul-loader">
        ${Array.from({ length: 9 }).map(() => '<div class="ul-text"><span>Loading</span></div>').join('')}
        <div class="ul-line"></div>
      </div>`;
    document.body.prepend(overlay);

    const hide = () => {
      overlay.classList.add('is-hidden');
      setTimeout(() => overlay.remove(), 380);
    };
    setTimeout(hide, 500);
  }

  function initPasswordToggles() {
    document.querySelectorAll('[data-toggle-password]').forEach(btn => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.togglePassword);
        if (!input) return;
        const show = input.type === 'password';
        input.type = show ? 'text' : 'password';
        btn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
        btn.setAttribute('aria-pressed', show ? 'true' : 'false');
      });
    });
  }

  /* Auto-init shared chrome */
  document.addEventListener('DOMContentLoaded', () => {
    initPageLoader();
    renderNavbar();
    renderFooter();
    initScrollChrome();
    initPasswordToggles();
  });
  global.addEventListener('hfpm:auth-changed', () => {
    renderNavbar();
    const nav = document.querySelector('.museum-navbar');
    if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 36);
  });

  global.Common = {
    ICONS,
    REASON_LABELS,
    CATEGORY_LABELS,
    escapeHtml,
    formatDate,
    reasonLabel,
    categoryLabel,
    renderNavbar,
    renderFooter,
    toast,
    confirm,
    renderLoading,
    renderEmpty,
    renderError,
    renderExhibitCard,
    renderCarousel,
    setButtonLoading
  };
})(window);
