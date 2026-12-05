import { escapeHtml, formatCurrency, formatNumber } from '../utils/format.js';

const PALETTE = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#8b5cf6'];

export function renderCategoryValueChart(breakdown) {
  if (!breakdown || breakdown.length === 0) {
    return '<div class="empty-inline">No category valuation data yet.</div>';
  }

  const maxVal = Math.max(...breakdown.map((item) => Number(item.inventoryValue || 0)), 1);

  return `
    <div class="bar-chart">
      ${breakdown
        .map((item, idx) => {
          const value = Number(item.inventoryValue || 0);
          const pct = Math.max(4, Math.round((value / maxVal) * 100));
          const color = PALETTE[idx % PALETTE.length];
          return `
            <div class="bar-row">
              <div class="bar-meta">
                <span class="bar-label">
                  <span class="color-dot" style="background:${color}"></span>
                  ${escapeHtml(item.categoryName)}
                </span>
                <span class="bar-value">${formatCurrency(value)} <small>(${formatNumber(item.totalUnits)} units)</small></span>
              </div>
              <div class="bar-track">
                <div class="bar-fill" style="width:${pct}%;background:${color}"></div>
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

export function renderStockHealthDonut({ totalProducts, lowStockCount, outOfStockCount }) {
  const total = Number(totalProducts || 0);
  if (total === 0) {
    return '<div class="empty-inline">Add products to inspect stock health.</div>';
  }

  const out = Number(outOfStockCount || 0);
  const low = Number(lowStockCount || 0);
  const healthy = Math.max(0, total - out - low);

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const segments = [
    { label: 'Healthy', count: healthy, color: '#10b981' },
    { label: 'Low Stock', count: low, color: '#f59e0b' },
    { label: 'Out of Stock', count: out, color: '#ef4444' }
  ];

  let offset = 0;
  const circles = segments
    .filter((s) => s.count > 0)
    .map((segment) => {
      const length = (segment.count / total) * circumference;
      const dashArray = `${length} ${circumference - length}`;
      const dashOffset = -offset;
      offset += length;
      return `<circle cx="70" cy="70" r="${radius}" fill="none" stroke="${segment.color}" stroke-width="16" stroke-dasharray="${dashArray}" stroke-dashoffset="${dashOffset}" stroke-linecap="butt" transform="rotate(-90 70 70)"/>`;
    })
    .join('');

  return `
    <div class="donut-layout">
      <div class="donut-svg-wrap">
        <svg viewBox="0 0 140 140" class="donut-svg">
          <circle cx="70" cy="70" r="${radius}" fill="none" stroke="var(--border-subtle)" stroke-width="16" />
          ${circles}
        </svg>
        <div class="donut-center">
          <strong>${formatNumber(total)}</strong>
          <span>SKUs</span>
        </div>
      </div>
      <div class="donut-legend">
        ${segments
          .map(
            (s) => `
            <div class="legend-item">
              <span class="legend-left">
                <span class="color-dot" style="background:${s.color}"></span>
                ${s.label}
              </span>
              <strong>${formatNumber(s.count)}</strong>
            </div>
          `
          )
          .join('')}
      </div>
    </div>
  `;
}
