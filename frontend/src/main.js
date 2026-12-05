import { onUnauthorized } from './api/client.js';
import { getState, setAuth, subscribe, toggleTheme, updateState } from './state/store.js';
import { showToast } from './components/toast.js';
import { renderLoginView } from './views/loginView.js';
import { renderDashboardView } from './views/dashboardView.js';
import { renderProductsView } from './views/productsView.js';
import { renderCategoriesView } from './views/categoriesView.js';
import { renderTransactionsView } from './views/transactionsView.js';
import { escapeHtml } from './utils/format.js';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Overview', icon: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z' },
  { id: 'products', label: 'Products', icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10' },
  { id: 'categories', label: 'Categories', icon: 'M4 6h16M4 12h16M4 18h10' },
  { id: 'transactions', label: 'Audit Log', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2' }
];

onUnauthorized(() => {
  setAuth(null);
  showToast('Your session expired. Please sign in again.', 'warning');
});

const appRoot = document.getElementById('app');
document.documentElement.setAttribute('data-theme', getState().theme);

let lastAuthToken = null;
let lastActiveTab = null;

function renderApp() {
  const state = getState();

  if (!state.auth) {
    lastAuthToken = null;
    lastActiveTab = null;
    renderLoginView(appRoot);
    return;
  }

  const shellMissing = !appRoot.querySelector('.app-shell');
  const authChanged = lastAuthToken !== state.auth.token;
  const tabChanged = lastActiveTab !== state.activeTab;

  if (shellMissing || authChanged) {
    lastAuthToken = state.auth.token;
    buildShell(state);
    renderActiveView(state.activeTab);
    lastActiveTab = state.activeTab;
    return;
  }

  if (tabChanged) {
    lastActiveTab = state.activeTab;
    updateNavHighlight(state.activeTab);
    renderActiveView(state.activeTab);
  }
}

function buildShell(state) {
  const initials = (state.auth.fullName || state.auth.username || 'U')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  appRoot.innerHTML = `
    <div class="app-shell">
      <aside class="sidebar">
        <div class="sidebar-brand">
          <div class="brand-icon">SP</div>
          <div>
            <strong>StockPulse</strong>
            <span>Inventory OS</span>
          </div>
        </div>

        <nav class="sidebar-nav" aria-label="Main navigation">
          ${NAV_ITEMS.map(
            (item) => `
            <button type="button" class="nav-link ${state.activeTab === item.id ? 'active' : ''}" data-nav="${item.id}">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="${item.icon}"/>
              </svg>
              <span>${item.label}</span>
            </button>
          `
          ).join('')}
        </nav>

        <div class="sidebar-footer">
          <a href="/swagger/index.html" target="_blank" rel="noopener noreferrer" class="swagger-link">
            API Docs (Swagger) &nearr;
          </a>
          <button type="button" class="btn btn-secondary btn-block" id="theme-toggle-btn">
            Toggle Theme
          </button>
          <div class="user-card">
            <div class="avatar">${escapeHtml(initials)}</div>
            <div class="user-meta">
              <strong>${escapeHtml(state.auth.fullName || state.auth.username)}</strong>
              <span class="role-pill ${state.auth.role === 'Admin' ? 'role-admin' : ''}">${escapeHtml(state.auth.role)}</span>
            </div>
            <button type="button" class="icon-btn" id="logout-btn" title="Sign out" aria-label="Sign out">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/>
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <main class="main-content">
        <div id="view-container"></div>
      </main>
    </div>
  `;

  appRoot.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateState({ activeTab: btn.dataset.nav });
    });
  });

  appRoot.querySelector('#theme-toggle-btn').addEventListener('click', toggleTheme);
  appRoot.querySelector('#logout-btn').addEventListener('click', () => {
    setAuth(null);
    showToast('Signed out.', 'info');
  });
}

function updateNavHighlight(activeTab) {
  appRoot.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === activeTab);
  });
}

function renderActiveView(tab) {
  const viewContainer = document.getElementById('view-container');
  if (!viewContainer) return;

  switch (tab) {
    case 'products':
      renderProductsView(viewContainer);
      break;
    case 'categories':
      renderCategoriesView(viewContainer);
      break;
    case 'transactions':
      renderTransactionsView(viewContainer);
      break;
    default:
      renderDashboardView(viewContainer);
      break;
  }
}

subscribe(renderApp);
renderApp();
