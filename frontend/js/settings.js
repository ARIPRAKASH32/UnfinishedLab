(function () {
  'use strict';
  if (!Auth.requireAuth()) return;

  const user = Auth.getUser();
  const nameEl = document.getElementById('set-name');
  const bioEl = document.getElementById('set-bio');
  const avatarEl = document.getElementById('set-avatar');
  const alertEl = document.getElementById('settings-alert');
  const submitBtn = document.getElementById('settings-submit');

  if (user) {
    nameEl.value = user.name || '';
    bioEl.value = user.bio || '';
    avatarEl.value = user.avatarUrl && user.avatarUrl.startsWith('http') ? user.avatarUrl : '';
  }

  document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    alertEl.classList.add('d-none');
    Common.setButtonLoading(submitBtn, true, 'Saving...');
    try {
      const updated = await API.updateMe({
        name: nameEl.value.trim(),
        bio: bioEl.value.trim(),
        avatarUrl: avatarEl.value.trim() || undefined
      });
      Auth.updateUser(updated);
      Common.toast('Profile updated!', 'success');
    } catch (err) {
      alertEl.textContent = err.message || 'Could not update profile.';
      alertEl.classList.remove('d-none');
    } finally {
      Common.setButtonLoading(submitBtn, false);
    }
  });
})();
