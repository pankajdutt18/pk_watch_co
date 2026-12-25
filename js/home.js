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
    const waMsg = encodeURIComponent(`Hi P.K. Watch Co., I saw the ${product.brand} ${product.name} on your website. Is it available at your Ghumar Mandi showroom?`);
    const waUrl = `https://wa.me/919872530030?text=${waMsg}`;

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
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="product-view-btn" aria-label="Enquire about ${product.brand} ${product.name} on WhatsApp">
              <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
              Enquire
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
   * Filters featured products by category slug and renders into #featured-products-container.
   * Shows a WhatsApp showroom inquiry card when no featured item matches.
   *
   * @param {string} categorySlug - Selected category slug ('all', 'mens', etc.)
   * @param {string} categoryLabel - Human-readable label for inquiry card
   */
  function filterFeaturedProducts(categorySlug, categoryLabel) {
    const container = document.getElementById('featured-products-container');
    if (!container || !window.PKHomepageData || !window.PKHomepageData.featuredProducts) {
      return;
    }

    const allFeatured = window.PKHomepageData.featuredProducts;
    let filtered = allFeatured;

    if (categorySlug && categorySlug !== 'all') {
      filtered = allFeatured.filter(p => {
        const pCat = (window.PKProducts && typeof window.PKProducts.normalizeCategory === 'function')
          ? window.PKProducts.normalizeCategory(p.category)
          : String(p.category || '').toLowerCase();

        if (categorySlug === 'luxury-dress') {
          return pCat === 'luxury-dress' || p.price >= 15000 || (p.movement || '').toLowerCase().includes('automatic') || (p.description || '').toLowerCase().includes('dress');
        }
        if (categorySlug === 'everyday-analog') {
          return pCat === 'everyday-analog' || ((pCat === 'mens' || pCat === 'womens') && p.price < 15000);
        }
        return pCat === categorySlug || String(p.category || '').toLowerCase() === categorySlug;
      });
    }

    container.classList.add('pk-grid-fading');
    setTimeout(() => {
      if (filtered.length === 0) {
        const label = categoryLabel || categorySlug;
        const waMsg = encodeURIComponent(`Hi P.K. Watch Co., I am looking for ${label} at your Ghumar Mandi showroom. Could you share today's available models and pricing?`);
        const waUrl = `https://wa.me/919872530030?text=${waMsg}`;
        container.innerHTML = `
          <div class="pk-brand-inquiry-card" style="grid-column: 1 / -1; padding: 2.25rem 1.75rem; text-align: center; background: #faf8f5; border: 1px solid rgba(176, 141, 87, 0.38); border-radius: 14px; box-shadow: 0 10px 30px rgba(23, 21, 19, 0.06);">
            <span style="display: inline-block; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #b08d57; margin-bottom: 0.65rem;">
              <i class="fa-solid fa-clock" aria-hidden="true"></i> Ghumar Mandi Showroom Stock
            </span>
            <h3 style="font-family: 'Playfair Display', serif; font-size: 1.55rem; color: #171513; margin-bottom: 0.65rem;">
              Explore ${label} at Our Showroom
            </h3>
            <p style="max-width: 560px; margin: 0 auto 1.35rem; color: #5c564e; line-height: 1.6; font-size: 0.95rem;">
              We carry authentic ${label} in-store at P. K. Watch Co. Message us on WhatsApp for today&rsquo;s live models and showroom pricing.
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center;">
              <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
                Check ${label} stock on WhatsApp
              </a>
              <a href="shop.html?category=${encodeURIComponent(categorySlug)}" class="btn btn-secondary">
                View Full Collection
              </a>
            </div>
          </div>
        `;
      } else {
        renderProductsGrid('featured-products-container', filtered);
      }
      container.classList.remove('pk-grid-fading');
    }, 140);
  }

  /**
   * Initializes interactive category filter pills above #featured-products-container.
   */
  function initHomepageCategoryFilters() {
    const filterBar = document.getElementById('home-category-filters');
    if (!filterBar) return;

    filterBar.addEventListener('click', function (event) {
      const pill = event.target.closest('.pk-filter-pill');
      if (!pill) return;

      const selectedCategory = pill.getAttribute('data-category') || 'all';
      const selectedLabel = pill.textContent.trim();

      filterBar.querySelectorAll('.pk-filter-pill').forEach(btn => {
        const isTarget = btn === pill;
        btn.classList.toggle('active', isTarget);
        btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
      });

      filterFeaturedProducts(selectedCategory, selectedLabel);
    });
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
   * Initializes the 2-click Gift & Occasion Finder in #gift-finder.
   */
  function initGiftFinder() {
    const finder = document.getElementById('gift-finder');
    if (!finder) return;

    let selectedOccasion = '';
    let selectedBudget = '';
    const msgEl = document.getElementById('pk-finder-message');
    const waBtn = document.getElementById('pk-finder-wa-btn');

    function getRecommendationCopy(occasion, budget) {
      if (occasion === 'Home / Office Clock') {
        return 'We recommend Seiko Alarm & Table Clocks along with classic wall horology from our Ghumar Mandi showroom.';
      }
      if (budget === 'Under ₹5,000') {
        return `Great picks for ${occasion}: Sonata, Fastrack, Maxima, Timex, and Casio Vintage models available in-store.`;
      }
      if (budget === '₹5,000 – ₹15,000') {
        return `Popular choices for ${occasion}: Titan, Fossil, Casio Edifice/G-Shock, Tommy Hilfiger, Giordano, and Police.`;
      }
      if (budget === '₹15,000+ Luxury') {
        return `Signature ${occasion} pieces: Movado, Armani Exchange, Swiss Eagle, Seiko, and premium Fossil/Casio editions.`;
      }
      return `We carry curated ${occasion} collections across Casio, Titan, Fossil, Seiko, Movado, and more at our Ghumar Mandi store.`;
    }

    function updateFinderOutput() {
      const occText = selectedOccasion || 'special occasion';
      const budText = selectedBudget || 'flexible budget';

      if (msgEl) {
        if (selectedOccasion && selectedBudget) {
          msgEl.innerHTML = `<strong>Recommended:</strong> ${getRecommendationCopy(selectedOccasion, selectedBudget)}`;
        } else if (selectedOccasion) {
          msgEl.textContent = `Occasion set to ${selectedOccasion}. Now pick a budget range to see tailored showroom brands.`;
        } else if (selectedBudget) {
          msgEl.textContent = `Budget set to ${selectedBudget}. Now pick an occasion to tailor your recommendations.`;
        }
      }

      if (waBtn) {
        const waMsg = encodeURIComponent(`Hi P.K. Watch Co., I'm looking for a ${occText} timepiece in the ${budText} range at your Ghumar Mandi showroom. Could you share your best options?`);
        waBtn.href = `https://wa.me/919872530030?text=${waMsg}`;
      }
    }

    finder.addEventListener('click', function (event) {
      const pill = event.target.closest('.pk-finder-pill');
      if (!pill) return;

      const group = pill.getAttribute('data-group');
      const value = pill.getAttribute('data-value') || '';

      finder.querySelectorAll(`.pk-finder-pill[data-group="${group}"]`).forEach(btn => {
        btn.classList.toggle('active', btn === pill);
      });

      if (group === 'occasion') selectedOccasion = value;
      if (group === 'budget') selectedBudget = value;

      updateFinderOutput();
    });
  }

  /**
   * Initializes the Showroom Promo Video play overlay in .promo-lifestyle-banner.
   */
  function initShowroomVideoSlot() {
    const video = document.getElementById('pk-showroom-video');
    const playBtn = document.getElementById('pk-video-play-btn');
    if (!video || !playBtn) return;

    playBtn.addEventListener('click', function () {
      video.controls = true;
      playBtn.classList.add('is-hidden');
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If promo video file is not yet added, restore poster overlay cleanly
          video.controls = false;
          playBtn.classList.remove('is-hidden');
        });
      }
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

    // 5. Initialize Homepage Category Filter Pills
    initHomepageCategoryFilters();

    // 6. Initialize 2-Click Gift & Occasion Finder
    initGiftFinder();

    // 7. Initialize Showroom Promo Video Slot
    initShowroomVideoSlot();

    // 8. Initialize Wishlist Event Delegation
    initWishlistInteractions();

    // 9. Smooth navigation for in-page anchors
    initSmoothJumpLinks();
  });

})();

