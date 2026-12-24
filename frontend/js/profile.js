(function () {
  'use strict';

  const root = document.getElementById('profile-root');
  const params = new URLSearchParams(window.location.search);
  const me = Auth.getUser();
  const username = params.get('u') || (me && me.username) || '';

  async function loadProfile() {
    if (!username) {
      Common.renderEmpty(root, {
        title: 'No profile selected',
        message: 'Sign in or click a creator name on any exhibit.',
        actionLabel: 'Explore Exhibits',
        actionHref: 'explore.html'
      });
      return;
    }

    Common.renderLoading(root, { count: 3, type: 'cards' });
    try {
      const { user, projects } = await API.getUserProfile(username);
      document.title = `@${user.username} — UnfinishedLab`;
      const isMe = Boolean(me && me.id === user.id);

      const grid = projects.length
        ? `${Common.renderCarousel(projects)}<div class="row g-4">${projects.map(p => `<div class="col-12 col-sm-6 col-lg-4">${Common.renderExhibitCard(p)}</div>`).join('')}</div>`
        : `<div class="museum-state-box"><h3 class="h5 mb-2">No exhibits yet</h3><p class="text-muted-museum mb-0">${isMe ? 'Post your first unfinished project to get started.' : 'This creator has not posted any active exhibits yet.'}</p>${isMe ? '<a href="post.html" class="btn btn-primary btn-sm mt-3">Post a project</a>' : ''}</div>`;

      root.innerHTML = `
        <div class="glass-panel p-4 p-md-5 border mb-5" style="border-color:var(--color-border-strong)!important;">
          <div class="d-flex flex-column flex-sm-row align-items-sm-center gap-3">
            <img src="${Common.escapeHtml(user.avatarUrl)}" alt="${Common.escapeHtml(user.name)}" class="rounded-circle" width="76" height="76" style="object-fit:cover;border:2px solid var(--color-coral);">
            <div class="flex-grow-1">
              <h1 class="h2 font-display mb-0">${Common.escapeHtml(user.name)}</h1>
              <div class="small text-muted-museum mb-2">@${Common.escapeHtml(user.username)} &middot; ${projects.length} exhibit${projects.length === 1 ? '' : 's'}</div>
              <p class="mb-0 small">${Common.escapeHtml(user.bio || 'No bio added yet.')}</p>
            </div>
            ${isMe ? '<a href="settings.html" class="btn btn-outline-navy btn-sm align-self-start">Edit Settings</a>' : ''}
          </div>
        </div>
        <h2 class="h4 font-display mb-4">Exhibits by @${Common.escapeHtml(user.username)}</h2>
        ${grid}
      `;
    } catch (err) {
      Common.renderError(root, {
        title: 'Profile not found',
        message: err.message || 'Could not load this creator profile.',
        onRetry: loadProfile
      });
    }
  }

  document.addEventListener('DOMContentLoaded', loadProfile);
})();
