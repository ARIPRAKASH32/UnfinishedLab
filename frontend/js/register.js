/* ==========================================================================
   UnfinishedLab — Register Page (register.js)
   ========================================================================== */

(function () {
  'use strict';

  const form = document.getElementById('register-form');
  const nameEl = document.getElementById('reg-name');
  const usernameEl = document.getElementById('reg-username');
  const emailEl = document.getElementById('reg-email');
  const passwordEl = document.getElementById('reg-password');
  const alertEl = document.getElementById('register-alert');
  const submitBtn = document.getElementById('register-submit');

  const inputMap = { name: nameEl, username: usernameEl, email: emailEl, password: passwordEl };

  function clearErrors() {
    alertEl.classList.add('d-none');
    alertEl.textContent = '';
    Object.values(inputMap).forEach(el => el.classList.remove('is-invalid'));
  }

  function showFieldErrors(fields = {}) {
    Object.entries(fields).forEach(([k, msg]) => {
      const el = inputMap[k];
      if (!el) return;
      el.classList.add('is-invalid');
      const fb = document.querySelector(`[data-field="${k}"]`);
      if (fb) fb.textContent = msg;
    });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const payload = {
      name: nameEl.value.trim(),
      username: usernameEl.value.trim(),
      email: emailEl.value.trim(),
      password: passwordEl.value
    };

    const fields = {};
    if (!payload.name) fields.name = 'Name is required.';
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(payload.username)) {
      fields.username = 'Username must be 3-24 letters, numbers, or underscores.';
    }
    if (!payload.email || !payload.email.includes('@')) fields.email = 'Valid email is required.';
    if (!payload.password || payload.password.length < 6) {
      fields.password = 'Password must be at least 6 characters.';
    }

    if (Object.keys(fields).length) {
      showFieldErrors(fields);
      return;
    }

    Common.setButtonLoading(submitBtn, true, 'Creating account...');
    try {
      const { token, user } = await API.register(payload);
      Auth.setSession(token, user);
      Common.toast(`Welcome to UnfinishedLab, ${user.name}!`, 'success');
      window.location.href = Auth.consumeReturnUrl('index.html');
    } catch (err) {
      Common.setButtonLoading(submitBtn, false);
      if (err.fields && Object.keys(err.fields).length) {
        showFieldErrors(err.fields);
      } else {
        alertEl.textContent = err.message || 'Could not create account.';
        alertEl.classList.remove('d-none');
      }
    }
  });
})();
