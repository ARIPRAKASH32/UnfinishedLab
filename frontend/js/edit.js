(function () {
  'use strict';
  if (!Auth.requireAuth()) return;

  const root = document.getElementById('edit-root');
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('id');

  async function init() {
    if (!projectId) {
      Common.renderError(root, { title: 'No exhibit specified', message: 'Open an exhibit you own and click Edit.' });
      return;
    }
    Common.renderLoading(root, { type: 'detail' });
    try {
      const p = await API.getProject(projectId);
      const me = Auth.getUser();
      if (!me || !p.creator || p.creator.id !== me.id) {
        Common.renderError(root, { title: 'Permission denied', message: 'Only the owner can edit this exhibit.' });
        return;
      }

      root.innerHTML = `
        <div class="glass-panel p-4 p-md-5 border" style="border-color:var(--color-border-strong)!important;">
          <h1 class="h2 font-display mb-3">Edit Exhibit</h1>
          <div id="edit-alert" class="alert alert-danger d-none py-2 px-3 small" role="alert"></div>
          <form id="edit-form">
            <div class="mb-3">
              <label for="edit-title" class="form-label small">Title</label>
              <input type="text" id="edit-title" class="form-control" value="${Common.escapeHtml(p.title)}" required>
            </div>
            <div class="mb-3">
              <label for="edit-desc" class="form-label small">Description</label>
              <textarea id="edit-desc" class="form-control" rows="3" required>${Common.escapeHtml(p.description)}</textarea>
            </div>
            <div class="row g-3 mb-3">
              <div class="col-sm-6">
                <label for="edit-category" class="form-label small">Category</label>
                <select id="edit-category" class="form-select">
                  ${['code', 'idea', 'drawing', 'other'].map(c => `<option value="${c}" ${p.category === c ? 'selected' : ''}>${Common.categoryLabel(c)}</option>`).join('')}
                </select>
              </div>
              <div class="col-sm-6">
                <label for="edit-reason" class="form-label small">Reason Stopped</label>
                <select id="edit-reason" class="form-select">
                  ${Object.entries(Common.REASON_LABELS).map(([k, v]) => `<option value="${k}" ${p.reason === k ? 'selected' : ''}>${Common.escapeHtml(v)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="mb-3">
              <label for="edit-story" class="form-label small">Why I stopped</label>
              <textarea id="edit-story" class="form-control" rows="2">${Common.escapeHtml(p.reasonStory)}</textarea>
            </div>
            <div class="mb-3">
              <label for="edit-progress" class="form-label small">Progress: <strong id="edit-progress-val">${Number(p.progress) || 0}%</strong></label>
              <input type="range" id="edit-progress" class="form-range" min="0" max="100" value="${Number(p.progress) || 0}">
            </div>
            <div class="mb-3">
              <label for="edit-link" class="form-label small">Reference Link</label>
              <input type="url" id="edit-link" class="form-control" value="${Common.escapeHtml(p.link || '')}">
            </div>
            <div class="mb-4">
              <label for="edit-tags" class="form-label small">Tags (comma separated)</label>
              <input type="text" id="edit-tags" class="form-control" value="${Common.escapeHtml((p.tags || []).join(', '))}">
            </div>
            <button type="submit" class="btn btn-primary" id="edit-submit">Save Changes</button>
            <a href="project.html?id=${encodeURIComponent(p.id)}" class="btn btn-ghost ms-2">Cancel</a>
          </form>
        </div>
      `;

      const prog = document.getElementById('edit-progress');
      prog.addEventListener('input', () => {
        document.getElementById('edit-progress-val').textContent = `${prog.value}%`;
      });

      document.getElementById('edit-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('edit-submit');
        Common.setButtonLoading(btn, true, 'Saving...');
        try {
          await API.updateProject(p.id, {
            title: document.getElementById('edit-title').value.trim(),
            description: document.getElementById('edit-desc').value.trim(),
            category: document.getElementById('edit-category').value,
            reason: document.getElementById('edit-reason').value,
            reasonStory: document.getElementById('edit-story').value.trim(),
            progress: Number(prog.value),
            link: document.getElementById('edit-link').value.trim(),
            tags: document.getElementById('edit-tags').value.trim()
          });
          Common.toast('Changes saved.', 'success');
          window.location.href = `project.html?id=${encodeURIComponent(p.id)}`;
        } catch (err) {
          Common.setButtonLoading(btn, false);
          const alertEl = document.getElementById('edit-alert');
          alertEl.textContent = err.message || 'Could not save changes.';
          alertEl.classList.remove('d-none');
        }
      });
    } catch (err) {
      Common.renderError(root, { title: 'Could not load exhibit', message: err.message });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
