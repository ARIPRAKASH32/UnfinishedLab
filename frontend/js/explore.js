/* ==========================================================================
   Half-Finished Projects Museum — Explore Page (explore.js)
   Keeps search, category, reason, sort, and page synced with the URL.
   ========================================================================== */

(function () {
  'use strict';

  const LIMIT = 9;
  const form = document.getElementById('explore-filters');
  const searchEl = document.getElementById('filter-search');
  const categoryEl = document.getElementById('filter-category');
  const reasonEl = document.getElementById('filter-reason');
  const sortEl = document.getElementById('filter-sort');
  const clearBtn = document.getElementById('clear-filters-btn');
  const summaryEl = document.getElementById('results-summary');
  const resultsEl = document.getElementById('explore-results');
  const paginationEl = document.getElementById('explore-pagination');

  function readStateFromUrl() {
    const sp = new URLSearchParams(window.location.search);
    return {
      search: sp.get('search') || '',
      category: sp.get('category') || '',
      reason: sp.get('reason') || '',
      sort: sp.get('sort') === 'popular' ? 'popular' : 'new',
      page: Math.max(1, Number(sp.get('page')) || 1)
    };
  }

  function writeStateToUrl(state, replace = false) {
    const sp = new URLSearchParams();
    if (state.search) sp.set('search', state.search);
    if (state.category) sp.set('category', state.category);
    if (state.reason) sp.set('reason', state.reason);
    if (state.sort && state.sort !== 'new') sp.set('sort', state.sort);
    if (state.page > 1) sp.set('page', String(state.page));
    const qs = sp.toString();
    const url = qs ? `explore.html?${qs}` : 'explore.html';
    if (replace) {
      window.history.replaceState(state, '', url);
    } else {
      window.history.pushState(state, '', url);
    }
  }

  function syncForm(state) {
    searchEl.value = state.search;
    categoryEl.value = state.category;
    reasonEl.value = state.reason;
    sortEl.value = state.sort;
  }

  function renderPagination(page, totalPages) {
    if (totalPages <= 1) {
      paginationEl.innerHTML = '';
      return;
    }
    const items = [];
    const btn = (targetPage, label, disabled = false, active = false) => `
      <li class="page-item ${disabled ? 'disabled' : ''} ${active ? 'active' : ''}">
        <button type="button" class="btn ${active ? 'btn-navy' : 'btn-outline-navy'} btn-sm mx-1" ${disabled ? 'disabled' : ''} data-page="${targetPage}">
          ${Common.escapeHtml(label)}
        </button>
      </li>`;

    items.push(btn(page - 1, 'Prev', page <= 1));
    for (let i = 1; i <= totalPages; i++) {
      items.push(btn(i, String(i), false, i === page));
    }
    items.push(btn(page + 1, 'Next', page >= totalPages));

    paginationEl.innerHTML = `<ul class="list-unstyled d-flex flex-wrap align-items-center justify-content-center mb-0">${items.join('')}</ul>`;
    paginationEl.querySelectorAll('[data-page]').forEach(el => {
      el.addEventListener('click', () => {
        const nextPage = Number(el.dataset.page);
        const state = readStateFromUrl();
        state.page = nextPage;
        writeStateToUrl(state);
        load(state);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });
  }

  async function load(state) {
    syncForm(state);
    Common.renderLoading(resultsEl, { count: 6, type: 'cards' });
    paginationEl.innerHTML = '';

    try {
      const data = await API.listProjects({
        search: state.search,
        category: state.category,
        reason: state.reason,
        sort: state.sort,
        page: state.page,
        limit: LIMIT
      });

      const items = data.items || [];
      summaryEl.textContent = `${data.total} exhibit${data.total === 1 ? '' : 's'} found`;

      if (!items.length) {
        Common.renderEmpty(resultsEl, {
          title: 'No matching exhibits',
          message: 'Try clearing a filter or searching for a broader keyword.',
          actionLabel: 'Reset filters',
          actionHref: 'explore.html'
        });
        return;
      }

      resultsEl.innerHTML = `
        ${Common.renderCarousel(items)}
        <div class="row g-4">
          ${items.map(p => `<div class="col-12 col-sm-6 col-lg-4">${Common.renderExhibitCard(p)}</div>`).join('')}
        </div>`;
      renderPagination(data.page, data.totalPages);
    } catch (err) {
      Common.renderError(resultsEl, {
        title: 'Could not load exhibits',
        message: err.message || 'Please try again.',
        onRetry: () => load(state)
      });
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const state = {
      search: searchEl.value.trim(),
      category: categoryEl.value,
      reason: reasonEl.value,
      sort: sortEl.value || 'new',
      page: 1
    };
    writeStateToUrl(state);
    load(state);
  });

  [categoryEl, reasonEl, sortEl].forEach(el => {
    el.addEventListener('change', () => {
      form.requestSubmit();
    });
  });

  clearBtn.addEventListener('click', () => {
    const state = { search: '', category: '', reason: '', sort: 'new', page: 1 };
    writeStateToUrl(state);
    load(state);
  });

  window.addEventListener('popstate', () => {
    load(readStateFromUrl());
  });

  document.addEventListener('DOMContentLoaded', () => {
    load(readStateFromUrl());
  });
})();
