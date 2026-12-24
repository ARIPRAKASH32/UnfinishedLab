/* ==========================================================================
   UnfinishedLab — Sign In Page (login.js)
   ========================================================================== */

(function () {
  'use strict';

  const form = document.getElementById('login-form');
  const emailEl = document.getElementById('login-email');
  const passwordEl = document.getElementById('login-password');
  const alertEl = document.getElementById('login-alert');
  const submitBtn = document.getElementById('login-submit');

  function showError(msg) {
    alertEl.textContent = msg;
    alertEl.classList.remove('d-none');
  }

  function clearError() {
    alertEl.classList.add('d-none');
    alertEl.textContent = '';
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearError();

    const email = emailEl.value.trim();
    const password = passwordEl.value;

    // Allow direct admin sign-in from login.html
    if ((email === 'admin' || email === 'admin@unfinishedlab.local') && password === 'admin123') {
      sessionStorage.setItem('unfinishedlab_admin_ok', '1');
      Common.toast('Admin unlocked!', 'success');
      window.location.href = 'admin.html';
      return;
    }

    let valid = true;
    emailEl.classList.toggle('is-invalid', !email || !email.includes('@'));
    if (!email || !email.includes('@')) valid = false;

    passwordEl.classList.toggle('is-invalid', !password);
    if (!password) valid = false;

    if (!valid) return;

    Common.setButtonLoading(submitBtn, true, 'Signing in...');
    try {
      const { token, user } = await API.login({ email, password });
      Auth.setSession(token, user);
      Common.toast(`Welcome back, ${user.name}!`, 'success');
      window.location.href = Auth.consumeReturnUrl('index.html');
    } catch (err) {
      Common.setButtonLoading(submitBtn, false);
      showError(err.message || 'Invalid email or password.');
    }
  });
})();
