/**
 * ============================================================================
 * P. K. WATCH CO. — ADMIN PORTAL & AUTH CONTROLLER (admin.js)
 * Purpose:
 * Handles administrator authentication (duttp322@gmail.com / 123456), session
 * management, customer order processing, and new timepiece product uploads.
 * ============================================================================
 */

(function () {
  'use strict';

  // Configured Authorized Credentials
  const ADMIN_EMAIL = 'duttp322@gmail.com';
  const ADMIN_PASS = '123456';
  const AUTH_STORAGE_KEY = 'pk_admin_auth';
  const ORDERS_STORAGE_KEY = 'pk_demo_orders';
  const DEFAULT_WATCH_IMAGE = 'assets/images/products/watch-1.jpeg';

  let currentTab = 'orders';
  let ordersFilterStage = 'all';
  let ordersSearchQuery = '';
  let uploadedImageDataURL = '';

  /**
   * Currency formatter in INR.
   */
  function formatINR(num) {
    const val = Math.round(Number(num) || 0);
    return '₹' + val.toLocaleString('en-IN');
  }

  /**
   * Safe HTML escaping.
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

  /* ==========================================================================
     1. AUTHENTICATION & SESSION MANAGEMENT
     ========================================================================== */

  function isAuthenticated() {
    try {
      return sessionStorage.getItem(AUTH_STORAGE_KEY) === 'true';
    } catch (e) {
      return false;
    }
  }

  function setAuthenticated(status) {
    try {
      if (status) {
        sessionStorage.setItem(AUTH_STORAGE_KEY, 'true');
      } else {
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch (e) {
      console.warn('SessionStorage error:', e);
    }
  }

  function showAuthScreen() {
    const authScreen = document.getElementById('admin-auth-screen');
    const dashScreen = document.getElementById('admin-dashboard-screen');
    if (authScreen) authScreen.style.display = 'flex';
    if (dashScreen) dashScreen.style.display = 'none';
  }

  function showDashboardScreen() {
    const authScreen = document.getElementById('admin-auth-screen');
    const dashScreen = document.getElementById('admin-dashboard-screen');
    if (authScreen) authScreen.style.display = 'none';
    if (dashScreen) dashScreen.style.display = 'block';

    initDashboard();
  }

  function handleLoginSubmit(e) {
    e.preventDefault();
    const emailInput = document.getElementById('admin-email');
    const passInput = document.getElementById('admin-password');
    const errorAlert = document.getElementById('login-error-alert');

    const enteredEmail = (emailInput?.value || '').trim().toLowerCase();
    const enteredPass = (passInput?.value || '').trim();

    if (enteredEmail === ADMIN_EMAIL && enteredPass === ADMIN_PASS) {
      if (errorAlert) errorAlert.style.display = 'none';
      setAuthenticated(true);
      showDashboardScreen();
      if (window.PKComponents && window.PKComponents.showToast) {
        window.PKComponents.showToast('Welcome back, Administrator!', 'success');
      }
    } else {
      if (errorAlert) {
        errorAlert.style.display = 'block';
        errorAlert.innerHTML = `
          <i class="fa-solid fa-triangle-exclamation"></i> 
          <strong>Access Denied:</strong> Invalid administrator email or password.
        `;
      }
      if (passInput) passInput.value = '';
    }
  }

  function handleLogout() {
    setAuthenticated(false);
    showAuthScreen();
    if (window.PKComponents && window.PKComponents.showToast) {
      window.PKComponents.showToast('Signed out of Admin Panel.', 'info');
    }
  }

  /* ==========================================================================
     2. TAB SWITCHING
     ========================================================================== */

  function switchTab(tabId) {
    currentTab = tabId;
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-tab') === tabId);
    });

    document.querySelectorAll('.admin-tab-section').forEach(sec => {
      sec.classList.toggle('active', sec.id === `section-tab-${tabId}`);
    });

    if (tabId === 'orders') {
      renderOrdersSection();
    } else if (tabId === 'products') {
      renderProductsSection();
    }
  }

  /* ==========================================================================
     3. TAB A: CUSTOMER ORDERS MANAGEMENT
     ========================================================================== */

  function getAllOrders() {
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      const list = window.PKStorage.get(ORDERS_STORAGE_KEY, []);
      return Array.isArray(list) ? list : [];
    }
    return [];
  }

  function saveOrders(ordersList) {
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      window.PKStorage.set(ORDERS_STORAGE_KEY, ordersList);
    }
  }

  function renderOrdersSection() {
    const orders = getAllOrders();

    // 1. Update stats
    const totalOrders = orders.length;
    let totalRevenue = 0;
    let pendingCount = 0;
    let confirmedCount = 0;
    let deliveredCount = 0;

    orders.forEach(o => {
      totalRevenue += (o.pricing?.total || o.pricing?.subtotal || 0);
      const st = (o.deliveryStatus || o.status || '').toLowerCase();
      if (st.includes('placed') || !o.adminConfirmed) pendingCount++;
      if (o.adminConfirmed || st.includes('confirmed')) confirmedCount++;
      if (st.includes('delivered')) deliveredCount++;
    });

    const elTotal = document.getElementById('stat-total-orders');
    const elRev = document.getElementById('stat-total-revenue');
    const elPending = document.getElementById('stat-pending-orders');
    const elConfirmed = document.getElementById('stat-confirmed-orders');
    const elDelivered = document.getElementById('stat-delivered-orders');
    const ordersBadge = document.getElementById('orders-tab-count');

    if (elTotal) elTotal.textContent = totalOrders;
    if (elRev) elRev.textContent = formatINR(totalRevenue);
    if (elPending) elPending.textContent = pendingCount;
    if (elConfirmed) elConfirmed.textContent = confirmedCount;
    if (elDelivered) elDelivered.textContent = deliveredCount;
    if (ordersBadge) ordersBadge.textContent = totalOrders;

    // 2. Filter & render cards
    const filtered = orders.filter(order => {
      const st = (order.deliveryStatus || order.status || '').toLowerCase();
      if (ordersFilterStage === 'placed' && !st.includes('placed')) return false;
      if (ordersFilterStage === 'confirmed' && (!order.adminConfirmed && !st.includes('confirmed'))) return false;
      if (ordersFilterStage === 'shipped' && !st.includes('shipped')) return false;
      if (ordersFilterStage === 'out-for-delivery' && !st.includes('out for delivery')) return false;
      if (ordersFilterStage === 'delivered' && !st.includes('delivered')) return false;

      if (ordersSearchQuery) {
        const q = ordersSearchQuery.toLowerCase();
        const refM = (order.orderRef || '').toLowerCase().includes(q);
        const nameM = (order.customer?.fullName || '').toLowerCase().includes(q);
        const phoneM = (order.customer?.phone || '').toLowerCase().includes(q);
        const cityM = (order.customer?.city || '').toLowerCase().includes(q);
        const itemM = (order.items || []).some(i => (i.name || '').toLowerCase().includes(q));
        return refM || nameM || phoneM || cityM || itemM;
      }
      return true;
    });

    const container = document.getElementById('admin-orders-container');
    const emptyState = document.getElementById('admin-orders-empty');
    if (!container) return;

    if (filtered.length === 0) {
      container.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';

    container.innerHTML = filtered.map(order => {
      const cust = order.customer || {};
      const items = Array.isArray(order.items) ? order.items : [];
      const pricing = order.pricing || { total: 0 };
      const isConfirmed = order.adminConfirmed || (order.deliveryStatus || '').toLowerCase().includes('confirmed');

      const itemsHTML = items.map(item => `
        <div style="display: flex; align-items: center; gap: 12px; padding: 8px 10px; background: #FAF8F5; border: 1px solid var(--color-border); border-radius: var(--radius-xs); margin-bottom: 8px;">
          <img src="${escapeHTML(item.image || DEFAULT_WATCH_IMAGE)}" alt="" style="width: 48px; height: 48px; object-fit: contain; background: #fff; border: 1px solid var(--color-border); border-radius: 4px;">
          <div style="flex: 1; min-width: 0;">
            <span style="font-size: 0.6875rem; font-weight: var(--fw-bold); text-transform: uppercase; color: var(--color-brand);">${escapeHTML(item.brand || 'Luxury')}</span>
            <div style="font-size: 0.875rem; font-weight: var(--fw-semibold); color: var(--color-dark); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHTML(item.name || 'Watch')}</div>
            <div style="font-size: 0.6875rem; color: var(--color-text-secondary);">${escapeHTML(item.category || 'Timepiece')} &bull; ${escapeHTML(item.movement || 'Calibre')}</div>
          </div>
          <div style="text-align: right; flex-shrink: 0;">
            <div style="font-size: 0.75rem; color: var(--color-text-secondary);">${item.quantity || 1} &times; ${formatINR(item.price || 0)}</div>
            <div style="font-weight: var(--fw-bold); font-size: 0.875rem; color: var(--color-dark);">${formatINR((item.price || 0) * (item.quantity || 1))}</div>
          </div>
        </div>
      `).join('');

      return `
        <article class="admin-order-card" data-ref="${escapeHTML(order.orderRef)}">
          
          <div class="admin-order-header">
            <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
              <span style="font-family: monospace; font-weight: bold; background: #fff; border: 1px solid var(--color-border); padding: 4px 8px; border-radius: 4px;">
                ${escapeHTML(order.orderRef || 'PK-ORDER')}
              </span>
              <span style="font-size: var(--text-xs); color: var(--color-text-secondary);">
                <i class="fa-regular fa-calendar"></i> ${escapeHTML(order.formattedDate || order.formattedOrderDate || 'Recent')}
              </span>
              <span style="font-size: var(--text-xs); color: var(--color-champagne); font-weight: 600;">
                <i class="fa-solid fa-truck"></i> Expected: ${escapeHTML(order.formattedExpectedDeliveryDate || 'Within 7 Days')}
              </span>
            </div>

            <div>
              <span style="padding: 4px 10px; border-radius: 20px; font-size: 0.75rem; font-weight: bold; text-transform: uppercase; ${isConfirmed ? 'background: #DCFCE7; color: #166534;' : 'background: #FEF3C7; color: #92400E;'}">
                <i class="fa-solid ${isConfirmed ? 'fa-circle-check' : 'fa-clock'}"></i> ${escapeHTML(order.deliveryStatus || 'Order Placed')}
              </span>
            </div>
          </div>

          <div class="admin-order-body">
            <!-- Customer info -->
            <div style="border-right: 1px solid var(--color-border); padding-right: 20px;">
              <div style="font-size: 0.6875rem; font-weight: bold; text-transform: uppercase; color: var(--color-brand); margin-bottom: 10px;">
                <i class="fa-solid fa-user"></i> Customer &amp; Delivery Details
              </div>
              <div style="font-size: var(--text-sm); line-height: 1.6;">
                <div><strong>${escapeHTML(cust.fullName || 'Guest Customer')}</strong></div>
                <div>
                  <a href="tel:${escapeHTML(cust.phone || '')}" style="color: var(--color-brand); font-weight: 600; text-decoration: none;">
                    <i class="fa-solid fa-phone"></i> ${escapeHTML(cust.phone || 'N/A')}
                  </a>
                  <a href="https://wa.me/${(cust.phone || '').replace(/[^0-9]/g, '')}" target="_blank" style="margin-left: 8px; color: #16A34A; text-decoration: none; font-size: 0.8125rem;">
                    <i class="fa-brands fa-whatsapp"></i> WhatsApp
                  </a>
                </div>
                <div><a href="mailto:${escapeHTML(cust.email || '')}" style="color: var(--color-dark);">${escapeHTML(cust.email || 'N/A')}</a></div>
                <div style="background: #F7F5F0; border: 1px solid var(--color-border); padding: 8px 12px; border-radius: 4px; margin-top: 6px; font-size: 0.8125rem;">
                  ${escapeHTML(cust.address1 || '')}<br>
                  ${cust.address2 ? escapeHTML(cust.address2) + '<br>' : ''}
                  ${cust.landmark ? '<small>Landmark: ' + escapeHTML(cust.landmark) + '</small><br>' : ''}
                  ${escapeHTML(cust.city || 'Ludhiana')}, ${escapeHTML(cust.state || 'Punjab')} &ndash; ${escapeHTML(cust.pincode || '141001')}
                </div>
                ${cust.notes ? `<div style="background: #FFFBEB; border: 1px dashed #FCD34D; color: #92400E; padding: 6px 10px; border-radius: 4px; font-size: 0.75rem; margin-top: 6px;">Notes: &ldquo;${escapeHTML(cust.notes)}&rdquo;</div>` : ''}
                <div style="margin-top: 8px; font-size: 0.75rem; color: var(--color-text-secondary);">
                  Payment: <strong>${escapeHTML(order.payment?.methodName || 'COD / Showroom Pay')}</strong>
                </div>
              </div>
            </div>

            <!-- Ordered Items -->
            <div style="display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <div style="font-size: 0.6875rem; font-weight: bold; text-transform: uppercase; color: var(--color-brand); margin-bottom: 10px;">
                  <i class="fa-solid fa-bag-shopping"></i> Ordered Timepieces (${items.length})
                </div>
                ${itemsHTML}
              </div>

              <div style="display: flex; justify-content: space-between; align-items: baseline; border-top: 1px solid var(--color-border); padding-top: 10px; margin-top: 12px;">
                <span style="font-size: var(--text-sm); font-weight: bold; text-transform: uppercase;">Total Bill:</span>
                <span style="font-family: var(--font-heading); font-size: 1.25rem; font-weight: bold; color: var(--color-brand);">
                  ${formatINR(pricing.total || pricing.subtotal || 0)}
                </span>
              </div>
            </div>
          </div>

          <div class="admin-order-footer">
            <div style="display: flex; align-items: center; gap: 8px;">
              <span style="font-size: 0.75rem; font-weight: 600; color: var(--color-text-secondary);">Milestone:</span>
              <select class="order-stage-selector form-select" data-ref="${escapeHTML(order.orderRef)}" style="padding: 4px 8px; font-size: 0.75rem; width: auto;">
                <option value="Order Placed" ${order.deliveryStatus === 'Order Placed' ? 'selected' : ''}>Order Placed (Day 0)</option>
                <option value="Order Confirmed" ${order.deliveryStatus === 'Order Confirmed' ? 'selected' : ''}>Order Confirmed (Day 1)</option>
                <option value="Shipped" ${order.deliveryStatus === 'Shipped' ? 'selected' : ''}>Shipped (Days 2–4)</option>
                <option value="Out for Delivery" ${order.deliveryStatus === 'Out for Delivery' ? 'selected' : ''}>Out for Delivery (Days 5–6)</option>
                <option value="Delivered" ${order.deliveryStatus === 'Delivered' ? 'selected' : ''}>Delivered (Day 7+)</option>
              </select>
            </div>

            <div style="display: flex; gap: 8px;">
              <button type="button" class="btn btn-sm btn-action-confirm ${isConfirmed ? 'disabled' : ''}" data-ref="${escapeHTML(order.orderRef)}" style="background: ${isConfirmed ? '#E2E8F0' : '#15803D'}; color: ${isConfirmed ? '#64748B' : '#FFF'}; border: none; font-size: 0.75rem; font-weight: bold; padding: 6px 12px; border-radius: 4px;" ${isConfirmed ? 'disabled' : ''}>
                <i class="fa-solid ${isConfirmed ? 'fa-check-double' : 'fa-check'}"></i> ${isConfirmed ? 'Confirmed' : 'Confirm Order'}
              </button>

              <button type="button" class="btn btn-outline-dark btn-sm btn-print-order" onclick="window.print()" style="font-size: 0.75rem; padding: 6px 10px;">
                <i class="fa-solid fa-print"></i> Print
              </button>

              <button type="button" class="btn btn-outline-dark btn-sm btn-delete-order" data-ref="${escapeHTML(order.orderRef)}" style="color: #DC2626; border-color: #FCA5A5; font-size: 0.75rem; padding: 6px 10px;" title="Delete this order record">
                <i class="fa-solid fa-trash"></i>
              </button>
            </div>
          </div>

        </article>
      `;
    }).join('');

    bindOrdersEvents();
  }

  function bindOrdersEvents() {
    // 1. Confirm Button
    document.querySelectorAll('.btn-action-confirm:not(.disabled)').forEach(btn => {
      btn.addEventListener('click', function () {
        const ref = this.getAttribute('data-ref');
        const orders = getAllOrders();
        const o = orders.find(x => x.orderRef === ref);
        if (o) {
          o.adminConfirmed = true;
          o.deliveryStatus = 'Order Confirmed';
          saveOrders(orders);
          renderOrdersSection();
          if (window.PKComponents && window.PKComponents.showToast) {
            window.PKComponents.showToast(`Order ${ref} has been confirmed.`, 'success');
          }
        }
      });
    });

    // 2. Stage dropdown
    document.querySelectorAll('.order-stage-selector').forEach(sel => {
      sel.addEventListener('change', function () {
        const ref = this.getAttribute('data-ref');
        const val = this.value;
        const orders = getAllOrders();
        const o = orders.find(x => x.orderRef === ref);
        if (o) {
          o.deliveryStatus = val;
          if (val !== 'Order Placed') o.adminConfirmed = true;
          saveOrders(orders);
          renderOrdersSection();
          if (window.PKComponents && window.PKComponents.showToast) {
            window.PKComponents.showToast(`Order ${ref} updated to: ${val}`, 'success');
          }
        }
      });
    });

    // 3. Delete order
    document.querySelectorAll('.btn-delete-order').forEach(btn => {
      btn.addEventListener('click', function () {
        const ref = this.getAttribute('data-ref');
        if (confirm(`Are you sure you want to delete order record ${ref}?`)) {
          let orders = getAllOrders();
          orders = orders.filter(x => x.orderRef !== ref);
          saveOrders(orders);
          renderOrdersSection();
          if (window.PKComponents && window.PKComponents.showToast) {
            window.PKComponents.showToast(`Order ${ref} deleted.`, 'info');
          }
        }
      });
    });
  }

  /* ==========================================================================
     4. TAB B: UPLOAD NEW PRODUCTS
     ========================================================================== */

  function renderProductsSection() {
    renderInventoryTable();
  }

  function renderInventoryTable() {
    const tableBody = document.getElementById('inventory-table-tbody');
    if (!tableBody || !window.PKProducts) return;

    const allProducts = window.PKProducts.getAll();
    const customList = window.PKProducts.getCustomProducts ? window.PKProducts.getCustomProducts() : [];
    const customIds = new Set(customList.map(p => p.id));

    tableBody.innerHTML = allProducts.map((p, idx) => {
      const isCustom = customIds.has(p.id);
      const catMap = {
        'mens': "Men's Watches",
        'womens': "Women's Watches",
        'smartwatches': "Smartwatches",
        'clocks': "Clocks"
      };
      const catDisplay = catMap[p.category] || p.category || "Men's Watches";
      return `
        <tr>
          <td>
            <img src="${escapeHTML(p.image || DEFAULT_WATCH_IMAGE)}" alt="" class="inv-thumb" onerror="this.onerror=null; this.src='${DEFAULT_WATCH_IMAGE}';">
          </td>
          <td>
            <strong style="color: var(--color-brand); font-size: 0.75rem; text-transform: uppercase;">${escapeHTML(p.brand)}</strong><br>
            <span style="font-weight: 600; color: var(--color-dark);">${escapeHTML(p.name)}</span>
            ${isCustom ? '<br><span class="custom-badge"><i class="fa-solid fa-sparkles"></i> Custom Upload</span>' : ''}
          </td>
          <td>${escapeHTML(catDisplay)}</td>
          <td>${escapeHTML(p.movement || 'Calibre')} &bull; ${escapeHTML(p.caseDiameter || '42mm')}</td>
          <td><strong style="color: var(--color-dark);">${formatINR(p.price || 0)}</strong></td>
          <td>
            <a href="product.html?id=${encodeURIComponent(p.id)}" target="_blank" class="btn btn-outline-dark btn-sm" style="font-size: 0.75rem; padding: 4px 8px;" title="View on website">
              <i class="fa-solid fa-arrow-up-right-from-square"></i> View
            </a>
            ${isCustom ? `
              <button type="button" class="btn-delete-custom-prod" data-id="${escapeHTML(p.id)}" style="margin-left: 4px;" title="Delete uploaded timepiece">
                <i class="fa-solid fa-trash"></i>
              </button>
            ` : ''}
          </td>
        </tr>
      `;
    }).join('');

    // Bind custom delete buttons
    document.querySelectorAll('.btn-delete-custom-prod').forEach(btn => {
      btn.addEventListener('click', function () {
        const id = this.getAttribute('data-id');
        if (confirm('Are you sure you want to delete this custom uploaded product from the website?')) {
          if (window.PKProducts && window.PKProducts.deleteProduct(id)) {
            renderInventoryTable();
            if (window.PKComponents && window.PKComponents.showToast) {
              window.PKComponents.showToast('Product removed from catalogue.', 'info');
            }
          }
        }
      });
    });
  }

  function handleProductUploadSubmit(e) {
    e.preventDefault();

    const titleInput = document.getElementById('new-prod-title');
    const brandInput = document.getElementById('new-prod-brand');
    const customBrandInput = document.getElementById('new-prod-custom-brand');
    const catInput = document.getElementById('new-prod-category');
    const genderInput = document.getElementById('new-prod-gender');
    const priceInput = document.getElementById('new-prod-price');
    const movementInput = document.getElementById('new-prod-movement');
    const caseInput = document.getElementById('new-prod-case');
    const strapInput = document.getElementById('new-prod-strap');
    const waterInput = document.getElementById('new-prod-water');
    const descInput = document.getElementById('new-prod-desc');
    const featuredCheckbox = document.getElementById('new-prod-featured');
    const newArrivalCheckbox = document.getElementById('new-prod-new');

    const name = (titleInput?.value || '').trim();
    let brand = (brandInput?.value || '').trim();
    if (brand === 'Other' && customBrandInput) {
      brand = (customBrandInput.value || '').trim() || 'Luxury Timepiece';
    }
    const rawCategory = catInput?.value || "mens";
    const category = (window.PKProducts && typeof window.PKProducts.normalizeCategory === 'function')
      ? window.PKProducts.normalizeCategory(rawCategory)
      : rawCategory;
    const gender = genderInput?.value || 'Men';
    const price = parseInt(priceInput?.value, 10) || 0;
    const movement = (movementInput?.value || '').trim() || 'Precision Calibre';
    const caseDiameter = (caseInput?.value || '').trim() || '42mm';
    const strapMaterial = (strapInput?.value || '').trim() || 'Fine Horology Strap';
    const waterResistance = (waterInput?.value || '').trim() || '50m / 5 ATM';
    const description = (descInput?.value || '').trim() || `${brand} ${name} luxury timepiece. Curated horology collection at P. K. WATCH CO., Fountain Chowk, Ludhiana.`;
    const isFeatured = featuredCheckbox ? featuredCheckbox.checked : false;
    const isNew = newArrivalCheckbox ? newArrivalCheckbox.checked : true;

    if (!name || price <= 0) {
      alert('Please enter a valid product name and price.');
      return;
    }

    const imageFinal = uploadedImageDataURL || DEFAULT_WATCH_IMAGE;
    const uniqueId = 'pk-custom-' + Date.now();

    const newProduct = {
      id: uniqueId,
      name: name,
      brand: brand,
      category: category,
      gender: gender,
      price: price,
      originalPrice: Math.round(price * 1.15),
      image: imageFinal,
      images: [imageFinal],
      gallery: [imageFinal],
      description: description,
      movement: movement,
      caseDiameter: caseDiameter,
      strapMaterial: strapMaterial,
      waterResistance: waterResistance,
      warranty: '2 Years Manufacturer Warranty & 1 Year Showroom Support',
      inStock: true,
      featured: isFeatured,
      isNewArrival: isNew,
      badge: isNew ? 'New Arrival' : (isFeatured ? 'Featured' : null),
      rating: 4.8,
      reviewsCount: 1,
      sku: 'PK-' + brand.substring(0, 3).toUpperCase() + '-' + Math.floor(100 + Math.random() * 900)
    };

    if (window.PKProducts && typeof window.PKProducts.addProduct === 'function') {
      const saved = window.PKProducts.addProduct(newProduct);
      if (!saved) {
        alert('Could not save product to local storage (quota limit reached). Please try using a smaller image or clearing old test orders.');
        return;
      }

      // Reset form
      document.getElementById('upload-product-form').reset();
      uploadedImageDataURL = '';
      const previewImg = document.getElementById('image-upload-preview');
      const placeholder = document.getElementById('image-upload-placeholder');
      if (previewImg) {
        previewImg.src = '';
        previewImg.style.display = 'none';
      }
      if (placeholder) {
        placeholder.style.display = 'block';
      }

      renderInventoryTable();

      if (window.PKComponents && window.PKComponents.showToast) {
        window.PKComponents.showToast(`Timepiece "${name}" published to user panel!`, 'success');
      }

      // Smooth scroll to table
      const tbl = document.getElementById('inventory-table-card');
      if (tbl) tbl.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function handleImageFileSelected(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file (PNG, JPG, WEBP).');
      return;
    }

    const reader = new FileReader();
    reader.onload = function (evt) {
      const img = new Image();
      img.onload = function () {
        // Compress and downscale image to max 800x800 for optimal quality and small storage footprint (~35-50KB)
        const maxDim = 800;
        let w = img.width;
        let h = img.height;

        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);

        uploadedImageDataURL = canvas.toDataURL('image/jpeg', 0.82);

        const previewImg = document.getElementById('image-upload-preview');
        const placeholder = document.getElementById('image-upload-placeholder');
        if (previewImg) {
          previewImg.src = uploadedImageDataURL;
          previewImg.style.display = 'block';
        }
        if (placeholder) {
          placeholder.style.display = 'none';
        }
      };

      img.onerror = function () {
        uploadedImageDataURL = evt.target.result;
        const previewImg = document.getElementById('image-upload-preview');
        const placeholder = document.getElementById('image-upload-placeholder');
        if (previewImg) {
          previewImg.src = uploadedImageDataURL;
          previewImg.style.display = 'block';
        }
        if (placeholder) {
          placeholder.style.display = 'none';
        }
      };

      img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
  }

  /* ==========================================================================
     5. DASHBOARD BOOTSTRAP
     ========================================================================== */

  function initDashboard() {
    // 1. Tab buttons
    document.querySelectorAll('.admin-tab-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        switchTab(this.getAttribute('data-tab'));
      });
    });

    // 2. Orders Search
    const searchInp = document.getElementById('admin-orders-search');
    if (searchInp) {
      searchInp.addEventListener('input', function () {
        ordersSearchQuery = this.value.trim();
        renderOrdersSection();
      });
    }

    // 3. Orders Stage Filter Pills
    document.querySelectorAll('.stage-pill-btn').forEach(btn => {
      btn.addEventListener('click', function () {
        document.querySelectorAll('.stage-pill-btn').forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        ordersFilterStage = this.getAttribute('data-stage') || 'all';
        renderOrdersSection();
      });
    });

    // 3b. Clear All Orders History Button
    const clearBtn = document.getElementById('btn-clear-all-orders');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        if (confirm('Are you sure you want to clear all customer orders history? This will remove all order records.')) {
          saveOrders([]);
          if (window.PKStorage && window.PKStorage.isAvailable()) {
            window.PKStorage.remove('pk_last_demo_order');
          }
          renderOrdersSection();
          if (window.PKComponents && window.PKComponents.showToast) {
            window.PKComponents.showToast('All customer order records have been cleared.', 'info');
          }
        }
      });
    }

    // 4. Product Upload Form
    const uploadForm = document.getElementById('upload-product-form');
    if (uploadForm) {
      uploadForm.addEventListener('submit', handleProductUploadSubmit);
    }

    // 5. Image File Input
    const fileInput = document.getElementById('new-prod-image-file');
    if (fileInput) {
      fileInput.addEventListener('change', handleImageFileSelected);
    }

    // 6. Brand dropdown custom toggle
    const brandSel = document.getElementById('new-prod-brand');
    const customBrandWrap = document.getElementById('custom-brand-wrap');
    if (brandSel && customBrandWrap) {
      brandSel.addEventListener('change', function () {
        customBrandWrap.style.display = (this.value === 'Other') ? 'block' : 'none';
      });
    }

    // 7. Initial render
    switchTab('orders');
  }

  /* ==========================================================================
     6. INITIALIZATION
     ========================================================================== */

  function init() {
    // 1. Password visibility toggle
    const togglePwdBtn = document.getElementById('btn-toggle-login-pwd');
    const pwdInput = document.getElementById('admin-password');
    if (togglePwdBtn && pwdInput) {
      togglePwdBtn.addEventListener('click', function () {
        const isPwd = pwdInput.type === 'password';
        pwdInput.type = isPwd ? 'text' : 'password';
        this.innerHTML = isPwd ? '<i class="fa-solid fa-eye-slash"></i>' : '<i class="fa-solid fa-eye"></i>';
      });
    }

    // 2. Login form submission
    const loginForm = document.getElementById('admin-login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', handleLoginSubmit);
    }

    // 3. Logout button
    const logoutBtn = document.getElementById('btn-admin-logout');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', handleLogout);
    }

    // 4. Check initial auth state
    if (isAuthenticated()) {
      showDashboardScreen();
    } else {
      showAuthScreen();
    }
  }

  document.addEventListener('DOMContentLoaded', init);

})();

