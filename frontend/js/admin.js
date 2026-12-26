(function () {
  'use strict';

  const DB_KEY = 'unfinishedlab_mock_db_v3';
  const ADMIN_AUTH_KEY = 'unfinishedlab_admin_ok';
  const ADMIN_USER = 'admin';
  const ADMIN_PASS = 'admin123';

  function isAdminAuthed() {
    return sessionStorage.getItem(ADMIN_AUTH_KEY) === '1';
  }

  function updateGate() {
    const gate = document.getElementById('admin-login-gate');
    const dash = document.getElementById('admin-dashboard');
    if (isAdminAuthed()) {
      gate.classList.add('d-none');
      dash.classList.remove('d-none');
      render();
    } else {
      dash.classList.add('d-none');
      gate.classList.remove('d-none');
    }
  }

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // ignore
    }
    return API.resetMockDb();
  }

  function saveDb(db) {
    localStorage.setItem(DB_KEY, JSON.stringify(db));
  }

  function render() {
    const db = loadDb();
    const users = db.users || [];
    const projects = db.projects || [];
    const comments = db.comments || [];
    const activeProjects = projects.filter(p => !p.isDeleted).length;
    const archivedProjects = projects.filter(p => p.isDeleted).length;

    // Premium KPI summary bar with subtle dividers
    document.getElementById('admin-stats').innerHTML = `
      <div class="col-12">
        <div class="bg-white border p-3 p-md-4" style="border-color:var(--color-border)!important;border-radius:16px;box-shadow:0 8px 24px rgba(20,33,61,0.06);">
          <div class="row g-3">
            ${[
              { label: 'TOTAL PROJECTS', value: projects.length, sub: 'All records', color: 'var(--color-navy)' },
              { label: 'ACTIVE EXHIBITS', value: activeProjects, sub: 'Live on gallery', color: '#067647' },
              { label: 'ARCHIVED', value: archivedProjects, sub: 'Soft-deleted', color: 'var(--color-navy)' },
              { label: 'USERS / COMMENTS', value: `${users.length} / ${comments.length}`, sub: 'Creators / Notes', color: 'var(--color-coral)' }
            ].map((s, idx) => `
              <div class="col-6 col-md-3" style="${idx > 0 ? 'border-left:1px solid var(--color-border);padding-left:1.5rem;' : ''}">
                <div class="small fw-semibold text-muted-museum" style="font-size:0.7rem;letter-spacing:0.08em;">${Common.escapeHtml(s.label)}</div>
                <div class="h2 font-display mb-0 mt-1" style="color:${s.color};font-variant-numeric:tabular-nums;">${Common.escapeHtml(s.value)}</div>
                <div class="small text-muted-museum" style="font-size:0.78rem;">${Common.escapeHtml(s.sub)}</div>
              </div>`).join('')}
          </div>
        </div>
      </div>`;

    // Projects as clean stacked row cards
    const q = (document.getElementById('admin-project-search').value || '').trim().toLowerCase();
    const filtered = projects.filter(p => {
      if (!q) return true;
      const u = users.find(x => x.id === p.creatorId);
      return p.title.toLowerCase().includes(q) || (u && u.username.toLowerCase().includes(q));
    });

    document.getElementById('admin-projects-table').innerHTML = filtered.length
      ? `<div class="d-flex flex-column gap-3">
          ${filtered.map(p => {
            const creator = users.find(u => u.id === p.creatorId);
            const thumb = p.images && p.images[0]
              ? `<img src="${Common.escapeHtml(p.images[0])}" alt="" class="rounded" width="60" height="60" style="object-fit:cover;flex-shrink:0;" onerror="this.style.display='none'">`
              : `<div class="rounded d-flex align-items-center justify-content-center bg-light text-muted-museum small fw-bold" style="width:60px;height:60px;flex-shrink:0;">#${p.id}</div>`;
            return `
              <div class="bg-white border p-3 d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3" style="border-color:var(--color-border)!important;border-radius:14px;">
                <div class="d-flex align-items-center gap-3">
                  ${thumb}
                  <div>
                    <div class="d-flex align-items-center gap-2 mb-1">
                      <span class="small text-muted-museum fw-semibold">UL-${String(p.id).padStart(4, '0')}</span>
                      <span class="museum-badge ${p.isDeleted ? 'museum-badge-navy' : ''}" style="font-size:0.7rem;${p.isDeleted ? '' : 'background:#ECFDF3;color:#067647;border-color:#A6F4C5;'}">
                        ${p.isDeleted ? 'Archived' : 'Active'}
                      </span>
                    </div>
                    <a href="project.html?id=${encodeURIComponent(p.id)}" class="fw-bold link-underline-coral d-block">${Common.escapeHtml(p.title)}</a>
                    <div class="small text-muted-museum">
                      @${Common.escapeHtml(creator ? creator.username : 'unknown')} &middot; ${Common.escapeHtml(Common.categoryLabel(p.category))} &middot; ${Number(p.progress) || 0}% complete
                    </div>
                  </div>
                </div>
                <div class="d-flex align-items-center gap-2 align-self-end align-self-md-center">
                  <button type="button" class="btn btn-outline-navy btn-sm" data-toggle-archive="${p.id}">
                    ${p.isDeleted ? 'Restore' : 'Archive'}
                  </button>
                  <button type="button" class="btn btn-danger-soft btn-sm" data-hard-delete="${p.id}">
                    Delete
                  </button>
                </div>
              </div>`;
          }).join('')}
        </div>`
      : '<p class="small text-muted-museum mb-0">No matching projects found.</p>';

    // Users Table
    document.getElementById('admin-users-table').innerHTML = `
      <table class="table table-sm align-middle mb-0">
        <thead>
          <tr>
            <th>ID</th>
            <th>User</th>
            <th>Email</th>
            <th>Exhibits</th>
            <th>Bio</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => {
            const count = projects.filter(p => p.creatorId === u.id && !p.isDeleted).length;
            return `
              <tr>
                <td class="small text-muted-museum">#${u.id}</td>
                <td>
                  <a href="profile.html?u=${encodeURIComponent(u.username)}" class="fw-semibold link-underline-coral">${Common.escapeHtml(u.name)}</a>
                  <div class="small text-muted-museum">@${Common.escapeHtml(u.username)}</div>
                </td>
                <td class="small">${Common.escapeHtml(u.email)}</td>
                <td class="small">${count}</td>
                <td class="small text-muted-museum" style="max-width:280px;">${Common.escapeHtml(u.bio || '—')}</td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>`;

    // Comments Table
    document.getElementById('admin-comments-table').innerHTML = comments.length
      ? `
        <table class="table table-sm align-middle mb-0">
          <thead>
            <tr>
              <th>ID</th>
              <th>Author</th>
              <th>Project</th>
              <th>Comment</th>
              <th class="text-end">Action</th>
            </tr>
          </thead>
          <tbody>
            ${comments.map(c => {
              const author = users.find(u => u.id === c.authorId);
              const proj = projects.find(p => p.id === c.projectId);
              return `
                <tr>
                  <td class="small text-muted-museum">#${c.id}</td>
                  <td class="small">@${Common.escapeHtml(author ? author.username : 'unknown')}</td>
                  <td class="small">
                    <a href="project.html?id=${encodeURIComponent(c.projectId)}" class="link-underline-coral">${Common.escapeHtml(proj ? proj.title : `#${c.projectId}`)}</a>
                  </td>
                  <td class="small">${Common.escapeHtml(c.text)}</td>
                  <td class="text-end">
                    <button type="button" class="btn btn-danger-soft btn-sm py-1 px-2" data-del-comment="${c.id}">Delete</button>
                  </td>
                </tr>`;
            }).join('')}
          </tbody>
        </table>`
      : '<p class="small text-muted-museum mb-0">No comments in the database.</p>';

    bindTableEvents();
  }

  function bindTableEvents() {
    document.querySelectorAll('[data-toggle-archive]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.toggleArchive);
        const db = loadDb();
        const p = db.projects.find(x => x.id === id);
        if (!p) return;
        p.isDeleted = !p.isDeleted;
        saveDb(db);
        Common.toast(p.isDeleted ? 'Exhibit archived.' : 'Exhibit restored.', 'success');
        render();
      });
    });

    document.querySelectorAll('[data-hard-delete]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.hardDelete);
        const ok = await Common.confirm({
          title: 'Permanently delete project?',
          message: 'This removes the record completely from the local mock database.',
          confirmText: 'Delete Permanently',
          cancelText: 'Cancel',
          danger: true
        });
        if (!ok) return;
        const db = loadDb();
        db.projects = db.projects.filter(x => x.id !== id);
        db.comments = db.comments.filter(c => c.projectId !== id);
        saveDb(db);
        Common.toast('Project deleted.', 'success');
        render();
      });
    });

    document.querySelectorAll('[data-del-comment]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.delComment);
        const ok = await Common.confirm({
          title: 'Delete comment?',
          message: 'This comment will be removed.',
          confirmText: 'Delete',
          cancelText: 'Cancel',
          danger: true
        });
        if (!ok) return;
        const db = loadDb();
        db.comments = db.comments.filter(c => c.id !== id);
        saveDb(db);
        Common.toast('Comment deleted.', 'success');
        render();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('admin-login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('admin-user').value.trim();
      const p = document.getElementById('admin-pass').value;
      const errEl = document.getElementById('admin-login-error');
      if (u === ADMIN_USER && p === ADMIN_PASS) {
        errEl.classList.add('d-none');
        sessionStorage.setItem(ADMIN_AUTH_KEY, '1');
        Common.toast('Admin unlocked.', 'success');
        // Segmented tab active styling
    document.querySelectorAll('#admin-tabs [data-bs-toggle="pill"]').forEach(tab => {
      tab.addEventListener('shown.bs.tab', () => {
        document.querySelectorAll('#admin-tabs [data-bs-toggle="pill"]').forEach(t => {
          const isAct = t.classList.contains('active');
          t.classList.toggle('btn-navy', isAct);
          t.classList.toggle('btn-ghost', !isAct);
        });
      });
    });

    updateGate();
      } else {
        errEl.textContent = 'Invalid admin username or password.';
        errEl.classList.remove('d-none');
      }
    });

    document.getElementById('admin-logout-btn').addEventListener('click', () => {
      sessionStorage.removeItem(ADMIN_AUTH_KEY);
      // Segmented tab active styling
    document.querySelectorAll('#admin-tabs [data-bs-toggle="pill"]').forEach(tab => {
      tab.addEventListener('shown.bs.tab', () => {
        document.querySelectorAll('#admin-tabs [data-bs-toggle="pill"]').forEach(t => {
          const isAct = t.classList.contains('active');
          t.classList.toggle('btn-navy', isAct);
          t.classList.toggle('btn-ghost', !isAct);
        });
      });
    });

    updateGate();
    });

    document.getElementById('admin-project-search').addEventListener('input', render);
    document.getElementById('admin-refresh-btn').addEventListener('click', render);
    document.getElementById('admin-reset-btn').addEventListener('click', async () => {
      const ok = await Common.confirm({
        title: 'Reset all demo data?',
        message: 'Restores the 3 seed users, 12 projects, and 3 comments.',
        confirmText: 'Reset',
        cancelText: 'Cancel',
        danger: true
      });
      if (!ok) return;
      API.resetMockDb();
      Common.toast('Demo database reset.', 'success');
      render();
    });
    // Segmented tab active styling
    document.querySelectorAll('#admin-tabs [data-bs-toggle="pill"]').forEach(tab => {
      tab.addEventListener('shown.bs.tab', () => {
        document.querySelectorAll('#admin-tabs [data-bs-toggle="pill"]').forEach(t => {
          const isAct = t.classList.contains('active');
          t.classList.toggle('btn-navy', isAct);
          t.classList.toggle('btn-ghost', !isAct);
        });
      });
    });

    updateGate();
  });
})();
