import { api } from '../api/client.js';
import { isAdmin } from '../state/store.js';
import { openModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import { escapeHtml, formatDateTime, formatNumber } from '../utils/format.js';

export async function renderCategoriesView(container) {
  const admin = isAdmin();

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Categories</h1>
        <p class="muted">Organize inventory items into logical product lines.</p>
      </div>
      <div class="page-actions">
        ${admin ? '<button type="button" class="btn btn-primary" id="new-category-btn">+ Add Category</button>' : ''}
      </div>
    </div>
    <div id="categories-grid-wrap" class="loading-panel">Loading categories...</div>
  `;

  const gridWrap = container.querySelector('#categories-grid-wrap');

  const loadCategories = async () => {
    try {
      const categories = await api.getCategories();
      if (!categories || categories.length === 0) {
        gridWrap.className = '';
        gridWrap.innerHTML = '<div class="empty-state"><h3>No categories yet</h3></div>';
        return;
      }

      gridWrap.className = 'category-grid';
      gridWrap.innerHTML = categories
        .map(
          (cat) => `
          <article class="card category-card">
            <div class="category-card-top">
              <div>
                <h3>${escapeHtml(cat.name)}</h3>
                <span class="badge badge-neutral">${formatNumber(cat.productCount)} products</span>
              </div>
              ${
                admin
                  ? `
                  <div class="row-actions">
                    <button type="button" class="btn btn-xs btn-secondary" data-edit-cat="${cat.id}">Edit</button>
                    <button type="button" class="btn btn-xs btn-danger-soft" data-del-cat="${cat.id}">Delete</button>
                  </div>
                `
                  : ''
              }
            </div>
            <p class="muted category-desc">${escapeHtml(cat.description || 'No description provided.')}</p>
            <div class="category-foot muted">Updated ${formatDateTime(cat.updatedAt)}</div>
          </article>
        `
        )
        .join('');

      if (admin) {
        gridWrap.querySelectorAll('[data-edit-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const cat = categories.find((c) => c.id === btn.dataset.editCat);
            if (cat) openCategoryModal(cat, loadCategories);
          });
        });

        gridWrap.querySelectorAll('[data-del-cat]').forEach((btn) => {
          btn.addEventListener('click', () => {
            const cat = categories.find((c) => c.id === btn.dataset.delCat);
            if (cat) openDeleteCategoryModal(cat, loadCategories);
          });
        });
      }
    } catch (err) {
      gridWrap.className = '';
      gridWrap.innerHTML = `<div class="empty-state"><p>${escapeHtml(err.message)}</p></div>`;
      showToast(err.message, 'error');
    }
  };

  const newBtn = container.querySelector('#new-category-btn');
  if (newBtn) {
    newBtn.addEventListener('click', () => openCategoryModal(null, loadCategories));
  }

  await loadCategories();
}

function openCategoryModal(category, onSuccess) {
  const isEdit = Boolean(category);

  openModal({
    title: isEdit ? `Edit ${category.name}` : 'Create Category',
    size: 'sm',
    bodyHtml: `
      <form id="category-form" class="stack-md">
        <label class="field">
          <span>Category Name</span>
          <input type="text" name="name" value="${escapeHtml(category?.name || '')}" required maxlength="100" />
        </label>
        <label class="field">
          <span>Description</span>
          <textarea name="description" rows="3" maxlength="500">${escapeHtml(category?.description || '')}</textarea>
        </label>
        <div id="cat-form-error" class="form-error hidden"></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
          <button type="submit" class="btn btn-primary" id="cat-form-submit">
            ${isEdit ? 'Save Changes' : 'Create Category'}
          </button>
        </div>
      </form>
    `,
    onMount: (dialog, close) => {
      const form = dialog.querySelector('#category-form');
      const errBox = dialog.querySelector('#cat-form-error');
      const submitBtn = dialog.querySelector('#cat-form-submit');

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        errBox.classList.add('hidden');
        submitBtn.disabled = true;

        const data = new FormData(form);
        const payload = {
          name: String(data.get('name') || '').trim(),
          description: String(data.get('description') || '').trim()
        };

        try {
          if (isEdit) {
            await api.updateCategory(category.id, payload);
            showToast('Category updated.', 'success');
          } else {
            await api.createCategory(payload);
            showToast('Category created.', 'success');
          }
          close();
          await onSuccess();
        } catch (err) {
          errBox.textContent = err.message;
          errBox.classList.remove('hidden');
          submitBtn.disabled = false;
        }
      });
    }
  });
}

function openDeleteCategoryModal(category, onSuccess) {
  openModal({
    title: 'Delete Category',
    size: 'sm',
    bodyHtml: `
      <p>Are you sure you want to delete <strong>${escapeHtml(category.name)}</strong>?</p>
      <div id="del-cat-error" class="form-error hidden"></div>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
        <button type="button" class="btn btn-danger" id="confirm-del-cat">Delete Category</button>
      </div>
    `,
    onMount: (dialog, close) => {
      const btn = dialog.querySelector('#confirm-del-cat');
      const errBox = dialog.querySelector('#del-cat-error');

      btn.addEventListener('click', async () => {
        errBox.classList.add('hidden');
        btn.disabled = true;
        try {
          await api.deleteCategory(category.id);
          showToast(`Deleted ${category.name}.`, 'success');
          close();
          await onSuccess();
        } catch (err) {
          errBox.textContent = err.message;
          errBox.classList.remove('hidden');
          btn.disabled = false;
        }
      });
    }
  });
}
