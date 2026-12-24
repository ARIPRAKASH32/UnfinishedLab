(function () {
  'use strict';
  if (!Auth.requireAuth()) return;

  const root = document.getElementById('remix-root');
  const params = new URLSearchParams(window.location.search);
  const parentId = params.get('id');
  const defaultType = params.get('type') === 'continue' ? 'continue' : 'remix';

  async function init() {
    if (!parentId) {
      Common.renderError(root, { title: 'Missing exhibit', message: 'Choose an exhibit first to continue or remix it.' });
      return;
    }
    Common.renderLoading(root, { type: 'detail' });
    try {
      const parent = await API.getProject(parentId);
      const orig = parent.originalCreator || parent.creator;
      root.innerHTML = `
        <div class="glass-panel p-4 p-md-5 border" style="border-color:var(--color-border-strong)!important;">
          <span class="font-note">Building with permanent credit</span>
          <h1 class="h2 font-display mb-3">Continue or Remix</h1>

          <div class="reason-placard mb-4">
            <div class="small fw-semibold mb-1">Locked credit (cannot be edited or removed)</div>
            <div class="small">
              Original creator: <strong>@${Common.escapeHtml(orig?.username || 'unknown')}</strong><br>
              Direct parent: <strong>${Common.escapeHtml(parent.title)}</strong> (#${Common.escapeHtml(parent.id)})
            </div>
          </div>

          <div id="remix-alert" class="alert alert-danger d-none py-2 px-3 small" role="alert"></div>

          <form id="remix-form" novalidate>
            <div class="mb-3">
              <label for="remix-type" class="form-label small">How are you building on this?</label>
              <select id="remix-type" class="form-select">
                <option value="continue" ${defaultType === 'continue' ? 'selected' : ''}>Continue this project</option>
                <option value="remix" ${defaultType === 'remix' ? 'selected' : ''}>Remix into something new</option>
              </select>
            </div>
            <div class="mb-3">
              <label for="remix-title" class="form-label small">Title *</label>
              <input type="text" id="remix-title" class="form-control" value="${Common.escapeHtml(parent.title)} (${defaultType === 'continue' ? 'Continued' : 'Remix'})" required>
            </div>
            <div class="mb-3">
              <label for="remix-desc" class="form-label small">Description *</label>
              <textarea id="remix-desc" class="form-control" rows="3" placeholder="What did you add, change, or fix?" required></textarea>
            </div>
            <div class="row g-3 mb-3">
              <div class="col-sm-6">
                <label for="remix-category" class="form-label small">Category</label>
                <select id="remix-category" class="form-select">
                  ${['code', 'idea', 'drawing', 'other'].map(c => `<option value="${c}" ${parent.category === c ? 'selected' : ''}>${Common.categoryLabel(c)}</option>`).join('')}
                </select>
              </div>
              <div class="col-sm-6">
                <label for="remix-reason" class="form-label small">Reason Stopped</label>
                <select id="remix-reason" class="form-select">
                  ${Object.entries(Common.REASON_LABELS).map(([k, v]) => `<option value="${k}">${Common.escapeHtml(v)}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="mb-3">
              <label for="remix-story" class="form-label small">Why I stopped (placard story)</label>
              <textarea id="remix-story" class="form-control" rows="2"></textarea>
            </div>
            <div class="mb-3">
              <label for="remix-progress" class="form-label small">Progress: <strong id="remix-progress-val">50%</strong></label>
              <input type="range" id="remix-progress" class="form-range" min="0" max="100" value="50">
            </div>
            <div class="mb-3">
              <label for="remix-images" class="form-label small">Images (jpg/png/webp, max 4)</label>
              <input type="file" id="remix-images" class="form-control" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple>
            </div>
            <div class="form-check mb-4">
              <input type="checkbox" id="remix-allow" class="form-check-input" required>
              <label for="remix-allow" class="form-check-label small">I allow others to continue or remix this with credit.</label>
            </div>
            <button type="submit" class="btn btn-primary" id="remix-submit">Publish Remix</button>
            <a href="project.html?id=${encodeURIComponent(parent.id)}" class="btn btn-ghost ms-2">Cancel</a>
          </form>
        </div>
      `;

      const prog = document.getElementById('remix-progress');
      prog.addEventListener('input', () => {
        document.getElementById('remix-progress-val').textContent = `${prog.value}%`;
      });

      document.getElementById('remix-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const alertEl = document.getElementById('remix-alert');
        const submitBtn = document.getElementById('remix-submit');
        alertEl.classList.add('d-none');

        const title = document.getElementById('remix-title').value.trim();
        const desc = document.getElementById('remix-desc').value.trim();
        const allow = document.getElementById('remix-allow').checked;
        if (!title || !desc || !allow) {
          alertEl.textContent = 'Please fill title, description, and tick the remix credit permission.';
          alertEl.classList.remove('d-none');
          return;
        }

        const fd = new FormData();
        fd.append('remixType', document.getElementById('remix-type').value);
        fd.append('title', title);
        fd.append('description', desc);
        fd.append('category', document.getElementById('remix-category').value);
        fd.append('reason', document.getElementById('remix-reason').value);
        fd.append('reasonStory', document.getElementById('remix-story').value.trim());
        fd.append('progress', prog.value);
        fd.append('allowRemix', 'true');
        Array.from(document.getElementById('remix-images').files || []).slice(0, 4).forEach(f => fd.append('images', f));

        Common.setButtonLoading(submitBtn, true, 'Publishing...');
        try {
          const created = await API.remixProject(parent.id, fd);
          Common.toast('Published with credit intact!', 'success');
          window.location.href = `project.html?id=${encodeURIComponent(created.id)}`;
        } catch (err) {
          Common.setButtonLoading(submitBtn, false);
          alertEl.textContent = err.message || 'Could not publish remix.';
          alertEl.classList.remove('d-none');
        }
      });
    } catch (err) {
      Common.renderError(root, { title: 'Could not load exhibit', message: err.message || 'Please try again.' });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
