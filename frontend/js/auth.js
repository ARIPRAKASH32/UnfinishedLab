/* ==========================================================================
   Half-Finished Projects Museum — Auth Helpers
   Manages token & user state in localStorage + redirect-back flow.
   ========================================================================== */

(function (global) {
  'use strict';

  const TOKEN_KEY = 'hfpm_token';
  const USER_KEY = 'hfpm_user';
  const RETURN_KEY = 'hfpm_return_to';

  const Auth = {
    getToken() {
      try {
        return localStorage.getItem(TOKEN_KEY) || null;
      } catch {
        return null;
      }
    },

    getUser() {
      try {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    },

    isLoggedIn() {
      return Boolean(this.getToken() && this.getUser());
    },

    setSession(token, user) {
      try {
        if (token) localStorage.setItem(TOKEN_KEY, token);
        if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      } catch {
        // Ignore storage quota errors
      }
      global.dispatchEvent(new CustomEvent('hfpm:auth-changed', { detail: { user } }));
    },

    updateUser(user) {
      try {
        if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
      } catch {
        // Ignore storage quota errors
      }
      global.dispatchEvent(new CustomEvent('hfpm:auth-changed', { detail: { user } }));
    },

    clearSession() {
      try {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
      } catch {
        // Ignore
      }
      global.dispatchEvent(new CustomEvent('hfpm:auth-changed', { detail: { user: null } }));
    },

    saveReturnUrl(url) {
      const target = url || (window.location.pathname + window.location.search);
      try {
        if (!target.endsWith('login.html') && !target.endsWith('register.html')) {
          sessionStorage.setItem(RETURN_KEY, target);
        }
      } catch {
        // Ignore
      }
    },

    consumeReturnUrl(fallback = 'index.html') {
      try {
        const url = sessionStorage.getItem(RETURN_KEY);
        sessionStorage.removeItem(RETURN_KEY);
        return url || fallback;
      } catch {
        return fallback;
      }
    },

    requireAuth() {
      if (!this.isLoggedIn()) {
        this.saveReturnUrl();
        window.location.href = 'login.html';
        return false;
      }
      return true;
    },

    logout(redirectTo = 'index.html') {
      this.clearSession();
      if (redirectTo) {
        window.location.href = redirectTo;
      }
    }
  };

  global.Auth = Auth;
})(window);
