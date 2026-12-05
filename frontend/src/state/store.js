import { getStoredAuth, setStoredAuth } from '../api/client.js';

const THEME_STORAGE_KEY = 'stockpulse_theme';

const state = {
  auth: getStoredAuth(),
  activeTab: 'dashboard',
  theme: localStorage.getItem(THEME_STORAGE_KEY) || 'light',
  categories: [],
  dashboard: null
};

const listeners = new Set();

export function getState() {
  return state;
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function updateState(patch) {
  Object.assign(state, patch);
  listeners.forEach((listener) => listener(state));
}

export function setAuth(auth) {
  setStoredAuth(auth);
  updateState({ auth, activeTab: 'dashboard', dashboard: null, categories: [] });
}

export function toggleTheme() {
  const next = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_STORAGE_KEY, next);
  document.documentElement.setAttribute('data-theme', next);
  updateState({ theme: next });
}

export function isAdmin() {
  return state.auth?.role === 'Admin';
}
