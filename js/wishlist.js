/**
 * ============================================================================
 * P. K. WATCH CO. — WISHLIST CONTROLLER (wishlist.js)
 * Phase 5: Complete Cart & Wishlist Pages
 * 
 * Purpose:
 * Powers the saved wishlist page (wishlist.html). Reads saved product IDs
 * from LocalStorage ('pk_wishlist_items'), resolves each against the central
 * product master dataset (PKProducts), renders responsive product cards, handles
 * single-item removal, Add to Cart (incrementing quantity without duplicating),
 * preserves independent cart/wishlist state, and updates live header counts.
 * ============================================================================
 */

(function () {
  'use strict';

  const WISHLIST_STORAGE_KEY = 'pk_wishlist_items';
  const CART_STORAGE_KEY = 'pk_cart_items';
  const FALLBACK_IMAGE = 'assets/images/products/product-fossil.svg';

  /**
   * Safely retrieves and resolves saved wishlist products.
   * Handles array of strings or objects, deduplicates IDs, and excludes invalid references.
   * 
   * @returns {Array<Object>} Validated product objects from PKProducts
   */
  function getValidatedWishlistProducts() {
    if (!window.PKStorage || !window.PKStorage.isAvailable() || !window.PKProducts) {
      return [];
    }

    const raw = window.PKStorage.get(WISHLIST_STORAGE_KEY, []);
    if (!Array.isArray(raw)) {
      window.PKStorage.set(WISHLIST_STORAGE_KEY, []);
      return [];
    }

    // Safely extract string IDs and deduplicate
    const uniqueIds = new Set();
    raw.forEach(entry => {
      const id = typeof entry === 'string' ? entry : (entry && entry.id);
      if (id && typeof id === 'string') {
        uniqueIds.add(id.trim());
      }
    });

    const validProducts = [];
    const validIds = [];

    uniqueIds.forEach(id => {
      const product = window.PKProducts.getById(id);
      if (product) {
        validProducts.push(product);
        validIds.push(product.id);
      }
    });

    // Clean up stored array if any corrupted/dead references were filtered
    if (validIds.length !== raw.length) {
      window.PKStorage.set(WISHLIST_STORAGE_KEY, validIds);
    }

    return validProducts;
  }

  /**
   * Persists an updated list of wishlist product IDs to LocalStorage.
   * 
   * @param {Array<string>} ids - Array of product IDs
   */
  function saveWishlistIds(ids) {
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      window.PKStorage.set(WISHLIST_STORAGE_KEY, ids);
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
   * Displays accessible feedback toast notification.
   * 
   * @param {string} msg - User-facing text
   * @param {'success'|'info'|'error'} type - Notification style
   */
  function notify(msg, type = 'info') {
    if (window.PKComponents && typeof window.PKComponents.showToast === 'function') {
      window.PKComponents.showToast(msg, type);
    }
  }

  /**
   * Formats numeric price to Indian Rupee (INR) notation.
   */
  function formatPrice(amount) {
    if (window.PKProducts && typeof window.PKProducts.formatINR === 'function') {
      return window.PKProducts.formatINR(amount);
    }
    return '₹' + amount.toLocaleString('en-IN');
  }

  /**
   * Renders the complete wishlist DOM (grid, action bar, and empty state).
   */
  function renderWishlist() {
    const products = getValidatedWishlistProducts();
    const contentWrapper = document.getElementById('wishlist-content-wrapper');
    const emptyState = document.getElementById('wishlist-empty-state');
    const grid = document.getElementById('wishlist-grid');
    const countBadge = document.getElementById('wishlist-count-badge');
    const countSummaryText = document.getElementById('wishlist-count-summary');

    // 1. Update Heading Status Pill & Action Bar
    if (countBadge) {
      if (products.length === 0) {
        countBadge.textContent = '0 Saved';
      } else {
        const noun = products.length === 1 ? 'Timepiece' : 'Timepieces';
        countBadge.textContent = `${products.length} ${noun} Saved`;
      }
    }

    if (countSummaryText) {
      const noun = products.length === 1 ? 'timepiece' : 'timepieces';
      countSummaryText.textContent = `Showing ${products.length} saved ${noun}`;
    }

    // 2. Handle Empty State
    if (products.length === 0) {
      if (contentWrapper) contentWrapper.style.display = 'none';
      if (emptyState) emptyState.classList.add('visible');
      syncBadges();
      return;
    }

    // 3. Show Active Content
    if (emptyState) emptyState.classList.remove('visible');
    if (contentWrapper) contentWrapper.style.display = 'block';

    // 4. Render Wishlist Cards
    if (grid) {
      grid.innerHTML = products.map(p => {
        const detailUrl = `product.html?id=${encodeURIComponent(p.id)}`;
        const formattedPrice = formatPrice(p.price);
        const specSummary = [p.movement, p.caseDiameter].filter(Boolean).join(' &bull; ');

        return `
          <article class="product-card wishlist-card" data-id="${p.id}">
            
            <!-- Media & Quick Remove -->
            <div class="product-media">
              ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
              
              <button 
                type="button" 
                class="wishlist-card-remove-btn" 
                data-action="remove-wishlist" 
                data-id="${p.id}"
                data-name="${p.name}"
                aria-label="Remove ${p.name} from your wishlist"
                title="Remove from wishlist"
              >
                <i class="fa-solid fa-xmark" aria-hidden="true"></i>
              </button>

              <a href="${detailUrl}" aria-label="View ${p.name} specifications">
                <img 
                  src="${p.image || FALLBACK_IMAGE}" 
                  alt="${p.brand} - ${p.name}" 
                  loading="lazy" 
                  width="400" 
                  height="400"
                  onerror="this.src='${FALLBACK_IMAGE}'"
                >
              </a>
            </div>

            <!-- Details -->
            <div class="product-details">
              <span class="product-brand">${p.brand}</span>
              <h2 class="product-name">
                <a href="${detailUrl}">${p.name}</a>
              </h2>
              
              ${specSummary ? `<small class="wishlist-card-spec">${specSummary}</small>` : ''}
              
              <div class="product-price">
                ${formattedPrice}
              </div>

              <!-- Action Buttons -->
              <div class="wishlist-card-actions">
                <button 
                  type="button" 
                  class="btn btn-primary btn-wishlist-add-cart" 
                  data-action="add-to-cart" 
                  data-id="${p.id}"
                  data-name="${p.name}"
                  aria-label="Add ${p.name} to shopping bag"
                >
                  <i class="fa-solid fa-bag-shopping" aria-hidden="true"></i>
                  Add to Bag
                </button>
                <a href="${detailUrl}" class="btn btn-secondary btn-wishlist-details">
                  Details
                </a>
              </div>

            </div>

          </article>
        `;
      }).join('');
    }

    syncBadges();
  }

  /**
   * Removes a product from the wishlist.
   * Strictly preserves cart items.
   */
  function handleRemoveWishlist(productId, productName) {
    if (!window.PKStorage || !window.PKStorage.isAvailable()) return;

    let raw = window.PKStorage.get(WISHLIST_STORAGE_KEY, []);
    if (!Array.isArray(raw)) raw = [];

    // Filter out item
    const updatedIds = raw
      .map(entry => typeof entry === 'string' ? entry : (entry && entry.id))
      .filter(id => id && String(id).trim() !== String(productId).trim());

    saveWishlistIds(updatedIds);
    renderWishlist();
    notify(`Removed ${productName || 'Timepiece'} from your wishlist.`, 'info');
  }

  /**
   * Adds a wishlist product to the shopping cart.
   * - Increments quantity if already in cart.
   * - Strictly preserves the product in the wishlist (does NOT auto-remove).
   */
  function handleAddToCart(productId, productName) {
    if (!window.PKStorage || !window.PKStorage.isAvailable() || !window.PKProducts) return;

    const product = window.PKProducts.getById(productId);
    if (!product) return;

    let cart = window.PKStorage.get(CART_STORAGE_KEY, []);
    if (!Array.isArray(cart)) cart = [];

    const existing = cart.find(item => item && item.id === product.id);

    if (existing) {
      existing.quantity = (parseInt(existing.quantity, 10) || 1) + 1;
    } else {
      cart.push({
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: Number(product.price) || 0,
        image: product.image || FALLBACK_IMAGE,
        quantity: 1
      });
    }

    window.PKStorage.set(CART_STORAGE_KEY, cart);
    syncBadges();
    notify(`Added ${product.name} to your shopping bag.`, 'success');
  }

  /**
   * Sets up delegated event listeners on the wishlist product grid.
   */
  function initWishlistEventListeners() {
    const grid = document.getElementById('wishlist-grid');
    if (!grid) return;

    grid.addEventListener('click', function (e) {
      const targetBtn = e.target.closest('button');
      if (!targetBtn) return;

      const action = targetBtn.getAttribute('data-action');
      const productId = targetBtn.getAttribute('data-id');
      const productName = targetBtn.getAttribute('data-name');

      if (!action || !productId) return;

      if (action === 'remove-wishlist') {
        handleRemoveWishlist(productId, productName);
      } else if (action === 'add-to-cart') {
        handleAddToCart(productId, productName);
      }
    });
  }

  /**
   * Initial boot on DOM ready.
   */
  document.addEventListener('DOMContentLoaded', function () {
    renderWishlist();
    initWishlistEventListeners();

    // Cross-tab synchronization
    window.addEventListener('storage', function (e) {
      if (e.key === WISHLIST_STORAGE_KEY || e.key === CART_STORAGE_KEY) {
        renderWishlist();
      }
    });
  });

})();

