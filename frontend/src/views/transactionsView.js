import { api } from '../api/client.js';
import { showToast } from '../components/toast.js';
import { escapeHtml, formatDateTime, formatNumber } from '../utils/format.js';

export async function renderTransactionsView(container) {
  const query = {
    pageNumber: 1,
    pageSize: 12,
    type: ''
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1>Stock Movement Ledger</h1>
        <p class="muted">Complete immutable audit trail of every stock-in and stock-out event.</p>
      </div>
      <div class="page-actions">
        <select id="tx-type-filter" class="input">
          <option value="">All Movements</option>
          <option value="1">Stock In Only</option>
          <option value="2">Stock Out Only</option>
        </select>
      </div>
    </div>

    <section class="card">
      <div id="tx-table-wrap" class="loading-panel">Loading stock transactions...</div>
    </section>
  `;

  const wrap = container.querySelector('#tx-table-wrap');

  const loadTransactions = async () => {
    try {
      const result = await api.getTransactions(query);
      const { items, totalCount, totalPages, pageNumber } = result;

      if (!items || items.length === 0) {
        wrap.innerHTML = '<div class="empty-state"><h3>No stock transactions found</h3></div>';
        return;
      }

      wrap.innerHTML = `
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Movement</th>
                <th>Quantity</th>
                <th>Balance After</th>
                <th>Performed By</th>
                <th>Notes</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              ${items
                .map((tx) => {
                  const isIn = tx.type === 1 || tx.typeName === 'StockIn';
                  return `
                    <tr>
                      <td>
                        <div class="cell-title">${escapeHtml(tx.productName || 'Product')}</div>
                        <div class="cell-sub"><code>${escapeHtml(tx.productSku || '')}</code></div>
                      </td>
                      <td><span class="tx-pill ${isIn ? 'tx-in' : 'tx-out'}">${isIn ? 'Stock In' : 'Stock Out'}</span></td>
                      <td><strong>${isIn ? '+' : '-'}${formatNumber(tx.quantity)}</strong></td>
                      <td>${formatNumber(tx.balanceAfter)}</td>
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
        <div class="pagination-bar">
          <span class="muted">Showing ${items.length} of ${formatNumber(totalCount)} records &middot; Page ${pageNumber} of ${Math.max(1, totalPages)}</span>
          <div class="pagination-btns">
            <button type="button" class="btn btn-xs btn-secondary" id="tx-prev" ${pageNumber <= 1 ? 'disabled' : ''}>Previous</button>
            <button type="button" class="btn btn-xs btn-secondary" id="tx-next" ${pageNumber >= totalPages ? 'disabled' : ''}>Next</button>
          </div>
        </div>
      `;

      wrap.querySelector('#tx-prev').addEventListener('click', () => {
        if (query.pageNumber > 1) {
          query.pageNumber -= 1;
          loadTransactions();
        }
      });

      wrap.querySelector('#tx-next').addEventListener('click', () => {
        if (query.pageNumber < totalPages) {
          query.pageNumber += 1;
          loadTransactions();
        }
      });
    } catch (err) {
      wrap.innerHTML = `<div class="empty-state"><p>${escapeHtml(err.message)}</p></div>`;
      showToast(err.message, 'error');
    }
  };

  container.querySelector('#tx-type-filter').addEventListener('change', (e) => {
    query.type = e.target.value;
    query.pageNumber = 1;
    loadTransactions();
  });

  await loadTransactions();
}
