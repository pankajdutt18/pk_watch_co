/**
 * ============================================================================
 * P. K. WATCH CO. — ORDER CONFIRMATION CONTROLLER (order-confirmation.js)
 * Phase 7: Simulated Checkout & Interactive Features
 * 
 * Purpose:
 * Reads and parses the simulated order reference parameter (?ref=...) from the
 * URL query string, retrieves the recorded demo order object from LocalStorage
 * ('pk_last_demo_order' or 'pk_demo_orders'), formats customer delivery info,
 * populates the itemized watch breakdown table, calculates totals, and binds
 * interactive actions (copy reference to clipboard with feedback, print order).
 * If no reference matches, cleanly renders a graceful "Order Not Found" state.
 * ============================================================================
 */

(function () {
  'use strict';

  const LAST_ORDER_KEY = 'pk_last_demo_order';
  const ORDERS_HISTORY_KEY = 'pk_demo_orders';
  const FALLBACK_IMAGE = 'assets/images/products/product-fossil.svg';

  // 5 Canonical Delivery Stages
  const STAGES = [
    {
      id: 'placed',
      name: 'Order Placed',
      dayOffset: 0,
      icon: 'fa-solid fa-clipboard-check',
      desc: 'Order received and recorded in our Ludhiana system.'
    },
    {
      id: 'confirmed',
      name: 'Order Confirmed',
      dayOffset: 1,
      icon: 'fa-solid fa-circle-check',
      desc: 'Horology team confirmed stock & authenticity inspection.'
    },
    {
      id: 'shipped',
      name: 'Shipped',
      dayOffset: 2,
      icon: 'fa-solid fa-truck-fast',
      desc: 'Dispatched via insured security transport.'
    },
    {
      id: 'out_for_delivery',
      name: 'Out for Delivery',
      dayOffset: 5,
      icon: 'fa-solid fa-box-open',
      desc: 'Courier agent assigned for safe doorstep handover.'
    },
    {
      id: 'delivered',
      name: 'Delivered',
      dayOffset: 7,
      icon: 'fa-solid fa-house-circle-check',
      desc: 'Package handed over and customer signature verified.'
    }
  ];

  /**
   * Formats a date into a clean, human-readable format.
   * e.g. 10 November 2026
   * 
   * @param {Date|string|number} d 
   * @returns {string} Formatted date string
   */
  function formatReadableDate(d) {
    if (!d) return '—';
    const dateObj = (d instanceof Date) ? d : new Date(d);
    if (isNaN(dateObj.getTime())) return '—';
    return dateObj.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  /**
   * Returns a new Date object offset by N calendar days.
   * 
   * @param {Date} baseDate 
   * @param {number} days 
   * @returns {Date}
   */
  function addCalendarDays(baseDate, days) {
    const res = new Date(baseDate);
    res.setDate(res.getDate() + days);
    return res;
  }

  /**
   * Calculates the current simulated or real delivery status based on calendar days elapsed.
   * 
   * @param {Object} order - Order object
   * @returns {Object} Delivery status information
   */
  function getEffectiveDeliveryStatus(order) {
    const rawOrderDate = order.orderDate || order.createdAt || new Date().toISOString();
    const orderDate = new Date(rawOrderDate);

    // Expected delivery date: 7 calendar days after order date
    let expectedDeliveryDate;
    if (order.expectedDeliveryDate) {
      expectedDeliveryDate = new Date(order.expectedDeliveryDate);
    } else {
      expectedDeliveryDate = addCalendarDays(orderDate, 7);
    }

    // Check if simulation offset is stored in LocalStorage for this order
    const simKey = 'pk_order_sim_days_' + (order.orderRef || 'default');
    let storedSim = null;
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      storedSim = window.PKStorage.get(simKey, null);
    }

    let elapsedDays = 0;
    let isSimulated = false;

    if (storedSim !== null && !isNaN(Number(storedSim))) {
      elapsedDays = Math.max(0, parseInt(storedSim, 10));
      isSimulated = true;
    } else {
      // Real-time calendar days elapsed
      const now = new Date();
      const startMidnight = new Date(orderDate.getFullYear(), orderDate.getMonth(), orderDate.getDate());
      const nowMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const diffTime = nowMidnight.getTime() - startMidnight.getTime();
      elapsedDays = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
    }

    // Map elapsed days to status
    // Day 0: Order Placed
    // Day 1: Order Confirmed
    // Days 2–4: Shipped
    // Days 5–6: Out for Delivery
    // Day 7 onwards: Delivered
    let currentStageIndex = 0;
    if (elapsedDays >= 7) {
      currentStageIndex = 4; // Delivered
    } else if (elapsedDays >= 5) {
      currentStageIndex = 3; // Out for Delivery
    } else if (elapsedDays >= 2) {
      currentStageIndex = 2; // Shipped
    } else if (elapsedDays === 1) {
      currentStageIndex = 1; // Order Confirmed
    } else {
      currentStageIndex = 0; // Order Placed
    }

    const currentStage = STAGES[currentStageIndex];

    return {
      orderDate,
      expectedDeliveryDate,
      elapsedDays,
      currentStageIndex,
      currentStage,
      isDelivered: currentStageIndex === 4,
      isSimulated,
      simKey
    };
  }

  /**
   * Synchronizes the calculated delivery status into LocalStorage order records.
   * 
   * @param {Object} order - Order object
   * @param {Object} statusInfo - Status information object
   */
  function syncOrderStatusInStorage(order, statusInfo) {
    if (!window.PKStorage || !window.PKStorage.isAvailable()) return;

    order.orderDate = statusInfo.orderDate.toISOString();
    order.formattedOrderDate = formatReadableDate(statusInfo.orderDate);
    order.expectedDeliveryDate = statusInfo.expectedDeliveryDate.toISOString();
    order.formattedExpectedDeliveryDate = formatReadableDate(statusInfo.expectedDeliveryDate);
    order.deliveryStatus = statusInfo.currentStage.name;
    order.estimatedDelivery = 'Within 7 Days';
    order.simulatedElapsedDays = statusInfo.elapsedDays;

    // 1. Update LAST_ORDER_KEY if matches
    const lastOrder = window.PKStorage.get(LAST_ORDER_KEY, null);
    if (lastOrder && lastOrder.orderRef === order.orderRef) {
      window.PKStorage.set(LAST_ORDER_KEY, Object.assign({}, lastOrder, order));
    }

    // 2. Update ORDERS_HISTORY_KEY
    const history = window.PKStorage.get(ORDERS_HISTORY_KEY, []);
    if (Array.isArray(history)) {
      const idx = history.findIndex(item => item && item.orderRef === order.orderRef);
      if (idx !== -1) {
        history[idx] = Object.assign({}, history[idx], order);
        window.PKStorage.set(ORDERS_HISTORY_KEY, history);
      }
    }
  }

  /**
   * Renders the Order Delivery Tracking section with timeline, metrics, delivered banner,
   * and simulation testing buttons.
   * 
   * @param {Object} order - Order record
   */
  function renderDeliveryTracker(order) {
    const statusInfo = getEffectiveDeliveryStatus(order);
    syncOrderStatusInStorage(order, statusInfo);

    const { orderDate, expectedDeliveryDate, currentStageIndex, currentStage, isDelivered, isSimulated, simKey } = statusInfo;

    // 1. Update Order Reference Card Meta Info
    const metaExpDateEl = document.getElementById('order-meta-expected-delivery');
    const metaStatusPillEl = document.getElementById('order-status-pill-display');
    if (metaExpDateEl) {
      metaExpDateEl.textContent = formatReadableDate(expectedDeliveryDate);
    }
    if (metaStatusPillEl) {
      metaStatusPillEl.textContent = currentStage.name;
      metaStatusPillEl.className = 'order-status-pill status-' + currentStage.id;
    }

    // 2. Update Tracker Metrics Bar
    const trackerOrderDateEl = document.getElementById('tracker-order-date');
    const trackerExpDateEl = document.getElementById('tracker-expected-date');
    const trackerStatusTextEl = document.getElementById('tracker-status-text');
    const trackerStatusBadgeEl = document.getElementById('tracker-current-status-badge');

    if (trackerOrderDateEl) trackerOrderDateEl.textContent = formatReadableDate(orderDate);
    if (trackerExpDateEl) trackerExpDateEl.textContent = formatReadableDate(expectedDeliveryDate);
    if (trackerStatusTextEl) trackerStatusTextEl.textContent = currentStage.name;
    if (trackerStatusBadgeEl) {
      trackerStatusBadgeEl.textContent = currentStage.name;
      trackerStatusBadgeEl.className = 'tracker-status-pill status-' + currentStage.id;
    }

    // 3. Delivered Banner
    const deliveredBanner = document.getElementById('tracker-delivered-banner');
    const deliveredDateDisplay = document.getElementById('tracker-delivered-date-display');
    if (deliveredBanner) {
      if (isDelivered) {
        deliveredBanner.style.display = 'flex';
        if (deliveredDateDisplay) {
          deliveredDateDisplay.textContent = formatReadableDate(expectedDeliveryDate);
        }
      } else {
        deliveredBanner.style.display = 'none';
      }
    }

    // 4. Progress Fill Bar
    const progressFill = document.getElementById('tracker-timeline-fill');
    if (progressFill) {
      const percentage = (currentStageIndex / (STAGES.length - 1)) * 100;
      progressFill.style.width = percentage + '%';
    }

    // 5. Timeline Stages List
    const timelineList = document.getElementById('tracker-timeline-list');
    if (timelineList) {
      let html = '';

      STAGES.forEach((stage, idx) => {
        let stateClass = 'pending';
        let badgeText = 'Upcoming';
        let badgeIcon = '';

        if (idx < currentStageIndex) {
          stateClass = 'completed';
          badgeText = 'Completed';
          badgeIcon = '<i class="fa-solid fa-check" aria-hidden="true"></i> ';
        } else if (idx === currentStageIndex) {
          stateClass = 'active';
          badgeText = 'In Progress';
          badgeIcon = '<i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i> ';
        }

        // Relevant date for this stage
        const milestoneDate = addCalendarDays(orderDate, stage.dayOffset);
        let dateText = '';
        if (stateClass === 'pending') {
          dateText = `Est. ${formatReadableDate(milestoneDate)}`;
        } else {
          dateText = formatReadableDate(milestoneDate);
        }

        html += `
          <li class="timeline-stage ${stateClass}" data-stage-index="${idx}">
            <div class="stage-icon-container">
              <span class="stage-icon-circle" aria-hidden="true">
                ${stateClass === 'completed' ? '<i class="fa-solid fa-check"></i>' : `<i class="${stage.icon}"></i>`}
              </span>
              <span class="stage-step-num">Stage ${idx + 1}</span>
            </div>
            <div class="stage-content">
              <h3 class="stage-name">${stage.name}</h3>
              <p class="stage-date">${dateText}</p>
              <span class="stage-status-badge ${stateClass}">
                ${badgeIcon}${badgeText}
              </span>
              <p class="stage-desc">${stage.desc}</p>
            </div>
          </li>
        `;
      });

      timelineList.innerHTML = html;
    }

    // 6. Simulator Controls Highlighting & Listeners
    const simPills = document.querySelectorAll('.btn-sim-pill');
    simPills.forEach(pill => {
      const pillDays = parseInt(pill.getAttribute('data-days'), 10);
      if (isSimulated && statusInfo.elapsedDays === pillDays) {
        pill.classList.add('active');
      } else if (isSimulated && pillDays === 3 && statusInfo.elapsedDays >= 2 && statusInfo.elapsedDays <= 4) {
        pill.classList.add('active');
      } else if (isSimulated && pillDays === 5 && statusInfo.elapsedDays >= 5 && statusInfo.elapsedDays <= 6) {
        pill.classList.add('active');
      } else if (isSimulated && pillDays === 7 && statusInfo.elapsedDays >= 7) {
        pill.classList.add('active');
      } else {
        pill.classList.remove('active');
      }

      // Re-bind click
      pill.onclick = function () {
        if (window.PKStorage && window.PKStorage.isAvailable()) {
          window.PKStorage.set(simKey, pillDays);
        }
        renderDeliveryTracker(order);
        if (window.PKComponents && typeof window.PKComponents.showNotification === 'function') {
          window.PKComponents.showNotification(`Simulated Delivery: Day ${pillDays} (${statusInfo.currentStage.name})`, 'info');
        }
      };
    });

    const resetBtn = document.getElementById('btn-sim-reset');
    if (resetBtn) {
      if (!isSimulated) {
        resetBtn.classList.add('active');
      } else {
        resetBtn.classList.remove('active');
      }

      resetBtn.onclick = function () {
        if (window.PKStorage && window.PKStorage.isAvailable()) {
          window.PKStorage.remove(simKey);
        }
        renderDeliveryTracker(order);
        if (window.PKComponents && typeof window.PKComponents.showNotification === 'function') {
          window.PKComponents.showNotification('Restored to real calendar tracking calculation.', 'success');
        }
      };
    }
  }

  /**
   * Formats a raw number into Indian Rupee currency notation.
   * e.g., 24995 -> "₹24,995"
   * 
   * @param {number} num 
   * @returns {string} Formatted currency string
   */
  function formatINR(num) {
    const val = Math.round(Number(num) || 0);
    return '₹' + val.toLocaleString('en-IN');
  }

  /**
   * Safely retrieves an order record by its reference code from LocalStorage.
   * 
   * @param {string} targetRef - Order reference string to search for
   * @returns {Object|null} Matching order record, or null if not found
   */
  function findOrderByRef(targetRef) {
    if (!window.PKStorage || !window.PKStorage.isAvailable()) {
      return null;
    }

    const cleanRef = String(targetRef || '').trim().toUpperCase();

    // 1. Check last placed order
    const lastOrder = window.PKStorage.get(LAST_ORDER_KEY, null);
    if (lastOrder && typeof lastOrder === 'object') {
      const lastRef = String(lastOrder.orderRef || '').trim().toUpperCase();
      if (!cleanRef || lastRef === cleanRef) {
        return lastOrder;
      }
    }

    // 2. Check orders history array
    if (cleanRef) {
      const history = window.PKStorage.get(ORDERS_HISTORY_KEY, []);
      if (Array.isArray(history)) {
        const found = history.find(item => {
          if (!item || typeof item !== 'object') return false;
          return String(item.orderRef || '').trim().toUpperCase() === cleanRef;
        });
        if (found) return found;
      }
    }

    return null;
  }

  /**
   * Copies the order reference code to the clipboard with visual and toast feedback.
   * 
   * @param {string} orderRef - Reference text to copy
   * @param {HTMLElement} copyBtn - Copy button element
   */
  function handleCopyReference(orderRef, copyBtn) {
    if (!orderRef || !copyBtn) return;

    function onCopySuccess() {
      copyBtn.classList.add('copied');
      copyBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i> Copied!';

      if (window.PKComponents && typeof window.PKComponents.showNotification === 'function') {
        window.PKComponents.showNotification(`Order reference ${orderRef} copied to clipboard!`, 'success');
      }

      setTimeout(() => {
        copyBtn.classList.remove('copied');
        copyBtn.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i> Copy';
      }, 2500);
    }

    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(orderRef).then(onCopySuccess).catch(() => {
        fallbackCopyText(orderRef, onCopySuccess);
      });
    } else {
      fallbackCopyText(orderRef, onCopySuccess);
    }
  }

  /**
   * Fallback execCommand clipboard copy for older browsers.
   */
  function fallbackCopyText(text, callback) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      if (callback) callback();
    } catch (e) {
      // Quiet fallback
    }
  }

  /**
   * Renders the order confirmation details into the page DOM.
   * 
   * @param {Object} order - Complete order record
   */
  function renderOrderDetails(order) {
    // Reference Code & Copy
    const refCodeEl = document.getElementById('order-ref-display');
    const copyBtn = document.getElementById('btn-copy-ref');
    if (refCodeEl) refCodeEl.textContent = order.orderRef;
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        handleCopyReference(order.orderRef, copyBtn);
      });
    }

    // Meta dates & method
    const dateEl = document.getElementById('order-date-display');
    const paymentEl = document.getElementById('order-payment-method-display');
    if (dateEl) dateEl.textContent = order.formattedDate || new Date(order.createdAt).toLocaleDateString('en-IN');
    if (paymentEl) paymentEl.textContent = order.payment?.methodName || 'Demo: Pay on Delivery';

    // Customer & Delivery Information
    const cust = order.customer || {};
    const nameEl = document.getElementById('customer-name-display');
    const emailEl = document.getElementById('customer-email-display');
    const phoneEl = document.getElementById('customer-phone-display');
    const addressEl = document.getElementById('customer-address-display');
    const notesRow = document.getElementById('customer-notes-row');
    const notesEl = document.getElementById('customer-notes-display');

    if (nameEl) nameEl.textContent = cust.fullName || 'Valued Customer';
    if (emailEl) emailEl.textContent = cust.email || '—';
    if (phoneEl) phoneEl.textContent = cust.phone || '—';

    if (addressEl) {
      const addrParts = [];
      if (cust.address1) addrParts.push(cust.address1);
      if (cust.address2) addrParts.push(cust.address2);
      if (cust.landmark) addrParts.push(`Near ${cust.landmark}`);
      if (cust.city) addrParts.push(cust.city);
      if (cust.state) addrParts.push(cust.state);
      if (cust.pincode) addrParts.push(`PIN: ${cust.pincode}`);
      addressEl.textContent = addrParts.join(', ') || 'Showroom Collection, Ludhiana';
    }

    if (notesRow && notesEl) {
      if (cust.notes && cust.notes.trim()) {
        notesEl.textContent = cust.notes.trim();
        notesRow.style.display = 'flex';
      } else {
        notesRow.style.display = 'none';
      }
    }

    // Itemized Table
    const tbody = document.getElementById('order-items-tbody');
    const countBadge = document.getElementById('order-items-count-badge');
    const subtotalEl = document.getElementById('order-subtotal');
    const grandTotalEl = document.getElementById('order-grand-total');

    if (tbody && Array.isArray(order.items)) {
      let tbodyHtml = '';
      order.items.forEach(item => {
        tbodyHtml += `
          <tr>
            <td>
              <div class="table-product-cell">
                <img 
                  src="${item.image || FALLBACK_IMAGE}" 
                  alt="${item.name}" 
                  class="table-product-img"
                  loading="lazy"
                  onerror="this.onerror=null; this.src='${FALLBACK_IMAGE}';"
                >
                <div class="table-product-meta">
                  <span class="table-product-brand">${item.brand}</span>
                  <h4 class="table-product-name">${item.name}</h4>
                </div>
              </div>
            </td>
            <td style="text-align: center;">${item.quantity}</td>
            <td style="text-align: right;">${formatINR(item.price)}</td>
            <td style="text-align: right; font-weight: var(--fw-bold);">${formatINR(item.subtotal || item.price * item.quantity)}</td>
          </tr>
        `;
      });
      tbody.innerHTML = tbodyHtml;
    }

    if (countBadge && order.pricing) {
      const count = order.pricing.itemCount || (order.items ? order.items.length : 1);
      countBadge.textContent = `(${count} ${count === 1 ? 'timepiece' : 'timepieces'})`;
    }

    if (subtotalEl && order.pricing) {
      subtotalEl.textContent = formatINR(order.pricing.subtotal);
    }

    if (grandTotalEl && order.pricing) {
      grandTotalEl.textContent = formatINR(order.pricing.total);
    }

    // Print Action
    const printBtn = document.getElementById('btn-print-order');
    if (printBtn) {
      printBtn.addEventListener('click', function () {
        window.print();
      });
    }

    // 7. Render Order Delivery Tracking Section
    renderDeliveryTracker(order);
  }

  /**
   * Initializes the confirmation page view.
   */
  function initOrderConfirmation() {
    const successView = document.getElementById('order-success-view');
    const notFoundView = document.getElementById('order-not-found-view');
    const invalidRefDisplay = document.getElementById('invalid-ref-display');

    // Parse ?ref=... parameter
    const params = new URLSearchParams(window.location.search);
    const refParam = params.get('ref');

    const order = findOrderByRef(refParam);

    if (!order) {
      // Order not located in storage
      if (successView) successView.style.display = 'none';
      if (notFoundView) notFoundView.style.display = 'block';
      if (invalidRefDisplay) {
        invalidRefDisplay.textContent = refParam ? `"${refParam}"` : '(No reference provided)';
      }
      return;
    }

    // Order found successfully
    if (notFoundView) notFoundView.style.display = 'none';
    if (successView) successView.style.display = 'block';

    renderOrderDetails(order);
  }

  // DOM ready hook
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initOrderConfirmation);
  } else {
    initOrderConfirmation();
  }

})();

