import { escapeHtml } from '../utils/format.js';

let activeKeyHandler = null;

export function closeModal() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
  if (activeKeyHandler) {
    document.removeEventListener('keydown', activeKeyHandler);
    activeKeyHandler = null;
  }
}

export function openModal({ title, subtitle = '', bodyHtml, size = 'md', onMount }) {
  closeModal();

  const root = document.getElementById('modal-root');
  if (!root) return;

  root.innerHTML = `
    <div class="modal-backdrop" data-modal-backdrop>
      <div class="modal-dialog modal-${size}" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-header">
          <div>
            <h2 id="modal-title" class="modal-title">${escapeHtml(title)}</h2>
            ${subtitle ? `<p class="modal-subtitle">${escapeHtml(subtitle)}</p>` : ''}
          </div>
          <button type="button" class="icon-btn" data-modal-close aria-label="Close modal">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M18 6L6 18M6 6l12 12"/>
            </svg>
          </button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    </div>
  `;

  const backdrop = root.querySelector('[data-modal-backdrop]');
  backdrop.addEventListener('click', (event) => {
    if (event.target === backdrop) closeModal();
  });

  root.querySelectorAll('[data-modal-close]').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });

  activeKeyHandler = (event) => {
    if (event.key === 'Escape') closeModal();
  };
  document.addEventListener('keydown', activeKeyHandler);

  if (typeof onMount === 'function') {
    onMount(root.querySelector('.modal-dialog'), closeModal);
  }
}
