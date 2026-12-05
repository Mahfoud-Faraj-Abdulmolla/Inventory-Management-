import { api } from '../api/client.js';
import { isAdmin } from '../state/store.js';
import { openModal } from '../components/modal.js';
import { showToast } from '../components/toast.js';
import {
  escapeHtml,
  exportToCsv,
  formatCurrency,
  formatDateTime,
  formatNumber,
  getStockBadge
} from '../utils/format.js';

export async function renderProductsView(container) {
  const admin = isAdmin();
  const query = {
    pageNumber: 1,
    pageSize: 8,
    searchName: '',
    searchSku: '',
    categoryId: '',
    stockStatus: '',
    sortBy: 'newest'
  };

  let categories = [];
  let currentResult = { items: [], totalCount: 0, totalPages: 1, pageNumber: 1 };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Products Catalog</h1>
        <p class="muted">Manage SKUs, pricing, thresholds, and real-time stock quantities.</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-secondary" id="export-csv-btn">Export CSV</button>
        ${admin ? '<button type="button" class="btn btn-primary" id="new-product-btn">+ Add Product</button>' : ''}
      </div>
    </div>

    <section class="card stack-md">
      <div class="filters-bar">
        <input type="search" id="filter-name" class="input" placeholder="Search product name..." />
        <input type="search" id="filter-sku" class="input" placeholder="Search SKU..." />
        <select id="filter-category" class="input">
          <option value="">All Categories</option>
        </select>
        <select id="filter-status" class="input">
          <option value="">All Stock States</option>
          <option value="in">In Stock</option>
          <option value="low">Low Stock</option>
          <option value="out">Out of Stock</option>
        </select>
        <select id="filter-sort" class="input">
          <option value="newest">Sort: Newest</option>
          <option value="name">Sort: Name (A-Z)</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="stock_asc">Stock: Low to High</option>
          <option value="stock_desc">Stock: High to Low</option>
        </select>
      </div>

      <div id="products-table-wrap">
        <div class="loading-panel">Loading products...</div>
      </div>
    </section>
  `;

  const tableWrap = container.querySelector('#products-table-wrap');
  const categorySelect = container.querySelector('#filter-category');

  const loadCategories = async () => {
    try {
      categories = await api.getCategories();
      categorySelect.innerHTML =
        '<option value="">All Categories</option>' +
        categories.map((c) => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join('');
    } catch {
      categories = [];
    }
  };

  const loadProducts = async () => {
    try {
      currentResult = await api.getProducts(query);
      drawTable();
    } catch (err) {
      tableWrap.innerHTML = `<div class="empty-state"><p>${escapeHtml(err.message)}</p></div>`;
      showToast(err.message, 'error');
    }
  };

  const drawTable = () => {
    const { items, totalCount, totalPages, pageNumber } = currentResult;

    if (!items || items.length === 0) {
      tableWrap.innerHTML = `
        <div class="empty-state">
          <h3>No matching products</h3>
          <p class="muted">Try adjusting your search or filter criteria.</p>
        </div>
      `;
      return;
    }

    tableWrap.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Product / SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            ${items
              .map(
                (p) => `
              <tr>
                <td>
                  <div class="cell-title">${escapeHtml(p.name)}</div>
                  <div class="cell-sub"><code>${escapeHtml(p.sku)}</code></div>
                </td>
                <td>${escapeHtml(p.categoryName)}</td>
                <td>${formatCurrency(p.price)}</td>
                <td>
                  <strong>${formatNumber(p.quantityInStock)}</strong>
                  <span class="muted">units</span>
                </td>
                <td>${getStockBadge(p)}</td>
                <td class="text-right">
                  <div class="row-actions">
                    <button type="button" class="btn btn-xs btn-ghost" data-history="${p.id}">History</button>
                    ${
                      admin
                        ? `
                        <button type="button" class="btn btn-xs btn-success-soft" data-stock-in="${p.id}">+ In</button>
                        <button type="button" class="btn btn-xs btn-warning-soft" data-stock-out="${p.id}">- Out</button>
                        <button type="button" class="btn btn-xs btn-secondary" data-edit="${p.id}">Edit</button>
                        <button type="button" class="btn btn-xs btn-danger-soft" data-delete="${p.id}">Delete</button>
                      `
                        : ''
                    }
                  </div>
                </td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      </div>

      <div class="pagination-bar">
        <span class="muted">Showing ${items.length} of ${formatNumber(totalCount)} products &middot; Page ${pageNumber} of ${Math.max(1, totalPages)}</span>
        <div class="pagination-btns">
          <button type="button" class="btn btn-xs btn-secondary" id="prev-page" ${pageNumber <= 1 ? 'disabled' : ''}>Previous</button>
          <button type="button" class="btn btn-xs btn-secondary" id="next-page" ${pageNumber >= totalPages ? 'disabled' : ''}>Next</button>
        </div>
      </div>
    `;

    tableWrap.querySelector('#prev-page').addEventListener('click', () => {
      if (query.pageNumber > 1) {
        query.pageNumber -= 1;
        loadProducts();
      }
    });

    tableWrap.querySelector('#next-page').addEventListener('click', () => {
      if (query.pageNumber < totalPages) {
        query.pageNumber += 1;
        loadProducts();
      }
    });

    tableWrap.querySelectorAll('[data-history]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const product = items.find((item) => item.id === btn.dataset.history);
        if (product) openHistoryModal(product);
      });
    });

    if (admin) {
      tableWrap.querySelectorAll('[data-stock-in]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const product = items.find((item) => item.id === btn.dataset.stockIn);
          if (product) openQuickStockModal(product, 'in', loadProducts);
        });
      });

      tableWrap.querySelectorAll('[data-stock-out]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const product = items.find((item) => item.id === btn.dataset.stockOut);
          if (product) openQuickStockModal(product, 'out', loadProducts);
        });
      });

      tableWrap.querySelectorAll('[data-edit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const product = items.find((item) => item.id === btn.dataset.edit);
          if (product) openProductFormModal(product, categories, loadProducts);
        });
      });

      tableWrap.querySelectorAll('[data-delete]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const product = items.find((item) => item.id === btn.dataset.delete);
          if (product) openDeleteProductModal(product, loadProducts);
        });
      });
    }
  };

  let debounceTimer = null;
  const scheduleReload = () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      query.pageNumber = 1;
      loadProducts();
    }, 250);
  };

  container.querySelector('#filter-name').addEventListener('input', (e) => {
    query.searchName = e.target.value;
    scheduleReload();
  });

  container.querySelector('#filter-sku').addEventListener('input', (e) => {
    query.searchSku = e.target.value;
    scheduleReload();
  });

  categorySelect.addEventListener('change', (e) => {
    query.categoryId = e.target.value;
    query.pageNumber = 1;
    loadProducts();
  });

  container.querySelector('#filter-status').addEventListener('change', (e) => {
    query.stockStatus = e.target.value;
    query.pageNumber = 1;
    loadProducts();
  });

  container.querySelector('#filter-sort').addEventListener('change', (e) => {
    query.sortBy = e.target.value;
    query.pageNumber = 1;
    loadProducts();
  });

  container.querySelector('#export-csv-btn').addEventListener('click', () => {
    const items = currentResult.items || [];
    if (items.length === 0) {
      showToast('No products to export.', 'warning');
      return;
    }
    exportToCsv(
      `inventory-page-${currentResult.pageNumber}.csv`,
      ['Name', 'SKU', 'Category', 'Price', 'QuantityInStock', 'LowStockThreshold', 'UpdatedAt'],
      items.map((p) => [
        p.name,
        p.sku,
        p.categoryName,
        p.price,
        p.quantityInStock,
        p.lowStockThreshold,
        p.updatedAt
      ])
    );
    showToast('CSV exported.', 'success');
  });

  const newBtn = container.querySelector('#new-product-btn');
  if (newBtn) {
    newBtn.addEventListener('click', () => openProductFormModal(null, categories, loadProducts));
  }

  await loadCategories();
  await loadProducts();
}

export function openQuickStockModal(product, direction, onSuccess) {
  const isIn = direction === 'in';
  openModal({
    title: isIn ? `Add Stock — ${product.name}` : `Remove Stock — ${product.name}`,
    subtitle: `SKU: ${product.sku} · Current stock: ${product.quantityInStock} units`,
    bodyHtml: `
      <form id="stock-op-form" class="stack-md">
        <label class="field">
          <span>Quantity</span>
          <input type="number" name="quantity" min="1" ${!isIn ? `max="${product.quantityInStock}"` : ''} value="1" required />
        </label>
        <label class="field">
          <span>Movement Notes</span>
          <textarea name="notes" rows="3" maxlength="500" placeholder="${
            isIn ? 'e.g. Supplier shipment #402' : 'e.g. Dispatched to order #118'
          }"></textarea>
        </label>
        <div id="stock-op-error" class="form-error hidden"></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
          <button type="submit" class="btn ${isIn ? 'btn-primary' : 'btn-danger'}" id="stock-op-submit">
            ${isIn ? 'Confirm Stock In' : 'Confirm Stock Out'}
          </button>
        </div>
      </form>
    `,
    onMount: (dialog, close) => {
      const form = dialog.querySelector('#stock-op-form');
      const errBox = dialog.querySelector('#stock-op-error');
      const submitBtn = dialog.querySelector('#stock-op-submit');

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        errBox.classList.add('hidden');
        submitBtn.disabled = true;

        const data = new FormData(form);
        const qty = Number(data.get('quantity'));
        const notes = String(data.get('notes') || '').trim();

        try {
          if (isIn) {
            await api.addStock(product.id, qty, notes);
            showToast(`Added ${qty} units to ${product.name}.`, 'success');
          } else {
            await api.removeStock(product.id, qty, notes);
            showToast(`Removed ${qty} units from ${product.name}.`, 'success');
          }
          close();
          if (onSuccess) await onSuccess();
        } catch (err) {
          errBox.textContent = err.message;
          errBox.classList.remove('hidden');
          submitBtn.disabled = false;
        }
      });
    }
  });
}

function openProductFormModal(product, categories, onSuccess) {
  const isEdit = Boolean(product);

  if (categories.length === 0) {
    showToast('Create at least one category before adding a product.', 'warning');
    return;
  }

  openModal({
    title: isEdit ? `Edit ${product.name}` : 'Create New Product',
    subtitle: isEdit ? `SKU: ${product.sku}` : 'Add a new SKU to the inventory catalog.',
    bodyHtml: `
      <form id="product-form" class="stack-md">
        <div class="form-grid-2">
          <label class="field">
            <span>Product Name</span>
            <input type="text" name="name" value="${escapeHtml(product?.name || '')}" required maxlength="150" />
          </label>
          <label class="field">
            <span>SKU</span>
            <input type="text" name="sku" value="${escapeHtml(product?.sku || '')}" required maxlength="50" />
          </label>
        </div>

        <div class="form-grid-2">
          <label class="field">
            <span>Category</span>
            <select name="categoryId" required>
              ${categories
                .map(
                  (c) => `<option value="${c.id}" ${c.id === product?.categoryId ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
                )
                .join('')}
            </select>
          </label>
          <label class="field">
            <span>Unit Price ($)</span>
            <input type="number" name="price" step="0.01" min="0" value="${product ? product.price : '0.00'}" required />
          </label>
        </div>

        <div class="form-grid-2">
          ${
            !isEdit
              ? `
              <label class="field">
                <span>Opening Stock</span>
                <input type="number" name="quantityInStock" min="0" value="0" required />
              </label>
            `
              : ''
          }
          <label class="field">
            <span>Low Stock Alert Threshold</span>
            <input type="number" name="lowStockThreshold" min="0" value="${product ? product.lowStockThreshold : 10}" required />
          </label>
        </div>

        <label class="field">
          <span>Description</span>
          <textarea name="description" rows="3" maxlength="1000">${escapeHtml(product?.description || '')}</textarea>
        </label>

        <div id="product-form-error" class="form-error hidden"></div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
          <button type="submit" class="btn btn-primary" id="product-form-submit">
            ${isEdit ? 'Save Changes' : 'Create Product'}
          </button>
        </div>
      </form>
    `,
    onMount: (dialog, close) => {
      const form = dialog.querySelector('#product-form');
      const errBox = dialog.querySelector('#product-form-error');
      const submitBtn = dialog.querySelector('#product-form-submit');

      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        errBox.classList.add('hidden');
        submitBtn.disabled = true;

        const data = new FormData(form);
        const payload = {
          name: String(data.get('name') || '').trim(),
          sku: String(data.get('sku') || '').trim(),
          categoryId: String(data.get('categoryId') || ''),
          price: Number(data.get('price')),
          lowStockThreshold: Number(data.get('lowStockThreshold')),
          description: String(data.get('description') || '').trim()
        };

        try {
          if (isEdit) {
            await api.updateProduct(product.id, payload);
            showToast('Product updated.', 'success');
          } else {
            payload.quantityInStock = Number(data.get('quantityInStock'));
            await api.createProduct(payload);
            showToast('Product created.', 'success');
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

function openDeleteProductModal(product, onSuccess) {
  openModal({
    title: 'Delete Product',
    subtitle: 'This performs a soft delete while preserving historical stock audit records.',
    size: 'sm',
    bodyHtml: `
      <p>Are you sure you want to delete <strong>${escapeHtml(product.name)}</strong> (<code>${escapeHtml(product.sku)}</code>)?</p>
      <div class="modal-footer">
        <button type="button" class="btn btn-secondary" data-modal-close>Cancel</button>
        <button type="button" class="btn btn-danger" id="confirm-delete-btn">Delete Product</button>
      </div>
    `,
    onMount: (dialog, close) => {
      const btn = dialog.querySelector('#confirm-delete-btn');
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        try {
          await api.deleteProduct(product.id);
          showToast(`Deleted ${product.name}.`, 'success');
          close();
          await onSuccess();
        } catch (err) {
          showToast(err.message, 'error');
          btn.disabled = false;
        }
      });
    }
  });
}

async function openHistoryModal(product) {
  openModal({
    title: `Audit History — ${product.name}`,
    subtitle: `SKU: ${product.sku} · Current Stock: ${product.quantityInStock} units`,
    size: 'lg',
    bodyHtml: '<div class="loading-panel">Loading transaction history...</div>',
    onMount: async (dialog) => {
      const body = dialog.querySelector('.modal-body');
      try {
        const transactions = await api.getProductTransactions(product.id);
        if (!transactions || transactions.length === 0) {
          body.innerHTML = '<div class="empty-inline">No stock movements recorded for this product.</div>';
          return;
        }
        body.innerHTML = `
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Balance After</th>
                  <th>Performed By</th>
                  <th>Notes</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                ${transactions
                  .map((tx) => {
                    const isIn = tx.type === 1 || tx.typeName === 'StockIn';
                    return `
                    <tr>
                      <td><span class="tx-pill ${isIn ? 'tx-in' : 'tx-out'}">${isIn ? 'Stock In' : 'Stock Out'}</span></td>
                      <td><strong>${isIn ? '+' : '-'}${tx.quantity}</strong></td>
                      <td>${tx.balanceAfter}</td>
                      <td>${escapeHtml(tx.performedBy)}</td>
                      <td>${escapeHtml(tx.notes || '—')}</td>
                      <td class="muted">${formatDateTime(tx.createdAt)}</td>
                    </tr>
                  `;
                  })
                  .join('')}
              </tbody>
            </table>
          </div>
        `;
      } catch (err) {
        body.innerHTML = `<div class="form-error">${escapeHtml(err.message)}</div>`;
      }
    }
  });
}
