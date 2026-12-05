import { api } from '../api/client.js';
import { setAuth } from '../state/store.js';
import { showToast } from '../components/toast.js';
import { escapeHtml } from '../utils/format.js';

export function renderLoginView(container) {
  let mode = 'login';

  const draw = () => {
    container.innerHTML = `
      <div class="auth-shell">
        <div class="auth-showcase">
          <div class="brand-mark">
            <div class="brand-icon">SP</div>
            <div>
              <strong>StockPulse</strong>
              <span>Inventory Control Suite</span>
            </div>
          </div>
          <h1>Precision stock control for modern warehouses.</h1>
          <p>
            Track SKUs across categories, prevent stockouts with threshold alerts, and maintain an immutable
            audit trail for every stock-in and stock-out movement.
          </p>
          <div class="showcase-metrics">
            <div class="showcase-pill">
              <strong>Clean Architecture</strong>
              <span>ASP.NET Core 9 + CQRS + PostgreSQL</span>
            </div>
            <div class="showcase-pill">
              <strong>Role-Based Security</strong>
              <span>JWT Auth with Admin & Viewer roles</span>
            </div>
          </div>
        </div>

        <div class="auth-card-wrap">
          <div class="auth-card">
            <div class="auth-tabs">
              <button type="button" class="auth-tab ${mode === 'login' ? 'active' : ''}" data-mode="login">Sign In</button>
              <button type="button" class="auth-tab ${mode === 'register' ? 'active' : ''}" data-mode="register">Create Account</button>
            </div>

            <h2>${mode === 'login' ? 'Welcome back' : 'Create viewer account'}</h2>
            <p class="muted">${
              mode === 'login'
                ? 'Sign in with your account or use one of the demo workspaces below.'
                : 'New accounts receive read-only Viewer permissions for inventory browsing.'
            }</p>

            <form id="auth-form" class="stack-md">
              ${
                mode === 'register'
                  ? `
                  <label class="field">
                    <span>Full Name</span>
                    <input type="text" name="fullName" placeholder="e.g. Alex Morgan" required maxlength="100" />
                  </label>
                `
                  : ''
              }
              <label class="field">
                <span>Username</span>
                <input type="text" name="username" placeholder="Enter username" required autocomplete="username" />
              </label>
              <label class="field">
                <span>Password</span>
                <input type="password" name="password" placeholder="Enter password" required autocomplete="${
                  mode === 'login' ? 'current-password' : 'new-password'
                }" />
              </label>
              <div id="auth-error" class="form-error hidden"></div>
              <button type="submit" class="btn btn-primary btn-block" id="auth-submit">
                ${mode === 'login' ? 'Sign In to Workspace' : 'Create Account'}
              </button>
            </form>

            ${
              mode === 'login'
                ? `
                <div class="demo-box">
                  <span class="demo-title">Quick Demo Access</span>
                  <div class="demo-grid">
                    <button type="button" class="demo-btn" data-demo-user="admin" data-demo-pass="Admin123!">
                      <strong>Admin Demo</strong>
                      <span>Full CRUD &amp; Stock Ops</span>
                      <code>admin / Admin123!</code>
                    </button>
                    <button type="button" class="demo-btn" data-demo-user="user" data-demo-pass="User123!">
                      <strong>Viewer Demo</strong>
                      <span>Read-only Analytics</span>
                      <code>user / User123!</code>
                    </button>
                  </div>
                </div>
              `
                : ''
            }
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        mode = btn.dataset.mode;
        draw();
      });
    });

    const form = container.querySelector('#auth-form');
    const errorBox = container.querySelector('#auth-error');
    const submitBtn = container.querySelector('#auth-submit');

    const performAuth = async (username, password, fullName = '') => {
      errorBox.classList.add('hidden');
      submitBtn.disabled = true;
      submitBtn.textContent = mode === 'login' ? 'Signing in...' : 'Creating account...';

      try {
        const result =
          mode === 'login'
            ? await api.login(username, password)
            : await api.register(username, password, fullName);
        setAuth(result);
        showToast(`Signed in as ${escapeHtml(result.fullName || result.username)} (${result.role})`, 'success');
      } catch (err) {
        errorBox.textContent = err.message;
        errorBox.classList.remove('hidden');
        submitBtn.disabled = false;
        submitBtn.textContent = mode === 'login' ? 'Sign In to Workspace' : 'Create Account';
      }
    };

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const data = new FormData(form);
      performAuth(
        String(data.get('username') || '').trim(),
        String(data.get('password') || ''),
        String(data.get('fullName') || '').trim()
      );
    });

    container.querySelectorAll('[data-demo-user]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const username = btn.dataset.demoUser;
        const password = btn.dataset.demoPass;
        form.username.value = username;
        form.password.value = password;
        performAuth(username, password);
      });
    });
  };

  draw();
}
