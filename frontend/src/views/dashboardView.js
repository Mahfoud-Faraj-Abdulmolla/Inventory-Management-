import { api } from '../api/client.js';
import { isAdmin, updateState } from '../state/store.js';
import { renderCategoryValueChart, renderStockHealthDonut } from '../components/charts.js';
import { openQuickStockModal } from './productsView.js';
import { showToast } from '../components/toast.js';
import {
  escapeHtml,
  formatCurrency,
  formatNumber,
  formatRelativeTime,
  getStockBadge
} from '../utils/format.js';

export async function renderDashboardView(container) {
  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Inventory Overview</h1>
        <p class="muted">Live stock valuation, threshold alerts, and recent warehouse activity.</p>
      </div>
      <div class="page-actions">
        <button type="button" class="btn btn-secondary" id="refresh-dashboard-btn">Refresh</button>
        <button type="button" class="btn btn-primary" id="goto-products-btn">Browse Products</button>
      </div>
    </div>
    <div id="dashboard-content" class="loading-panel">Loading dashboard analytics...</div>
  `;

  container.querySelector('#goto-products-btn').addEventListener('click', () => {
    updateState({ activeTab: 'products' });
  });

  const load = async () => {
    const content = container.querySelector('#dashboard-content');
    try {
      const summary = await api.getDashboardSummary();
      updateState({ dashboard: summary });
      renderContent(content, summary, load);
    } catch (err) {
      content.innerHTML = `<div class="empty-state"><p>${escapeHtml(err.message)}</p></div>`;
      showToast(err.message, 'error');
    }
  };

  container.querySelector('#refresh-dashboard-btn').addEventListener('click', load);
  await load();
}

function renderContent(container, summary, reload) {
  const admin = isAdmin();

  container.className = 'stack-lg';
  container.innerHTML = `
    <div class="kpi-grid">
      <div class="kpi-card">
        <span class="kpi-label">Total Inventory Value</span>
        <strong class="kpi-value">${formatCurrency(summary.totalInventoryValue)}</strong>
        <span class="kpi-sub">${formatNumber(summary.totalUnitsInStock)} total units in stock</span>
      </div>
      <div class="kpi-card">
        <span class="kpi-label">Active Products</span>
        <strong class="kpi-value">${formatNumber(summary.totalProducts)}</strong>
        <span class="kpi-sub">Across ${formatNumber(summary.totalCategories)} categories</span>
      </div>
      <div class="kpi-card kpi-warn">
        <span class="kpi-label">Low Stock Alerts</span>
        <strong class="kpi-value">${formatNumber(summary.lowStockCount)}</strong>
        <span class="kpi-sub">At or below threshold</span>
      </div>
      <div class="kpi-card kpi-danger">
        <span class="kpi-label">Out of Stock</span>
        <strong class="kpi-value">${formatNumber(summary.outOfStockCount)}</strong>
        <span class="kpi-sub">Immediate restock needed</span>
      </div>
    </div>

    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <div>
            <h3>Valuation by Category</h3>
            <p class="muted">Stock value and unit distribution</p>
          </div>
        </div>
        ${renderCategoryValueChart(summary.categoryBreakdown)}
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h3>Stock Health Breakdown</h3>
            <p class="muted">SKU availability ratio</p>
          </div>
        </div>
        ${renderStockHealthDonut(summary)}
      </section>
    </div>

    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <div>
            <h3>Restock Attention Required</h3>
            <p class="muted">Lowest-stock SKUs across the catalog</p>
          </div>
        </div>
        ${
          summary.lowStockProducts.length === 0
            ? '<div class="empty-inline">All products are comfortably stocked above their thresholds.</div>'
            : `
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Stock</th>
                    <th>Status</th>
                    ${admin ? '<th class="text-right">Action</th>' : ''}
                  </tr>
                </thead>
                <tbody>
                  ${summary.lowStockProducts
                    .map(
                      (p) => `
                    <tr>
                      <td>
                        <div class="cell-title">${escapeHtml(p.name)}</div>
                        <div class="cell-sub"><code>${escapeHtml(p.sku)}</code> &middot; ${escapeHtml(p.categoryName)}</div>
                      </td>
                      <td><strong>${p.quantityInStock}</strong> <span class="muted">/ ${p.lowStockThreshold}</span></td>
                      <td>${getStockBadge(p)}</td>
                      ${
                        admin
                          ? `<td class="text-right">
                              <button type="button" class="btn btn-xs btn-secondary" data-quick-restock="${p.id}">+ Restock</button>
                            </td>`
                          : ''
                      }
                    </tr>
                  `
                    )
                    .join('')}
                </tbody>
              </table>
            </div>
          `
        }
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <h3>Recent Stock Movements</h3>
            <p class="muted">Latest audit trail entries</p>
          </div>
          <button type="button" class="btn btn-xs btn-ghost" id="view-all-tx-btn">View All</button>
        </div>
        ${
          summary.recentTransactions.length === 0
            ? '<div class="empty-inline">No stock transactions recorded yet.</div>'
            : `
            <div class="activity-list">
              ${summary.recentTransactions
                .map((tx) => {
                  const isIn = tx.type === 1 || tx.typeName === 'StockIn';
                  return `
                    <div class="activity-item">
                      <span class="tx-pill ${isIn ? 'tx-in' : 'tx-out'}">${isIn ? '+' : '-'}${tx.quantity}</span>
                      <div class="activity-body">
                        <div class="activity-title">
                          <strong>${escapeHtml(tx.productName || 'Product')}</strong>
                          <span class="muted">(${escapeHtml(tx.productSku || '')})</span>
                        </div>
                        <div class="activity-meta">
                          ${escapeHtml(tx.notes || (isIn ? 'Stock added' : 'Stock removed'))} &middot;
                          by <strong>${escapeHtml(tx.performedBy)}</strong> &middot;
                          ${formatRelativeTime(tx.createdAt)}
                        </div>
                      </div>
                      <span class="tx-balance">Bal: ${tx.balanceAfter}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          `
        }
      </section>
    </div>
  `;

  const viewAllBtn = container.querySelector('#view-all-tx-btn');
  if (viewAllBtn) {
    viewAllBtn.addEventListener('click', () => updateState({ activeTab: 'transactions' }));
  }

  container.querySelectorAll('[data-quick-restock]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const product = summary.lowStockProducts.find((p) => p.id === btn.dataset.quickRestock);
      if (product) {
        openQuickStockModal(product, 'in', reload);
      }
    });
  });
}
