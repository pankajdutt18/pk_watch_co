/**
 * ============================================================================
 * P. K. WATCH CO. — ADMIN ORDERS CONTROLLER (orders.js)
 * Purpose:
 * Controls the orders.html Admin Desk. Reads all placed customer orders from
 * LocalStorage, presents full customer and product order details, allows the
 * admin to confirm orders, advance delivery stages, search, filter, print
 * invoices, and export/sync orders.json.
 * ============================================================================
 */

(function () {
  'use strict';

  const ORDERS_STORAGE_KEY = 'pk_demo_orders';
  const FALLBACK_IMAGE = 'assets/images/products/watch 1.jpeg';

  let allOrders = [];
  let currentFilter = 'all';
  let currentSearch = '';

  /**
   * Format Indian Rupee currency.
   */
  function formatINR(num) {
    const val = Math.round(Number(num) || 0);
    return '₹' + val.toLocaleString('en-IN');
  }

  /**
   * Escape HTML to prevent injection.
   */
  function escapeHTML(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * Loads orders from LocalStorage or fetches fallback seed from orders.json.
   */
  function loadOrders() {
    let stored = [];
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      stored = window.PKStorage.get(ORDERS_STORAGE_KEY, []);
    }

    if (Array.isArray(stored) && stored.length > 0) {
      allOrders = stored;
      renderAll();
    } else {
      // Try to load initial seed from orders.json
      fetch('orders.json')
        .then(res => res.json())
        .then(seedData => {
          if (Array.isArray(seedData) && seedData.length > 0) {
            allOrders = seedData;
            if (window.PKStorage && window.PKStorage.isAvailable()) {
              window.PKStorage.set(ORDERS_STORAGE_KEY, seedData);
            }
          }
          renderAll();
        })
        .catch(() => {
          allOrders = [];
          renderAll();
        });
    }
  }

  /**
   * Saves current order list back to LocalStorage.
   */
  function persistOrders() {
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      window.PKStorage.set(ORDERS_STORAGE_KEY, allOrders);
    }
  }

  /**
   * Updates stats counters at top.
   */
  function updateStats() {
    const totalCount = allOrders.length;
    let totalRev = 0;
    let pendingCount = 0;
    let confirmedCount = 0;
    let deliveredCount = 0;

    allOrders.forEach(order => {
      totalRev += (order.pricing?.total || order.pricing?.subtotal || 0);
      const st = (order.deliveryStatus || order.status || '').toLowerCase();
      if (st.includes('placed') || !order.adminConfirmed) {
        pendingCount++;
      }
      if (order.adminConfirmed || st.includes('confirmed')) {
        confirmedCount++;
      }
      if (st.includes('delivered')) {
        deliveredCount++;
      }
    });

    const elTotal = document.getElementById('stat-total-orders');
    const elRev = document.getElementById('stat-total-revenue');
    const elPending = document.getElementById('stat-pending-orders');
    const elConfirmed = document.getElementById('stat-confirmed-orders');
    const elDelivered = document.getElementById('stat-delivered-orders');

    if (elTotal) elTotal.textContent = totalCount;
    if (elRev) elRev.textContent = formatINR(totalRev);
    if (elPending) elPending.textContent = pendingCount;
    if (elConfirmed) elConfirmed.textContent = confirmedCount;
    if (elDelivered) elDelivered.textContent = deliveredCount;
  }

  /**
   * Returns filtered orders based on tab and search query.
   */
  function getFilteredOrders() {
    return allOrders.filter(order => {
      // 1. Tab filter
      const st = (order.deliveryStatus || order.status || '').toLowerCase();
      if (currentFilter === 'placed' && !st.includes('placed')) return false;
      if (currentFilter === 'confirmed' && (!order.adminConfirmed && !st.includes('confirmed'))) return false;
      if (currentFilter === 'shipped' && !st.includes('shipped')) return false;
      if (currentFilter === 'out-for-delivery' && !st.includes('out for delivery')) return false;
      if (currentFilter === 'delivered' && !st.includes('delivered')) return false;

      // 2. Search filter
      if (currentSearch) {
        const q = currentSearch.toLowerCase();
        const refMatch = (order.orderRef || '').toLowerCase().includes(q);
        const nameMatch = (order.customer?.fullName || '').toLowerCase().includes(q);
        const phoneMatch = (order.customer?.phone || '').toLowerCase().includes(q);
        const cityMatch = (order.customer?.city || '').toLowerCase().includes(q);
        const itemMatch = (order.items || []).some(item => 
          (item.name || '').toLowerCase().includes(q) || 
          (item.brand || '').toLowerCase().includes(q)
        );
        return refMatch || nameMatch || phoneMatch || cityMatch || itemMatch;
      }

      return true;
    });
  }

  /**
   * Returns a status badge HTML snippet.
   */
  function getStatusBadgeHTML(statusStr) {
    const s = (statusStr || 'Order Placed').toLowerCase();
    if (s.includes('delivered')) {
      return `<span class="order-status-badge status-delivered"><i class="fa-solid fa-circle-check"></i> Delivered</span>`;
    }
    if (s.includes('out for delivery')) {
      return `<span class="order-status-badge status-out-for-delivery"><i class="fa-solid fa-truck-fast"></i> Out for Delivery</span>`;
    }
    if (s.includes('shipped')) {
      return `<span class="order-status-badge status-shipped"><i class="fa-solid fa-box-open"></i> Shipped</span>`;
    }
    if (s.includes('confirmed')) {
      return `<span class="order-status-badge status-confirmed"><i class="fa-solid fa-clipboard-check"></i> Confirmed</span>`;
    }
    return `<span class="order-status-badge status-placed"><i class="fa-solid fa-clock"></i> Placed (Pending)</span>`;
  }

  /**
   * Renders the order cards into container.
   */
  function renderOrderCards() {
    const container = document.getElementById('orders-cards-container');
    const emptyState = document.getElementById('orders-empty-state');
    if (!container) return;

    const filtered = getFilteredOrders();

    if (filtered.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    container.innerHTML = filtered.map((order, idx) => {
      const cust = order.customer || {};
      const items = Array.isArray(order.items) ? order.items : [];
      const pricing = order.pricing || { total: 0, subtotal: 0 };
      const statusBadge = getStatusBadgeHTML(order.deliveryStatus || order.status);
      const isConfirmed = order.adminConfirmed || (order.deliveryStatus || '').toLowerCase().includes('confirmed');

      const itemsHTML = items.map(item => `
        <div class="order-item-row">
          <img 
            src="${escapeHTML(item.image || FALLBACK_IMAGE)}" 
            alt="${escapeHTML(item.name || 'Watch')}" 
            class="order-item-thumb"
            onerror="this.onerror=null; this.src='${FALLBACK_IMAGE}';"
          >
          <div class="order-item-info">
            <span class="order-item-brand">${escapeHTML(item.brand || 'Luxury Watch')}</span>
            <h4 class="order-item-name" title="${escapeHTML(item.name)}">${escapeHTML(item.name)}</h4>
            <div class="order-item-specs">
              ${escapeHTML(item.category || 'Timepieces')} &bull; ${escapeHTML(item.movement || 'Calibre')}
            </div>
          </div>
          <div class="order-item-pricing">
            <div class="order-item-qty">Qty: ${item.quantity || 1} &times; ${formatINR(item.price || 0)}</div>
            <div class="order-item-total">${formatINR((item.price || 0) * (item.quantity || 1))}</div>
          </div>
        </div>
      `).join('');

      return `
        <article class="order-admin-card" data-order-ref="${escapeHTML(order.orderRef)}">
          
          <!-- Card Header -->
          <div class="order-card-header">
            <div class="order-ref-meta">
              <span class="order-ref-code">${escapeHTML(order.orderRef || 'PK-ORDER')}</span>
              <span class="order-date-text">
                <i class="fa-regular fa-calendar" aria-hidden="true"></i> 
                ${escapeHTML(order.formattedDate || order.formattedOrderDate || 'Recent')}
              </span>
              <span class="order-date-text" style="color: var(--color-champagne); font-weight: var(--fw-semibold);">
                <i class="fa-solid fa-truck" aria-hidden="true"></i> 
                Expected: ${escapeHTML(order.formattedExpectedDeliveryDate || 'Within 7 Days')}
              </span>
            </div>
            <div>
              ${statusBadge}
            </div>
          </div>

          <!-- Card Body: 2 Columns -->
          <div class="order-card-body">
            
            <!-- Column 1: Customer Details -->
            <div class="customer-info-col">
              <div class="section-subheading">
                <i class="fa-solid fa-user-tag" aria-hidden="true"></i> Customer Information
              </div>
              <div class="customer-detail-list">
                <div class="cust-row">
                  <span class="cust-label">Full Name:</span>
                  <span class="cust-val-highlight">${escapeHTML(cust.fullName || 'Guest Customer')}</span>
                </div>
                <div class="cust-row">
                  <span class="cust-label">Contact Phone:</span>
                  <a href="tel:${escapeHTML(cust.phone || '')}" style="color: var(--color-brand); font-weight: var(--fw-semibold);">
                    <i class="fa-solid fa-phone" aria-hidden="true"></i> ${escapeHTML(cust.phone || 'N/A')}
                  </a>
                  <a href="https://wa.me/${(cust.phone || '').replace(/[^0-9]/g, '')}" target="_blank" rel="noopener noreferrer" style="margin-left: 8px; color: #16A34A; font-size: 0.8125rem;">
                    <i class="fa-brands fa-whatsapp" aria-hidden="true"></i> Chat
                  </a>
                </div>
                <div class="cust-row">
                  <span class="cust-label">Email Address:</span>
                  <a href="mailto:${escapeHTML(cust.email || '')}" style="color: var(--color-dark); text-decoration: underline;">
                    ${escapeHTML(cust.email || 'N/A')}
                  </a>
                </div>
                <div class="cust-row">
                  <span class="cust-label">Delivery Address:</span>
                  <div class="cust-address-box">
                    <strong>${escapeHTML(cust.address1 || '')}</strong><br>
                    ${cust.address2 ? escapeHTML(cust.address2) + '<br>' : ''}
                    ${cust.landmark ? '<small style="color: var(--color-text-secondary);">Landmark: ' + escapeHTML(cust.landmark) + '</small><br>' : ''}
                    ${escapeHTML(cust.city || 'Ludhiana')}, ${escapeHTML(cust.state || 'Punjab')} &ndash; ${escapeHTML(cust.pincode || '141001')}
                  </div>
                </div>
                ${cust.notes ? `
                  <div class="cust-row">
                    <span class="cust-label">Delivery Notes:</span>
                    <div class="cust-notes-box">
                      <i class="fa-solid fa-comment-dots" aria-hidden="true"></i> &ldquo;${escapeHTML(cust.notes)}&rdquo;
                    </div>
                  </div>
                ` : ''}
                <div class="cust-row" style="margin-top: 4px;">
                  <span class="cust-label">Payment Method:</span>
                  <span style="font-size: 0.8125rem; font-weight: var(--fw-semibold); color: var(--color-dark);">
                    <i class="fa-solid fa-credit-card" aria-hidden="true"></i> 
                    ${escapeHTML(order.payment?.methodName || 'Showroom Pay / COD')}
                  </span>
                </div>
              </div>
            </div>

            <!-- Column 2: Products Ordered -->
            <div class="order-products-col">
              <div>
                <div class="section-subheading">
                  <i class="fa-solid fa-watch" aria-hidden="true"></i> Ordered Items (${items.length})
                </div>
                <div class="order-items-table">
                  ${itemsHTML}
                </div>
              </div>

              <!-- Financial Strip -->
              <div class="order-financial-strip">
                <div>
                  <span class="grand-total-label">Grand Total Amount:</span>
                  <small style="display: block; font-size: 0.6875rem; color: var(--color-text-secondary);">(Includes 18% GST &bull; Insured Delivery)</small>
                </div>
                <span class="grand-total-amount">${formatINR(pricing.total || pricing.subtotal || 0)}</span>
              </div>
            </div>

          </div>

          <!-- Card Footer: Admin Actions -->
          <div class="order-card-footer">
            <div class="footer-admin-status-control">
              <label for="status-select-${idx}" style="font-size: var(--text-xs); font-weight: var(--fw-semibold); color: var(--color-text-secondary);">
                Stage:
              </label>
              <select id="status-select-${idx}" class="status-change-select" data-order-ref="${escapeHTML(order.orderRef)}">
                <option value="Order Placed" ${order.deliveryStatus === 'Order Placed' ? 'selected' : ''}>Order Placed (Day 0)</option>
                <option value="Order Confirmed" ${order.deliveryStatus === 'Order Confirmed' ? 'selected' : ''}>Order Confirmed (Day 1)</option>
                <option value="Shipped" ${order.deliveryStatus === 'Shipped' ? 'selected' : ''}>Shipped (Days 2–4)</option>
                <option value="Out for Delivery" ${order.deliveryStatus === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery (Days 5–6)</option>
                <option value="Delivered" ${order.deliveryStatus === 'Delivered' ? 'selected' : ''}>Delivered (Day 7+)</option>
              </select>
            </div>

            <div class="footer-admin-buttons">
              <button 
                type="button" 
                class="btn btn-sm btn-confirm-order ${isConfirmed ? 'confirmed' : ''}" 
                data-order-ref="${escapeHTML(order.orderRef)}"
                ${isConfirmed ? 'disabled' : ''}
              >
                <i class="fa-solid ${isConfirmed ? 'fa-check-double' : 'fa-check'}" aria-hidden="true"></i> 
                ${isConfirmed ? 'Order Confirmed' : 'Confirm Order'}
              </button>

              <button 
                type="button" 
                class="btn btn-outline-dark btn-sm btn-view-json" 
                data-order-ref="${escapeHTML(order.orderRef)}"
                title="View JSON format"
              >
                <i class="fa-solid fa-code" aria-hidden="true"></i> JSON
              </button>

              <button 
                type="button" 
                class="btn btn-outline-dark btn-sm btn-print-single" 
                data-order-ref="${escapeHTML(order.orderRef)}"
                title="Print invoice"
              >
                <i class="fa-solid fa-print" aria-hidden="true"></i>
              </button>
            </div>
          </div>

        </article>
      `;
    }).join('');

    bindCardActionListeners();
  }

  /**
   * Binds click & change handlers to cards.
   */
  function bindCardActionListeners() {
    // 1. Confirm Order Button
    document.querySelectorAll('.btn-confirm-order:not(.confirmed)').forEach(btn => {
      btn.addEventListener('click', function () {
        const ref = this.getAttribute('data-order-ref');
        const targetOrder = allOrders.find(o => o.orderRef === ref);
        if (targetOrder) {
          targetOrder.adminConfirmed = true;
          targetOrder.deliveryStatus = 'Order Confirmed';
          targetOrder.status = 'Order Confirmed by Admin';
          persistOrders();
          renderAll();
          if (window.PKComponents && window.PKComponents.showToast) {
            window.PKComponents.showToast(`Order ${ref} has been confirmed.`, 'success');
          }
        }
      });
    });

    // 2. Status Select Dropdown
    document.querySelectorAll('.status-change-select').forEach(sel => {
      sel.addEventListener('change', function () {
        const ref = this.getAttribute('data-order-ref');
        const newStatus = this.value;
        const targetOrder = allOrders.find(o => o.orderRef === ref);
        if (targetOrder) {
          targetOrder.deliveryStatus = newStatus;
          if (newStatus !== 'Order Placed') {
            targetOrder.adminConfirmed = true;
          }
          persistOrders();
          renderAll();
          if (window.PKComponents && window.PKComponents.showToast) {
            window.PKComponents.showToast(`Status updated to: ${newStatus}`, 'success');
          }
        }
      });
    });

    // 3. View JSON
    document.querySelectorAll('.btn-view-json').forEach(btn => {
      btn.addEventListener('click', function () {
        const ref = this.getAttribute('data-order-ref');
        const targetOrder = allOrders.find(o => o.orderRef === ref);
        if (targetOrder) {
          showJsonModal(targetOrder);
        }
      });
    });

    // 4. Print single order invoice
    document.querySelectorAll('.btn-print-single').forEach(btn => {
      btn.addEventListener('click', function () {
        window.print();
      });
    });
  }

  /**
   * Shows Raw JSON Modal.
   */
  function showJsonModal(order) {
    const modal = document.getElementById('admin-json-modal');
    const pre = document.getElementById('json-modal-pre');
    const title = document.getElementById('json-modal-title');
    if (!modal || !pre) return;

    const jsonStr = JSON.stringify(order, null, 2);
    pre.textContent = jsonStr;
    if (title) title.textContent = `Order Record: ${order.orderRef}.json`;

    modal.classList.add('active');

    const copyBtn = document.getElementById('btn-copy-modal-json');
    if (copyBtn) {
      copyBtn.onclick = function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(jsonStr).then(() => {
            if (window.PKComponents && window.PKComponents.showToast) {
              window.PKComponents.showToast('Order JSON copied to clipboard.', 'success');
            }
          });
        }
      };
    }
  }

  /**
   * Closes Raw JSON Modal.
   */
  function closeJsonModal() {
    const modal = document.getElementById('admin-json-modal');
    if (modal) modal.classList.remove('active');
  }

  /**
   * Downloads current allOrders array as orders.json file.
   */
  function exportOrdersJSON() {
    const jsonStr = JSON.stringify(allOrders, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'orders.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    if (window.PKComponents && window.PKComponents.showToast) {
      window.PKComponents.showToast('orders.json exported successfully.', 'success');
    }
  }

  /**
   * Renders stats and cards.
   */
  function renderAll() {
    updateStats();
    renderOrderCards();
  }

  /**
   * Initializes page controls & events.
   */
  function initOrdersPage() {
    // 1. Search input
    const searchInput = document.getElementById('orders-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        currentSearch = this.value.trim();
        renderOrderCards();
      });
    }

    // 2. Filter tabs
    document.querySelectorAll('.filter-tab-btn').forEach(tab => {
      tab.addEventListener('click', function () {
        document.querySelectorAll('.filter-tab-btn').forEach(t => t.classList.remove('active'));
        this.classList.add('active');
        currentFilter = this.getAttribute('data-filter') || 'all';
        renderOrderCards();
      });
    });

    // 3. Export orders.json button
    const exportBtn = document.getElementById('btn-export-orders-json');
    if (exportBtn) {
      exportBtn.addEventListener('click', exportOrdersJSON);
    }

    // 4. Print orders register
    const printBtn = document.getElementById('btn-print-register');
    if (printBtn) {
      printBtn.addEventListener('click', () => window.print());
    }

    // 5. Close Modal listeners
    const modalClose = document.getElementById('btn-close-json-modal');
    const modal = document.getElementById('admin-json-modal');
    if (modalClose) modalClose.addEventListener('click', closeJsonModal);
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === this) closeJsonModal();
      });
    }

    // 6. Initial Load
    loadOrders();
  }

  document.addEventListener('DOMContentLoaded', initOrdersPage);

})();
