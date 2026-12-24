(function () {
  'use strict';
  if (!Auth.requireAuth()) return;

  const form = document.getElementById('post-form');
  const progressEl = document.getElementById('post-progress');
  const progressVal = document.getElementById('post-progress-val');
  const alertEl = document.getElementById('post-alert');
  const submitBtn = document.getElementById('post-submit');

  progressEl.addEventListener('input', () => {
    progressVal.textContent = `${progressEl.value}%`;
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    alertEl.classList.add('d-none');

    const title = document.getElementById('post-title');
    const desc = document.getElementById('post-desc');
    const allow = document.getElementById('post-allow-remix');
    const files = Array.from(document.getElementById('post-images').files || []);

    let ok = true;
    title.classList.toggle('is-invalid', !title.value.trim());
    if (!title.value.trim()) ok = false;
    desc.classList.toggle('is-invalid', !desc.value.trim());
    if (!desc.value.trim()) ok = false;
    allow.classList.toggle('is-invalid', !allow.checked);
    if (!allow.checked) ok = false;
    if (files.length > 4) {
      alertEl.textContent = 'You can upload up to 4 images.';
      alertEl.classList.remove('d-none');
      ok = false;
    }
    if (!ok) return;

    const fd = new FormData();
    fd.append('title', title.value.trim());
    fd.append('description', desc.value.trim());
    fd.append('category', document.getElementById('post-category').value);
    fd.append('reason', document.getElementById('post-reason').value);
    fd.append('reasonStory', document.getElementById('post-story').value.trim());
    fd.append('progress', progressEl.value);
    fd.append('link', document.getElementById('post-link').value.trim());
    fd.append('tags', document.getElementById('post-tags').value.trim());
    fd.append('allowRemix', 'true');
    files.slice(0, 4).forEach(f => fd.append('images', f));

    Common.setButtonLoading(submitBtn, true, 'Posting...');
    try {
      const created = await API.createProject(fd);
      Common.toast('Project posted to UnfinishedLab!', 'success');
      window.location.href = `project.html?id=${encodeURIComponent(created.id)}`;
    } catch (err) {
      Common.setButtonLoading(submitBtn, false);
      alertEl.textContent = err.message || 'Could not post project.';
      alertEl.classList.remove('d-none');
    }
  });
})();
