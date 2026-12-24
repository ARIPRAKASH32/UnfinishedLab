/* ==========================================================================
   Half-Finished Projects Museum — Project / Exhibit Detail Page (project.js)
   Images, reason placard, progress, credit chain, lineage, like, comments,
   owner Edit/Delete & delete own comment with in-page confirmation modal.
   ========================================================================== */

(function () {
  'use strict';

  const root = document.getElementById('project-root');
  const params = new URLSearchParams(window.location.search);
  const projectId = params.get('id');

  function renderGallery(project) {
    const imgs = project.images || [];
    if (!imgs.length) {
      return `
        <div class="exhibit-card-placeholder border mb-4" style="border-color:var(--color-navy)!important;border-radius:var(--radius-md);aspect-ratio:16/9;">
          ${Common.ICONS.frame}
          <span class="font-note fs-4">${Common.escapeHtml(Common.categoryLabel(project.category))} Exhibit</span>
        </div>`;
    }
    if (imgs.length === 1) {
      return `
        <div class="border overflow-hidden mb-4 bg-dark" style="border-color:var(--color-border-strong)!important;border-radius:var(--radius-md);">
          <img src="${Common.escapeHtml(imgs[0])}" alt="${Common.escapeHtml(project.title)}" class="w-100 d-block" style="max-height:460px;object-fit:cover;" onerror="this.onerror=null;this.replaceWith(Object.assign(document.createElement('div'),{className:'exhibit-card-placeholder',style:'aspect-ratio:16/9;',innerHTML:'<span class=&quot;h5 fw-semibold px-3 mb-0&quot;>'+this.alt.replace(/[<>&]/g,'')+'</span>'}));">
        </div>`;
    }
    return `
      <div class="row g-2 mb-4">
        ${imgs.map((src, i) => `
          <div class="col-12 ${imgs.length > 1 ? 'col-sm-6' : ''}">
            <div class="border overflow-hidden bg-white h-100" style="border-color:var(--color-navy)!important;border-radius:var(--radius-md);">
              <img src="${Common.escapeHtml(src)}" alt="${Common.escapeHtml(project.title)} image ${i + 1}" class="w-100 h-100 d-block" style="max-height:320px;object-fit:cover;">
            </div>
          </div>`).join('')}
      </div>`;
  }

  function renderCreditBanner(project, lineage) {
    if (!project.parentId && (!project.originalCreator || (project.creator && project.originalCreator.id === project.creator.id))) {
      return '';
    }
    const orig = project.originalCreator;
    const parent = lineage ? lineage.parent : null;
    const parentLabel = parent
      ? (parent.isDeleted
          ? `<span>[Archived Exhibit #${Common.escapeHtml(parent.id)}]</span>`
          : `<a href="project.html?id=${encodeURIComponent(parent.id)}" class="link-underline-coral fw-semibold">${Common.escapeHtml(parent.title)}</a>`)
      : '';

    return `
      <div class="p-3 mb-4 border bg-white" style="border-color:var(--color-navy)!important;border-left:5px solid var(--color-navy)!important;border-radius:var(--radius-sm);">
        <div class="small fw-semibold mb-1">
          ${project.remixType === 'continue' ? 'Continuation' : 'Remix'} with permanent credit
        </div>
        <div class="small text-muted-museum d-flex flex-wrap gap-x-3 gap-y-1">
          ${orig ? `<span>Original creator: <a href="profile.html?u=${encodeURIComponent(orig.username)}" class="link-underline-coral fw-semibold">@${Common.escapeHtml(orig.username)}</a></span>` : ''}
          ${parent ? `<span class="ms-sm-3">Direct parent: ${parentLabel}</span>` : ''}
        </div>
      </div>`;
  }

  function renderLineage(lineage, currentId) {
    const items = (lineage && lineage.items) || [];
    if (items.length <= 1) return '';

    return `
      <section class="bg-white border p-4 mt-4" style="border-color:var(--color-navy)!important;border-radius:var(--radius-md);box-shadow:var(--shadow-sm);" aria-label="Exhibit lineage">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h2 class="h5 mb-0">Lineage Tree</h2>
          <span class="font-note">Credit never breaks</span>
        </div>
        <div class="d-flex flex-column gap-2">
          ${items.map((item, idx) => {
            const isCurrent = item.id === currentId;
            const roleLabel = idx === 0
              ? 'Original'
              : (item.remixType === 'continue' ? 'Continued' : 'Remix');
            const badgeClass = isCurrent ? 'museum-badge-coral' : (idx === 0 ? 'museum-badge-navy' : '');
            const titleHtml = item.isDeleted
              ? `<span class="text-muted-museum fst-italic">[Archived Exhibit #${Common.escapeHtml(item.id)}]</span>`
              : `<a href="project.html?id=${encodeURIComponent(item.id)}" class="link-underline-coral fw-semibold">${Common.escapeHtml(item.title)}</a>`;
            const byline = item.creator
              ? `by <a href="profile.html?u=${encodeURIComponent(item.creator.username)}" class="link-underline-coral">@${Common.escapeHtml(item.creator.username)}</a>`
              : '';
            return `
              <div class="d-flex align-items-start gap-3 p-2 rounded" style="${isCurrent ? 'background:var(--color-muted);border:1.5px solid var(--color-navy);' : 'border:1px solid var(--color-border);'} ${idx > 0 ? `margin-left:${Math.min(idx, 3) * 16}px;` : ''}">
                <span class="museum-badge ${badgeClass}">${Common.escapeHtml(roleLabel)}</span>
                <div class="small flex-grow-1">
                  <div>${titleHtml} ${isCurrent ? '<span class="fw-semibold">(Viewing)</span>' : ''}</div>
                  <div class="text-muted-museum">${byline}${item.parentId ? ` &middot; from #${Common.escapeHtml(item.parentId)}` : ''}</div>
                </div>
              </div>`;
          }).join('')}
        </div>
      </section>`;
  }

  function renderCommentsSection(comments, me) {
    const listHtml = comments.length
      ? comments.map(c => {
          const isAuthor = me && c.author && c.author.id === me.id;
          return `
            <div class="border p-3 bg-white" style="border-color:var(--color-border)!important;border-radius:var(--radius-sm);" data-comment-id="${Common.escapeHtml(c.id)}">
              <div class="d-flex justify-content-between align-items-start gap-2 mb-1">
                <div class="d-flex align-items-center gap-2 small">
                  <img src="${Common.escapeHtml(c.author?.avatarUrl || '')}" alt="" class="nav-avatar">
                  <a href="profile.html?u=${encodeURIComponent(c.author?.username || '')}" class="fw-semibold link-underline-coral">@${Common.escapeHtml(c.author?.username || 'unknown')}</a>
                  <span class="text-muted-museum">&middot; ${Common.escapeHtml(Common.formatDate(c.createdAt))}</span>
                </div>
                ${isAuthor ? `<button type="button" class="btn btn-ghost btn-sm py-0 px-2 text-danger" data-delete-comment="${Common.escapeHtml(c.id)}">Delete</button>` : ''}
              </div>
              <p class="mb-0 small">${Common.escapeHtml(c.text)}</p>
            </div>`;
        }).join('')
      : `<p class="small text-muted-museum mb-0">No notes left on this exhibit yet. Start the conversation!</p>`;

    const formHtml = me
      ? `
        <form id="comment-form" class="mb-4">
          <label for="comment-text" class="form-label small fw-semibold">Leave a note</label>
          <textarea id="comment-text" class="form-control mb-2" rows="3" placeholder="Share feedback, encouragement, or a remix idea..." required></textarea>
          <div class="invalid-feedback mb-2" id="comment-error"></div>
          <button type="submit" class="btn btn-navy btn-sm" id="comment-submit">Post Comment</button>
        </form>`
      : `
        <div class="p-3 mb-4 border" style="background:var(--color-muted);border-color:var(--color-border)!important;border-radius:var(--radius-sm);">
          <p class="small mb-0">
            <a href="login.html" id="comment-login-link" class="fw-semibold link-underline-coral">Sign in</a> to leave a comment on this exhibit.
          </p>
        </div>`;

    return `
      <section class="mt-5" aria-label="Comments">
        <h2 class="h4 mb-3">Comments (<span id="comment-count">${comments.length}</span>)</h2>
        ${formHtml}
        <div id="comments-list" class="d-flex flex-column gap-2">${listHtml}</div>
      </section>`;
  }

  async function loadProject() {
    if (!projectId) {
      Common.renderError(root, {
        title: 'No exhibit selected',
        message: 'Choose an exhibit from the Explore gallery to view its details.'
      });
      return;
    }

    Common.renderLoading(root, { type: 'detail' });
    try {
      const [project, lineage, comments] = await Promise.all([
        API.getProject(projectId),
        API.getLineage(projectId),
        API.getComments(projectId)
      ]);

      document.title = `${project.title} — UnfinishedLab`;
      const me = Auth.getUser();
      const isOwner = Boolean(me && project.creator && project.creator.id === me.id && !project.isDeleted);

      const tagsHtml = (project.tags || []).map(t =>
        `<a href="explore.html?search=${encodeURIComponent(t)}" class="museum-badge">#${Common.escapeHtml(t)}</a>`
      ).join('');

      const ownerControls = isOwner ? `
        <div class="d-flex flex-wrap gap-2 mt-3 pt-3 border-top" style="border-color:var(--color-border)!important;">
          <a href="edit.html?id=${encodeURIComponent(project.id)}" class="btn btn-outline-navy btn-sm">Edit Exhibit</a>
          <button type="button" class="btn btn-danger-soft btn-sm" id="delete-project-btn">Delete Exhibit</button>
        </div>` : '';

      const actionButtons = project.isDeleted ? '' : `
        <div class="d-flex flex-wrap align-items-center gap-2 mt-3">
          <button type="button" class="btn-like ${project.likedByMe ? 'is-liked' : ''}" id="like-btn" aria-pressed="${project.likedByMe ? 'true' : 'false'}">
            ${Common.ICONS.heart}
            <span id="like-count">${Number(project.likeCount) || 0}</span>
          </button>
          <a href="remix.html?id=${encodeURIComponent(project.id)}&type=continue" class="btn btn-primary btn-sm">Continue this</a>
          <a href="remix.html?id=${encodeURIComponent(project.id)}&type=remix" class="btn btn-outline-navy btn-sm">Remix this</a>
        </div>`;

      root.innerHTML = `
        <div class="row g-4 g-lg-5">
          <div class="col-lg-8">
            ${renderCreditBanner(project, lineage)}
            ${renderGallery(project)}

            <div class="d-flex flex-wrap gap-2 mb-2">
              <span class="museum-badge">${Common.escapeHtml(Common.categoryLabel(project.category))}</span>
              <span class="museum-badge">${Common.escapeHtml(Common.reasonLabel(project.reason))}</span>
              ${project.isDeleted ? '<span class="museum-badge museum-badge-navy">Archived</span>' : ''}
            </div>

            <h1 class="h1 mb-2">${Common.escapeHtml(project.title)}</h1>
            <p class="lead text-muted-museum mb-4">${Common.escapeHtml(project.description)}</p>

            ${project.isDeleted ? '' : `
              <div class="reason-placard mb-4">
                <div class="reason-placard-label">Why I stopped &mdash; ${Common.escapeHtml(Common.reasonLabel(project.reason))}</div>
                <p class="mb-0">${Common.escapeHtml(project.reasonStory || 'No story shared yet.')}</p>
              </div>`}

            ${project.link ? `
              <p class="small mb-3">
                <span class="text-muted-museum">Reference link:</span>
                <a href="${Common.escapeHtml(project.link)}" target="_blank" rel="noopener noreferrer" class="link-underline-coral fw-semibold">${Common.escapeHtml(project.link)}</a>
              </p>` : ''}

            ${tagsHtml ? `<div class="d-flex flex-wrap gap-2 mb-4">${tagsHtml}</div>` : ''}

            ${renderLineage(lineage, project.id)}
            ${renderCommentsSection(comments, me)}
          </div>

          <aside class="col-lg-4">
            <div class="bg-white border p-4 position-sticky" style="top:84px;border-color:var(--color-navy)!important;border-radius:var(--radius-md);box-shadow:var(--shadow-sm);">
              <h2 class="h6 text-muted-museum text-uppercase mb-3" style="letter-spacing:0.06em;font-family:var(--font-body);">Exhibit Placard</h2>

              ${project.creator ? `
                <div class="d-flex align-items-center gap-2 mb-3">
                  <img src="${Common.escapeHtml(project.creator.avatarUrl)}" alt="" class="nav-avatar" style="width:40px;height:40px;">
                  <div>
                    <a href="profile.html?u=${encodeURIComponent(project.creator.username)}" class="fw-semibold link-underline-coral d-block">${Common.escapeHtml(project.creator.name)}</a>
                    <span class="small text-muted-museum">@${Common.escapeHtml(project.creator.username)}</span>
                  </div>
                </div>` : ''}

              <div class="small text-muted-museum mb-3">
                Posted ${Common.escapeHtml(Common.formatDate(project.createdAt))}
              </div>

              <div class="mb-3">
                <div class="d-flex justify-content-between small mb-1">
                  <span class="text-muted-museum">Completion</span>
                  <span class="fw-semibold">${Number(project.progress) || 0}%</span>
                </div>
                <div class="museum-progress" role="progressbar" aria-valuenow="${Number(project.progress) || 0}" aria-valuemin="0" aria-valuemax="100">
                  <div class="museum-progress-bar" style="width:${Number(project.progress) || 0}%"></div>
                </div>
              </div>

              <div class="d-flex gap-3 small text-muted-museum mb-2">
                <span>${Common.ICONS.remix} ${Number(project.remixCount) || 0} remixes</span>
                <span>${Common.ICONS.comment} ${comments.length} comments</span>
              </div>

              ${actionButtons}
              ${ownerControls}
            </div>
          </aside>
        </div>
      `;

      bindEvents(project, me);
    } catch (err) {
      Common.renderError(root, {
        title: err.status === 404 ? 'Exhibit not found' : 'Could not load exhibit',
        message: err.message || 'Please try again.',
        onRetry: err.status === 404 ? null : loadProject
      });
    }
  }

  function bindEvents(project, me) {
    const loginLink = document.getElementById('comment-login-link');
    if (loginLink) {
      loginLink.addEventListener('click', () => Auth.saveReturnUrl());
    }

    const likeBtn = document.getElementById('like-btn');
    if (likeBtn) {
      likeBtn.addEventListener('click', async () => {
        if (!Auth.isLoggedIn()) {
          Auth.saveReturnUrl();
          Common.toast('Sign in to like exhibits.', 'info');
          window.location.href = 'login.html';
          return;
        }
        try {
          const res = await API.toggleLike(project.id);
          likeBtn.classList.toggle('is-liked', res.liked);
          likeBtn.setAttribute('aria-pressed', res.liked ? 'true' : 'false');
          document.getElementById('like-count').textContent = String(res.likeCount);
        } catch (err) {
          Common.toast(err.message || 'Could not update like.', 'error');
        }
      });
    }

    const delProjBtn = document.getElementById('delete-project-btn');
    if (delProjBtn) {
      delProjBtn.addEventListener('click', async () => {
        const ok = await Common.confirm({
          title: 'Delete this exhibit?',
          message: 'It will be archived (soft deleted) so any remixes keep their credit chain intact.',
          confirmText: 'Archive Exhibit',
          cancelText: 'Keep it',
          danger: true
        });
        if (!ok) return;
        Common.setButtonLoading(delProjBtn, true, 'Archiving...');
        try {
          await API.deleteProject(project.id);
          Common.toast('Exhibit archived. Credit chain preserved.', 'success');
          loadProject();
        } catch (err) {
          Common.setButtonLoading(delProjBtn, false);
          Common.toast(err.message || 'Could not delete exhibit.', 'error');
        }
      });
    }

    const commentForm = document.getElementById('comment-form');
    if (commentForm) {
      commentForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const textarea = document.getElementById('comment-text');
        const submitBtn = document.getElementById('comment-submit');
        const text = textarea.value.trim();
        if (!text) {
          textarea.classList.add('is-invalid');
          document.getElementById('comment-error').textContent = 'Please write a comment.';
          return;
        }
        textarea.classList.remove('is-invalid');
        Common.setButtonLoading(submitBtn, true, 'Posting...');
        try {
          await API.addComment(project.id, text);
          Common.toast('Comment posted.', 'success');
          loadProject();
        } catch (err) {
          Common.setButtonLoading(submitBtn, false);
          Common.toast(err.message || 'Could not post comment.', 'error');
        }
      });
    }

    root.querySelectorAll('[data-delete-comment]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const commentId = btn.dataset.deleteComment;
        const ok = await Common.confirm({
          title: 'Delete comment?',
          message: 'This comment will be permanently removed.',
          confirmText: 'Delete',
          cancelText: 'Cancel',
          danger: true
        });
        if (!ok) return;
        try {
          await API.deleteComment(commentId);
          Common.toast('Comment deleted.', 'success');
          loadProject();
        } catch (err) {
          Common.toast(err.message || 'Could not delete comment.', 'error');
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', loadProject);
})();
