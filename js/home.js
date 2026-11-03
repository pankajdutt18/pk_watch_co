/**
 * ============================================================================
 * P. K. WATCH CO. — HOMEPAGE CONTROLLER (home.js)
 * Phase 2: Complete Homepage Development
 * 
 * Purpose:
 * Renders the homepage categories, featured brands, bestsellers, and new
 * arrivals from PKHomepageData. Manages lightweight wishlist toggling via
 * LocalStorage and smooth showroom navigation.
 * ============================================================================
 */

(function () {
  'use strict';

  const WISHLIST_STORAGE_KEY = 'pk_wishlist_items';

  /**
   * Helper to format numbers into standard Indian Rupee notation (e.g. 12495 -> ₹12,495)
   * 
   * @param {number} amount - Price amount in INR
   * @returns {string} Formatted currency string
   */
  function formatINR(amount) {
    if (typeof amount !== 'number') return '₹' + amount;
    return '₹' + amount.toLocaleString('en-IN');
  }

  /**
   * Retrieves the current list of saved wishlist product IDs from LocalStorage.
   * 
   * @returns {string[]} Array of product ID strings
   */
  function getWishlistItems() {
    if (!window.PKStorage || !window.PKStorage.isAvailable()) {
      return [];
    }
    const items = window.PKStorage.get(WISHLIST_STORAGE_KEY, []);
    return Array.isArray(items) ? items : [];
  }

  /**
   * Saves the updated list of wishlist product IDs to LocalStorage.
   * 
   * @param {string[]} items - Array of product ID strings
   */
  function setWishlistItems(items) {
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      window.PKStorage.set(WISHLIST_STORAGE_KEY, items);
    }
  }

  /**
   * Updates the count badge in the header across desktop and mobile.
   * 
   * @param {number} count - Total items in wishlist
   */
  function updateHeaderWishlistBadge(count) {
    if (window.PKComponents && typeof window.PKComponents.updateHeaderCounts === 'function') {
      window.PKComponents.updateHeaderCounts();
      return;
    }
    const badges = document.querySelectorAll('.wishlist-badge-count');
    badges.forEach(badge => {
      badge.textContent = count;
      badge.setAttribute('aria-label', `${count} items in wishlist`);
    });
  }

  /**
   * Renders the 4 category cards into #categories-container.
   */
  function renderCategories() {
    const container = document.getElementById('categories-container');
    if (!container || !window.PKHomepageData || !window.PKHomepageData.categories) {
      return;
    }

    const html = window.PKHomepageData.categories.map(cat => `
      <a href="${cat.link}" class="category-card" aria-label="Browse ${cat.title}">
        <div class="category-media">
          <img 
            src="${cat.image}" 
            alt="P. K. Watch Co. — ${cat.title} Collection"
            loading="lazy" 
            width="500" 
            height="500"
            onerror="this.onerror=null; this.src='${cat.fallback || cat.image}';"
          >
        </div>
        <div class="category-info">
          <h3 class="category-title">${cat.title}</h3>
          <p class="category-label">${cat.label}</p>
          <span class="category-explore-link">
            Explore Category
            <i class="fa-solid fa-arrow-right-long" aria-hidden="true"></i>
          </span>
        </div>
      </a>
    `).join('');

    container.innerHTML = html;
  }

  /**
   * Renders the 8 brand showcase cards into #brands-container.
   */
  function renderBrands() {
    const container = document.getElementById('brands-container');
    if (!container || !window.PKHomepageData || !window.PKHomepageData.brands) {
      return;
    }

    const html = window.PKHomepageData.brands.map(brand => `
      <a 
        href="shop.html?brand=${encodeURIComponent(brand.query)}" 
        class="brand-card" 
        aria-label="Explore ${brand.name} collection at P. K. Watch Co."
      >
        <span class="brand-name">${brand.name}</span>
        <span class="brand-origin">Showroom Display &bull; ${brand.origin}</span>
      </a>
    `).join('');

    container.innerHTML = html;
  }

  /**
   * Creates the HTML markup for an individual product card.
   * 
   * @param {Object} product - Product data object
   * @param {boolean} isWishlisted - Whether product is currently in wishlist
   * @returns {string} HTML string
   */
  function createProductCardHTML(product, isWishlisted) {
    const priceFormatted = formatINR(product.price);
    const activeClass = isWishlisted ? 'active' : '';
    const heartIconClass = isWishlisted ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    const ariaPressed = isWishlisted ? 'true' : 'false';

    return `
      <article class="product-card" data-product-id="${product.id}">
        <div class="product-media">
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
          <button 
            type="button" 
            class="product-wishlist-btn ${activeClass}" 
            data-id="${product.id}"
            aria-label="${isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}"
            aria-pressed="${ariaPressed}"
          >
            <i class="${heartIconClass}" aria-hidden="true"></i>
          </button>
          <img 
            src="${product.image || 'assets/images/products/watch-1.jpeg'}" 
            alt="${product.brand} - ${product.name}" 
            loading="lazy"
            width="400" 
            height="400"
            onerror="this.onerror=null; this.src='assets/images/products/watch-1.jpeg';"
          >
        </div>
        <div class="product-details">
          <span class="product-brand">${product.brand}</span>
          <h3 class="product-name">
            <a href="product.html?id=${encodeURIComponent(product.id)}">
              ${product.name}
            </a>
          </h3>
          <p class="product-desc">${product.description}</p>
          <div class="product-footer">
            <span class="product-price">
              ${priceFormatted}
            </span>
            <a href="product.html?id=${encodeURIComponent(product.id)}" class="product-view-btn">
              Details
              <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
            </a>
          </div>
        </div>
      </article>
    `;
  }

  /**
   * Renders product cards into a specified container.
   * 
   * @param {string} containerId - Target element ID
   * @param {Array} products - Array of product objects
   */
  function renderProductsGrid(containerId, products) {
    const container = document.getElementById(containerId);
    if (!container || !Array.isArray(products)) {
      return;
    }

    const wishlist = getWishlistItems();
    const html = products.map(product => {
      const isWishlisted = wishlist.includes(product.id);
      return createProductCardHTML(product, isWishlisted);
    }).join('');

    container.innerHTML = html;
  }

  /**
   * Binds event delegation for wishlist heart buttons on product cards.
   */
  function initWishlistInteractions() {
    document.addEventListener('click', function (event) {
      const btn = event.target.closest('.product-wishlist-btn');
      if (!btn) return;

      event.preventDefault();
      const productId = btn.getAttribute('data-id');
      if (!productId) return;

      let wishlist = getWishlistItems();
      const isCurrentlySaved = wishlist.includes(productId);

      if (isCurrentlySaved) {
        // Remove item
        wishlist = wishlist.filter(id => id !== productId);
      } else {
        // Add item
        wishlist.push(productId);
      }

      // Persist to storage
      setWishlistItems(wishlist);

      // Synchronize visual state for all instances of this product button
      const allButtonsForProduct = document.querySelectorAll(`.product-wishlist-btn[data-id="${productId}"]`);
      allButtonsForProduct.forEach(b => {
        if (!isCurrentlySaved) {
          b.classList.add('active');
          b.setAttribute('aria-pressed', 'true');
          b.setAttribute('aria-label', 'Remove from wishlist');
          const icon = b.querySelector('i');
          if (icon) {
            icon.className = 'fa-solid fa-heart';
          }
        } else {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
          b.setAttribute('aria-label', 'Add to wishlist');
          const icon = b.querySelector('i');
          if (icon) {
            icon.className = 'fa-regular fa-heart';
          }
        }
      });

      // Update header badge
      updateHeaderWishlistBadge(wishlist.length);
    });
  }

  /**
   * Sets up smooth scrolling for internal section jump links (e.g. #showroom, #brands).
   */
  function initSmoothJumpLinks() {
    document.addEventListener('click', function (event) {
      const anchor = event.target.closest('a[href^="#"]');
      if (!anchor) return;

      const targetId = anchor.getAttribute('href').substring(1);
      if (!targetId) return;

      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        event.preventDefault();
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }

  /**
   * Boot the homepage rendering on DOMContentLoaded.
   */
  document.addEventListener('DOMContentLoaded', function () {
    // 1. Render Categories
    renderCategories();

    // 2. Render Brands
    renderBrands();

    // 3. Render Featured Products / Bestsellers
    if (window.PKHomepageData && window.PKHomepageData.featuredProducts) {
      renderProductsGrid('featured-products-container', window.PKHomepageData.featuredProducts);
    }

    // 4. Render New Arrivals
    if (window.PKHomepageData && window.PKHomepageData.newArrivals) {
      renderProductsGrid('new-arrivals-container', window.PKHomepageData.newArrivals);
    }

    // 5. Initialize Wishlist Event Delegation
    initWishlistInteractions();

    // 6. Smooth navigation for in-page anchors
    initSmoothJumpLinks();
  });

})();

