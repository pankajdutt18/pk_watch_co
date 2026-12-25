/**
 * ============================================================================
 * P. K. WATCH CO. — PRODUCT DETAILS CONTROLLER (product.js)
 * Phase 4: Individual Product Details Pages
 * 
 * Purpose:
 * Dynamically displays the individual timepiece details based on the URL
 * query parameter (?id=...). Manages image gallery thumbnail selection,
 * specifications rendering, quantity controls, Add to Cart (LocalStorage),
 * Wishlist toggling, related products, and missing-product error handling.
 * ============================================================================
 */

(function () {
  'use strict';

  const WISHLIST_STORAGE_KEY = 'pk_wishlist_items';
  const CART_STORAGE_KEY = 'pk_cart_items';
  const FALLBACK_IMAGE = 'assets/images/products/product-fossil.svg';

  // State
  let currentProduct = null;
  let currentQuantity = 1;
  let notificationTimeout = null;

  /**
   * Helper: Retrieve wishlist product IDs from LocalStorage.
   */
  function getWishlistItems() {
    if (!window.PKStorage || !window.PKStorage.isAvailable()) return [];
    const items = window.PKStorage.get(WISHLIST_STORAGE_KEY, []);
    return Array.isArray(items) ? items : [];
  }

  /**
   * Helper: Save wishlist product IDs to LocalStorage.
   */
  function setWishlistItems(items) {
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      window.PKStorage.set(WISHLIST_STORAGE_KEY, items);
    }
  }

  /**
   * Helper: Retrieve cart items from LocalStorage.
   */
  function getCartItems() {
    if (!window.PKStorage || !window.PKStorage.isAvailable()) return [];
    const items = window.PKStorage.get(CART_STORAGE_KEY, []);
    return Array.isArray(items) ? items : [];
  }

  /**
   * Helper: Save cart items to LocalStorage.
   */
  function setCartItems(items) {
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      window.PKStorage.set(CART_STORAGE_KEY, items);
    }
  }

  /**
   * Updates the header badges for Cart and Wishlist across desktop and mobile.
   */
  function syncHeaderBadges() {
    if (window.PKComponents && typeof window.PKComponents.updateHeaderCounts === 'function') {
      window.PKComponents.updateHeaderCounts();
      return;
    }
    // Fallback if PKComponents not yet initialized
    const wishlist = getWishlistItems();
    document.querySelectorAll('.wishlist-badge-count').forEach(badge => {
      badge.textContent = wishlist.length;
      badge.setAttribute('aria-label', `${wishlist.length} items in wishlist`);
    });

    const cart = getCartItems();
    const totalQty = cart.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 1), 0);
    document.querySelectorAll('.cart-badge-count').forEach(badge => {
      badge.textContent = totalQty;
      badge.setAttribute('aria-label', `${totalQty} items in cart`);
    });
  }

  /**
   * Shows a friendly toast notification under the purchase controls.
   */
  function showNotification(message, type = 'success') {
    const banner = document.getElementById('product-notification-banner');
    if (!banner) return;

    clearTimeout(notificationTimeout);

    banner.className = `product-notification-banner ${type}`;
    banner.style.display = 'flex';
    const iconClass = type === 'success' ? 'fa-solid fa-circle-check' : 'fa-solid fa-circle-info';
    banner.innerHTML = `
      <i class="${iconClass}" aria-hidden="true"></i>
      <span>${message}</span>
    `;

    notificationTimeout = setTimeout(() => {
      banner.style.display = 'none';
      banner.className = 'product-notification-banner';
    }, 3500);
  }

  /**
   * Renders the breadcrumbs for the current product.
   */
  function renderBreadcrumbs(product) {
    const container = document.getElementById('product-breadcrumbs');
    if (!container) return;

    const matchedBrand = window.PKProducts && window.PKProducts.getBrands 
      ? window.PKProducts.getBrands().find(b => b.name.toLowerCase() === product.brand.toLowerCase()) 
      : null;
    const brandParam = matchedBrand ? matchedBrand.query : encodeURIComponent(product.brand.toLowerCase());

    container.innerHTML = `
      <span class="breadcrumb-item"><a href="index.html">Home</a></span>
      <span class="breadcrumb-sep"><i class="fa-solid fa-chevron-right"></i></span>
      <span class="breadcrumb-item"><a href="shop.html">Shop</a></span>
      <span class="breadcrumb-sep"><i class="fa-solid fa-chevron-right"></i></span>
      <span class="breadcrumb-item"><a href="shop.html?brand=${brandParam}">${product.brand}</a></span>
      <span class="breadcrumb-sep"><i class="fa-solid fa-chevron-right"></i></span>
      <span class="breadcrumb-item active-crumb" aria-current="page">${product.name}</span>
    `;
  }

  /**
   * Renders the interactive Image Gallery (main image + thumbnails).
   */
  function renderGallery(product) {
    const mainImg = document.getElementById('gallery-main-image');
    const badgeEl = document.getElementById('gallery-badge');
    const thumbContainer = document.getElementById('gallery-thumbnails');

    const imageList = (product.images && product.images.length > 0) 
      ? product.images 
      : (product.image ? [product.image] : [FALLBACK_IMAGE]);

    // Main Image
    if (mainImg) {
      mainImg.src = imageList[0];
      mainImg.alt = `${product.brand} - ${product.name} Presentation`;
      mainImg.onerror = function () {
        this.src = FALLBACK_IMAGE;
      };
    }

    // Badge
    if (badgeEl) {
      if (product.badge) {
        badgeEl.textContent = product.badge;
        badgeEl.style.display = 'inline-block';
      } else {
        badgeEl.style.display = 'none';
      }
    }

    // Thumbnails: only render if more than 1 image available
    if (thumbContainer) {
      if (imageList.length > 1) {
        thumbContainer.style.display = 'flex';
        thumbContainer.innerHTML = imageList.map((imgSrc, idx) => `
          <button 
            type="button" 
            class="product-thumb-btn ${idx === 0 ? 'active' : ''}" 
            data-src="${imgSrc}"
            data-index="${idx}"
            aria-label="View angle ${idx + 1} of ${product.name}"
          >
            <img 
              src="${imgSrc}" 
              alt="${product.name} thumbnail ${idx + 1}"
              onerror="this.src='${FALLBACK_IMAGE}'"
            >
          </button>
        `).join('');

        // Wire thumbnail clicks
        thumbContainer.querySelectorAll('.product-thumb-btn').forEach(btn => {
          btn.addEventListener('click', function () {
            const newSrc = this.getAttribute('data-src');
            if (mainImg && newSrc) {
              mainImg.style.opacity = '0.3';
              setTimeout(() => {
                mainImg.src = newSrc;
                mainImg.style.opacity = '1';
              }, 120);
            }
            thumbContainer.querySelectorAll('.product-thumb-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
          });
        });
      } else {
        thumbContainer.style.display = 'none';
        thumbContainer.innerHTML = '';
      }
    }
  }

  /**
   * Renders product information and pricing.
   */
  function renderProductInfo(product) {
    const brandLink = document.getElementById('product-brand-link');
    const titleEl = document.getElementById('product-title');
    const priceEl = document.getElementById('product-price');
    const descEl = document.getElementById('product-desc');

    if (brandLink) {
      const matchedBrand = window.PKProducts && window.PKProducts.getBrands 
        ? window.PKProducts.getBrands().find(b => b.name.toLowerCase() === product.brand.toLowerCase()) 
        : null;
      const brandParam = matchedBrand ? matchedBrand.query : encodeURIComponent(product.brand.toLowerCase());
      brandLink.textContent = product.brand;
      brandLink.href = `shop.html?brand=${brandParam}`;
    }

    if (titleEl) {
      titleEl.textContent = product.name;
    }

    if (priceEl && window.PKProducts) {
      priceEl.textContent = window.PKProducts.formatINR(product.price);
    }

    if (descEl) {
      descEl.textContent = product.description || 'Authentic multi-brand timepiece available at P. K. Watch Co. Ludhiana.';
    }

    // Update document title
    document.title = `${product.brand} - ${product.name} | P. K. WATCH CO.`;
  }

  /**
   * Renders the product specifications table.
   */
  function renderSpecifications(product) {
    const tbody = document.getElementById('product-specs-tbody');
    if (!tbody) return;

    // Find category title
    let categoryName = product.category;
    if (window.PKProducts) {
      const normalizedQuery = (typeof window.PKProducts.normalizeCategory === 'function')
        ? window.PKProducts.normalizeCategory(product.category)
        : String(product.category).toLowerCase();
      const catObj = window.PKProducts.getCategories().find(c => c.query === normalizedQuery || c.title.toLowerCase() === String(product.category).toLowerCase());
      if (catObj) categoryName = catObj.title;
    }

    // Define table rows; only include fields that are supported
    const specFields = [
      { label: 'Brand', value: product.brand },
      { label: 'Collection / Category', value: categoryName },
      { label: 'Movement Type', value: product.movement },
      { label: 'Display Type', value: product.display },
      { label: 'Case Material', value: product.caseMaterial },
      { label: 'Case Diameter / Size', value: product.caseDiameter },
      { label: 'Dial Color', value: product.dialColor },
      { label: 'Strap / Band Material', value: product.strapMaterial },
      { label: 'Water Resistance', value: product.waterResistance },
      { label: 'Target Gender', value: product.gender }
    ];

    const rowsHtml = specFields
      .filter(item => item.value !== null && item.value !== undefined && String(item.value).trim() !== '')
      .map(item => `
        <tr>
          <th scope="row">${item.label}</th>
          <td>${item.value}</td>
        </tr>
      `).join('');

    tbody.innerHTML = rowsHtml;
  }

  /**
   * Updates the Wishlist Button state on the detail page.
   */
  function syncWishlistButton() {
    const btn = document.getElementById('btn-detail-wishlist');
    if (!btn || !currentProduct) return;

    const wishlist = getWishlistItems();
    const isSaved = wishlist.includes(currentProduct.id);

    const icon = btn.querySelector('i');
    const label = btn.querySelector('.wishlist-btn-text');

    if (isSaved) {
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      btn.setAttribute('aria-label', `Remove ${currentProduct.name} from wishlist`);
      if (icon) icon.className = 'fa-solid fa-heart';
      if (label) label.textContent = 'Saved to Wishlist';
    } else {
      btn.classList.remove('active');
      btn.setAttribute('aria-pressed', 'false');
      btn.setAttribute('aria-label', `Add ${currentProduct.name} to wishlist`);
      if (icon) icon.className = 'fa-regular fa-heart';
      if (label) label.textContent = 'Add to Wishlist';
    }
  }

  /**
   * Sets up quantity selector controls (- and +).
   */
  function initQuantityControls() {
    const minusBtn = document.getElementById('quantity-minus-btn');
    const plusBtn = document.getElementById('quantity-plus-btn');
    const input = document.getElementById('quantity-input');

    function updateQty(val) {
      let num = parseInt(val, 10);
      if (isNaN(num) || num < 1) num = 1;
      currentQuantity = num;
      if (input) input.value = currentQuantity;
    }

    if (minusBtn) {
      minusBtn.addEventListener('click', () => {
        if (currentQuantity > 1) {
          updateQty(currentQuantity - 1);
        }
      });
    }

    if (plusBtn) {
      plusBtn.addEventListener('click', () => {
        updateQty(currentQuantity + 1);
      });
    }

    if (input) {
      input.addEventListener('input', () => {
        let num = parseInt(input.value, 10);
        if (!isNaN(num) && num >= 1) {
          currentQuantity = num;
        }
      });
      input.addEventListener('change', () => {
        updateQty(input.value);
      });
      input.addEventListener('blur', () => {
        updateQty(input.value);
      });
    }
  }

  /**
   * Sets up Add to Cart functionality.
   */
  function initAddToCart() {
    const addBtn = document.getElementById('btn-add-to-cart');
    if (!addBtn) return;

    addBtn.addEventListener('click', function () {
      if (!currentProduct) return;

      // Validate quantity
      const qty = parseInt(currentQuantity, 10);
      if (isNaN(qty) || qty < 1) {
        showNotification('Please enter a valid quantity of 1 or more.', 'info');
        return;
      }

      // Read cart
      let cart = getCartItems();

      // Check existing item
      const existingItem = cart.find(item => item.id === currentProduct.id);
      if (existingItem) {
        existingItem.quantity = (parseInt(existingItem.quantity, 10) || 0) + qty;
      } else {
        cart.push({
          id: currentProduct.id,
          name: currentProduct.name,
          brand: currentProduct.brand,
          price: currentProduct.price,
          image: currentProduct.image,
          quantity: qty
        });
      }

      // Persist to storage
      setCartItems(cart);

      // Update header badges
      syncHeaderBadges();

      // Show confirmation
      showNotification(`Added ${qty} × ${currentProduct.name} to shopping bag.`, 'success');
    });
  }

  /**
   * Sets up Wishlist toggle on the details page.
   */
  function initWishlistToggle() {
    const btn = document.getElementById('btn-detail-wishlist');
    if (!btn) return;

    btn.addEventListener('click', function () {
      if (!currentProduct) return;

      let wishlist = getWishlistItems();
      const isSaved = wishlist.includes(currentProduct.id);

      if (isSaved) {
        wishlist = wishlist.filter(id => id !== currentProduct.id);
        setWishlistItems(wishlist);
        syncWishlistButton();
        syncHeaderBadges();
        showNotification(`Removed ${currentProduct.name} from your wishlist.`, 'info');
      } else {
        wishlist.push(currentProduct.id);
        setWishlistItems(wishlist);
        syncWishlistButton();
        syncHeaderBadges();
        showNotification(`Added ${currentProduct.name} to your wishlist.`, 'success');
      }
    });
  }

  /**
   * Renders the 4 related products into #related-products-container.
   */
  function renderRelatedProducts(product) {
    const container = document.getElementById('related-products-container');
    if (!container || !window.PKProducts) return;

    const related = window.PKProducts.getRelated(product.id, 4);
    if (!related || related.length === 0) {
      container.innerHTML = '<p class="text-muted">No related products found in this category.</p>';
      return;
    }

    const wishlist = getWishlistItems();

    const html = related.map(p => {
      const isWishlisted = wishlist.includes(p.id);
      const activeClass = isWishlisted ? 'active' : '';
      const heartIcon = isWishlisted ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
      const formattedPrice = window.PKProducts.formatINR(p.price);
      const waMsg = encodeURIComponent(`Hi P.K. Watch Co., I saw the ${p.brand} ${p.name} on your website. Is it available at your Ghumar Mandi showroom?`);
      const waUrl = `https://wa.me/919872530030?text=${waMsg}`;

      return `
        <article class="product-card" data-product-id="${p.id}">
          <div class="product-media">
            ${p.badge ? `<span class="product-badge">${p.badge}</span>` : ''}
            <button 
              type="button" 
              class="product-wishlist-btn ${activeClass}" 
              data-id="${p.id}"
              aria-label="${isWishlisted ? 'Remove ' + p.name + ' from wishlist' : 'Add ' + p.name + ' to wishlist'}"
            >
              <i class="${heartIcon}" aria-hidden="true"></i>
            </button>
            <img 
              src="${p.image}" 
              alt="${p.brand} - ${p.name}" 
              loading="lazy" 
              width="400" 
              height="400"
              onerror="this.src='${FALLBACK_IMAGE}'"
            >
          </div>
          <div class="product-details">
            <span class="product-brand">${p.brand}</span>
            <h3 class="product-name">
              <a href="product.html?id=${encodeURIComponent(p.id)}">
                ${p.name}
              </a>
            </h3>
            <p class="product-desc">${p.description}</p>
            <div class="product-footer">
              <span class="product-price">
                ${formattedPrice}
              </span>
              <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="product-view-btn" aria-label="Enquire about ${p.brand} ${p.name} on WhatsApp">
                <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
                Enquire
              </a>
            </div>
          </div>
        </article>
      `;
    }).join('');

    container.innerHTML = html;

    // Handle wishlist toggle on related cards
    container.addEventListener('click', function (e) {
      const wishBtn = e.target.closest('.product-wishlist-btn');
      if (!wishBtn) return;

      e.preventDefault();
      const pId = wishBtn.getAttribute('data-id');
      if (!pId) return;

      let wList = getWishlistItems();
      const isCurrentlySaved = wList.includes(pId);

      if (isCurrentlySaved) {
        wList = wList.filter(id => id !== pId);
      } else {
        wList.push(pId);
      }

      setWishlistItems(wList);

      // Synchronize button
      if (!isCurrentlySaved) {
        wishBtn.classList.add('active');
        const icon = wishBtn.querySelector('i');
        if (icon) icon.className = 'fa-solid fa-heart';
      } else {
        wishBtn.classList.remove('active');
        const icon = wishBtn.querySelector('i');
        if (icon) icon.className = 'fa-regular fa-heart';
      }

      // Synchronize details page button if it happens to be the same ID
      if (currentProduct && currentProduct.id === pId) {
        syncWishlistButton();
      }

      syncHeaderBadges();
    });
  }

  /**
   * Displays the clean "Product Not Found" state when ID is missing or invalid.
   */
  function showNotFoundState() {
    const mainSection = document.getElementById('product-content-wrapper');
    const notFoundSection = document.getElementById('product-not-found-state');

    if (mainSection) mainSection.style.display = 'none';
    if (notFoundSection) notFoundSection.classList.add('visible');

    document.title = 'Product Not Found | P. K. WATCH CO.';
  }

  /**
   * Initializes the product page on DOM ready.
   */
  document.addEventListener('DOMContentLoaded', function () {
    // 1. Sync header counts (run immediately and after header component mounts)
    syncHeaderBadges();
    setTimeout(syncHeaderBadges, 50);

    // 2. Parse URL Product ID
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');

    if (!productId || !window.PKProducts) {
      showNotFoundState();
      return;
    }

    // 3. Retrieve Product from Central Dataset
    currentProduct = window.PKProducts.getById(productId);

    if (!currentProduct) {
      showNotFoundState();
      return;
    }

    // Ensure main section is visible
    const mainSection = document.getElementById('product-content-wrapper');
    const notFoundSection = document.getElementById('product-not-found-state');
    if (mainSection) mainSection.style.display = 'block';
    if (notFoundSection) notFoundSection.classList.remove('visible');

    // 4. Render Details
    renderBreadcrumbs(currentProduct);
    renderGallery(currentProduct);
    renderProductInfo(currentProduct);
    renderSpecifications(currentProduct);
    syncWishlistButton();
    renderRelatedProducts(currentProduct);

    // 5. Wire Interactive Events
    initQuantityControls();
    initAddToCart();
    initWishlistToggle();
  });

})();
