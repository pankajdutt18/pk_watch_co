/**
 * ============================================================================
 * P. K. WATCH CO. — SHOPPING CART CONTROLLER (cart.js)
 * Phase 5: Complete Cart & Wishlist Pages
 * 
 * Purpose:
 * Powers the shopping cart page (cart.html). Reads cart items from LocalStorage
 * ('pk_cart_items'), validates them against the central product master dataset,
 * handles quantity increment/decrement, single-item removal, full cart clearing
 * with accessible confirmation, order subtotal/total calculations, and live header
 * badge synchronization.
 * ============================================================================
 */

(function () {
  'use strict';

  const CART_STORAGE_KEY = 'pk_cart_items';
  const FALLBACK_IMAGE = 'assets/images/products/product-fossil.svg';

  /**
   * Safely retrieves, validates, and synchronizes cart items from LocalStorage.
   * Handles corrupted JSON, invalid IDs, missing references, and negative/zero quantities.
   * 
   * @returns {Array<Object>} Validated cart items
   */
  function getValidatedCart() {
    if (!window.PKStorage || !window.PKStorage.isAvailable()) {
      return [];
    }

    const raw = window.PKStorage.get(CART_STORAGE_KEY, []);
    if (!Array.isArray(raw)) {
      window.PKStorage.set(CART_STORAGE_KEY, []);
      return [];
    }

    const validated = [];
    let needsPersistenceSync = false;

    raw.forEach(item => {
      if (!item || typeof item !== 'object') {
        needsPersistenceSync = true;
        return;
      }

      const itemId = String(item.id || '').trim();
      if (!itemId) {
        needsPersistenceSync = true;
        return;
      }

      // Re-synchronize against master product catalog if available
      let masterProduct = null;
      if (window.PKProducts && typeof window.PKProducts.getById === 'function') {
        masterProduct = window.PKProducts.getById(itemId);
      }

      // Quantity validation: positive integer >= 1
      let qty = parseInt(item.quantity, 10);
      if (isNaN(qty) || qty < 1) {
        qty = 1;
        needsPersistenceSync = true;
      }

      if (masterProduct) {
        // Authoritative data from master catalog
        validated.push({
          id: masterProduct.id,
          name: masterProduct.name,
          brand: masterProduct.brand,
          price: Number(masterProduct.price) || 0,
          image: masterProduct.image || FALLBACK_IMAGE,
          quantity: qty
        });
      } else if (typeof item.price === 'number' && !isNaN(item.price) && item.name) {
        // Retain valid item even if catalog didn't resolve
        validated.push({
          id: itemId,
          name: String(item.name),
          brand: String(item.brand || 'Luxury Watch'),
          price: Number(item.price),
          image: item.image || FALLBACK_IMAGE,
          quantity: qty
        });
      } else {
        // Unusable or corrupted reference — discarded safely
        needsPersistenceSync = true;
      }
    });

    // Save cleaned collection back if any corruption was filtered
    if (needsPersistenceSync) {
      window.PKStorage.set(CART_STORAGE_KEY, validated);
    }

    return validated;
  }

  /**
   * Persists an updated cart collection to LocalStorage and triggers count sync.
   * 
   * @param {Array<Object>} cart - Array of cart item objects
   */
  function saveCart(cart) {
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      window.PKStorage.set(CART_STORAGE_KEY, cart);
    }
    syncBadges();
  }

  /**
   * Triggers global header and navigation badge counter updates.
   */
  function syncBadges() {
    if (window.PKComponents && typeof window.PKComponents.updateHeaderCounts === 'function') {
      window.PKComponents.updateHeaderCounts();
    }
  }

  /**
   * Displays accessible toast notification feedback.
   * 
   * @param {string} msg - User-facing message
   * @param {'success'|'info'|'error'} type - Notification style
   */
  function notify(msg, type = 'info') {
    if (window.PKComponents && typeof window.PKComponents.showToast === 'function') {
      window.PKComponents.showToast(msg, type);
    }
  }

  /**
   * Formats numeric amount to Indian Rupee (INR) notation.
   * 
   * @param {number} amount - Numeric value
   * @returns {string} Formatted INR string (e.g. ₹12,999)
   */
  function formatPrice(amount) {
    if (window.PKProducts && typeof window.PKProducts.formatINR === 'function') {
      return window.PKProducts.formatINR(amount);
    }
    return '₹' + amount.toLocaleString('en-IN');
  }

  /**
   * Renders the complete shopping cart DOM (items, totals, and empty states).
   */
  function renderCart() {
    const items = getValidatedCart();
    const contentWrapper = document.getElementById('cart-content-wrapper');
    const emptyState = document.getElementById('cart-empty-state');
    const itemsContainer = document.getElementById('cart-items-container');
    const countBadge = document.getElementById('cart-items-count-badge');

    // 1. Calculate Totals
    const totalUnits = items.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 1), 0);
    const subtotal = items.reduce((sum, item) => sum + (Number(item.price) * (parseInt(item.quantity, 10) || 1)), 0);

    // 2. Update Header Status Pill
    if (countBadge) {
      if (items.length === 0) {
        countBadge.textContent = '0 Items';
      } else {
        const noun = totalUnits === 1 ? 'Timepiece' : 'Timepieces';
        countBadge.textContent = `${totalUnits} ${noun}`;
      }
    }

    // 3. Handle Empty State
    if (items.length === 0) {
      if (contentWrapper) contentWrapper.style.display = 'none';
      if (emptyState) emptyState.classList.add('visible');
      syncBadges();
      return;
    }

    // 4. Show Active Cart
    if (emptyState) emptyState.classList.remove('visible');
    if (contentWrapper) contentWrapper.style.display = 'block';

    // 5. Render Cart Items
    if (itemsContainer) {
      itemsContainer.innerHTML = items.map(item => {
        const itemQty = parseInt(item.quantity, 10) || 1;
        const itemSubtotal = item.price * itemQty;
        const formattedUnitPrice = formatPrice(item.price);
        const formattedSubtotal = formatPrice(itemSubtotal);
        const detailUrl = `product.html?id=${encodeURIComponent(item.id)}`;

        return `
          <article class="cart-item-card" data-id="${item.id}">
            
            <!-- 1. Product Presentation (Image + Meta) -->
            <div class="cart-item-product">
              <a href="${detailUrl}" class="cart-item-image-box" aria-label="View ${item.name} details">
                <img 
                  src="${item.image || FALLBACK_IMAGE}" 
                  alt="${item.brand} - ${item.name}" 
                  loading="lazy" 
                  width="84" 
                  height="84"
                  onerror="this.src='${FALLBACK_IMAGE}'"
                >
              </a>
              <div class="cart-item-meta">
                <span class="cart-item-brand">${item.brand}</span>
                <h2 class="cart-item-name">
                  <a href="${detailUrl}">${item.name}</a>
                </h2>
                <span class="cart-item-price-mobile">${formattedUnitPrice} each</span>
                <span class="cart-item-assurance">
                  <i class="fa-solid fa-shield-halved" aria-hidden="true"></i>
                  Showroom Inspected
                </span>
              </div>
            </div>

            <!-- 2. Unit Price (Desktop Column) -->
            <div class="cart-item-price">
              ${formattedUnitPrice}
            </div>

            <!-- 3. Quantity Controls -->
            <div class="cart-item-quantity">
              <div class="cart-quantity-group" role="group" aria-label="Quantity for ${item.name}">
                <button 
                  type="button" 
                  class="cart-qty-btn cart-qty-minus" 
                  data-action="minus" 
                  data-id="${item.id}"
                  aria-label="Decrease quantity of ${item.name}"
                  ${itemQty <= 1 ? 'disabled aria-disabled="true"' : ''}
                >
                  <i class="fa-solid fa-minus" aria-hidden="true"></i>
                </button>
                <input 
                  type="number" 
                  class="cart-qty-input" 
                  data-id="${item.id}"
                  value="${itemQty}" 
                  min="1" 
                  step="1"
                  inputmode="numeric"
                  aria-label="Current quantity of ${item.name}"
                >
                <button 
                  type="button" 
                  class="cart-qty-btn cart-qty-plus" 
                  data-action="plus" 
                  data-id="${item.id}"
                  aria-label="Increase quantity of ${item.name}"
                >
                  <i class="fa-solid fa-plus" aria-hidden="true"></i>
                </button>
              </div>
            </div>

            <!-- 4. Item Subtotal -->
            <div class="cart-item-subtotal">
              ${formattedSubtotal}
            </div>

            <!-- 5. Remove Action -->
            <div class="cart-item-action">
              <button 
                type="button" 
                class="cart-item-remove-btn" 
                data-action="remove" 
                data-id="${item.id}"
                data-name="${item.name}"
                aria-label="Remove ${item.name} from shopping cart"
                title="Remove from bag"
              >
                <i class="fa-regular fa-trash-can" aria-hidden="true"></i>
              </button>
            </div>

          </article>
        `;
      }).join('');
    }

    // 6. Update Summary Sidebar
    const summaryItemsCountEl = document.getElementById('summary-items-count');
    const summarySubtotalEl = document.getElementById('summary-subtotal');
    const summaryTotalEl = document.getElementById('summary-total');

    if (summaryItemsCountEl) summaryItemsCountEl.textContent = totalUnits;
    if (summarySubtotalEl) summarySubtotalEl.textContent = formatPrice(subtotal);
    if (summaryTotalEl) summaryTotalEl.textContent = formatPrice(subtotal);

    syncBadges();
  }

  /**
   * Increases the quantity of a specific cart item by 1.
   */
  function handleQuantityPlus(productId) {
    const cart = getValidatedCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity = (parseInt(item.quantity, 10) || 1) + 1;
    saveCart(cart);
    renderCart();
  }

  /**
   * Decreases the quantity of a specific cart item by 1.
   * Strictly enforces a minimum quantity of 1 (never falls below 1 via minus control).
   */
  function handleQuantityMinus(productId) {
    const cart = getValidatedCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    const currentQty = parseInt(item.quantity, 10) || 1;
    if (currentQty > 1) {
      item.quantity = currentQty - 1;
      saveCart(cart);
      renderCart();
    }
  }

  /**
   * Handles direct manual keyboard input into the quantity input field.
   */
  function handleQuantityManual(productId, rawVal) {
    let num = parseInt(rawVal, 10);
    if (isNaN(num) || num < 1) num = 1;

    const cart = getValidatedCart();
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity = num;
    saveCart(cart);
    renderCart();
  }

  /**
   * Removes a single product item from the shopping cart.
   */
  function handleRemoveItem(productId, productName) {
    let cart = getValidatedCart();
    const itemToRemove = cart.find(i => i.id === productId);
    const displayName = productName || (itemToRemove ? itemToRemove.name : 'Timepiece');

    cart = cart.filter(i => i.id !== productId);
    saveCart(cart);
    renderCart();
    notify(`Removed ${displayName} from your shopping bag.`, 'info');
  }

  /**
   * Clears the entire cart after user confirmation.
   */
  function handleClearAllCart() {
    saveCart([]);
    renderCart();
    notify('Your shopping bag has been cleared.', 'info');
  }

  /**
   * Sets up accessible modal dialogues for Clear Cart confirmation & Checkout preview.
   */
  function initModals() {
    // 1. Clear Cart Confirmation Modal
    const clearModal = document.getElementById('clear-cart-modal');
    const openClearBtn = document.getElementById('btn-clear-cart');
    const cancelClearBtn = document.getElementById('btn-cancel-clear');
    const confirmClearBtn = document.getElementById('btn-confirm-clear');

    function openClearModal() {
      if (clearModal) {
        clearModal.classList.add('active');
        clearModal.setAttribute('aria-hidden', 'false');
        if (cancelClearBtn) cancelClearBtn.focus();
      }
    }

    function closeClearModal() {
      if (clearModal) {
        clearModal.classList.remove('active');
        clearModal.setAttribute('aria-hidden', 'true');
        if (openClearBtn) openClearBtn.focus();
      }
    }

    if (openClearBtn) openClearBtn.addEventListener('click', openClearModal);
    if (cancelClearBtn) cancelClearBtn.addEventListener('click', closeClearModal);
    if (confirmClearBtn) {
      confirmClearBtn.addEventListener('click', () => {
        closeClearModal();
        handleClearAllCart();
      });
    }

    // Close modal on backdrop click
    document.querySelectorAll('.pk-modal-backdrop').forEach(backdrop => {
      backdrop.addEventListener('click', function (e) {
        if (e.target === this) {
          closeClearModal();
        }
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeClearModal();
      }
    });
  }

  /**
   * Sets up delegated event listeners for cart interaction controls.
   */
  function initCartEventListeners() {
    const itemsContainer = document.getElementById('cart-items-container');
    if (!itemsContainer) return;

    // Delegated click handler
    itemsContainer.addEventListener('click', function (e) {
      const targetBtn = e.target.closest('button');
      if (!targetBtn) return;

      const action = targetBtn.getAttribute('data-action');
      const productId = targetBtn.getAttribute('data-id');

      if (!action || !productId) return;

      if (action === 'plus') {
        handleQuantityPlus(productId);
      } else if (action === 'minus') {
        handleQuantityMinus(productId);
      } else if (action === 'remove') {
        const productName = targetBtn.getAttribute('data-name');
        handleRemoveItem(productId, productName);
      }
    });

    // Delegated change/blur handler on quantity inputs
    itemsContainer.addEventListener('change', function (e) {
      if (e.target && e.target.classList.contains('cart-qty-input')) {
        const productId = e.target.getAttribute('data-id');
        handleQuantityManual(productId, e.target.value);
      }
    });
  }

  /**
   * Initial boot on DOM ready.
   */
  document.addEventListener('DOMContentLoaded', function () {
    renderCart();
    initCartEventListeners();
    initModals();

    // Cross-tab synchronization
    window.addEventListener('storage', function (e) {
      if (e.key === CART_STORAGE_KEY) {
        renderCart();
      }
    });
  });

})();

