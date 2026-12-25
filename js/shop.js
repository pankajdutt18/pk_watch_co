/**
 * ============================================================================
 * P. K. WATCH CO. — PRODUCT CATALOGUE CONTROLLER (shop.js)
 * Phase 3: Product Catalogue, Search, Filtering & Sorting
 * 
 * Purpose:
 * Powers the shop page catalogue. Handles URL query parameters, multi-facet
 * filtering (Category, Brands, Price Range, Gender), keyword search, sorting,
 * active filter chips, grid/list view toggles, empty states, mobile filter
 * drawer, and LocalStorage wishlist integration.
 * ============================================================================
 */

(function () {
  'use strict';

  const WISHLIST_STORAGE_KEY = 'pk_wishlist_items';

  // State object to hold all active filters
  const filterState = {
    category: 'all',        // 'all', 'mens', 'womens', 'smartwatches', 'clocks'
    brands: [],             // array of selected brand names (lowercase)
    minPrice: null,         // number or null
    maxPrice: null,         // number or null
    gender: 'all',          // 'all', 'Men', 'Women', 'Unisex'
    searchQuery: '',        // string
    sortBy: 'price-asc',     // 'price-asc', 'price-desc'
    viewMode: 'grid'        // 'grid' or 'list'
  };

  /**
   * Helper: Retrieve wishlist product IDs from LocalStorage safely.
   */
  function getWishlistItems() {
    if (!window.PKStorage || !window.PKStorage.isAvailable()) {
      return [];
    }
    const items = window.PKStorage.get(WISHLIST_STORAGE_KEY, []);
    return Array.isArray(items) ? items : [];
  }

  /**
   * Helper: Save wishlist product IDs to LocalStorage safely.
   */
  function setWishlistItems(items) {
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      window.PKStorage.set(WISHLIST_STORAGE_KEY, items);
    }
  }

  /**
   * Helper: Synchronize header wishlist count badge.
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
   * Reads URL query parameters on initial page load.
   * e.g. shop.html?category=mens&brand=fossil&search=chronograph
   */
  function parseURLQueryParameters() {
    const params = new URLSearchParams(window.location.search);

    // 1. Category param
    if (params.has('category')) {
      const cat = params.get('category').toLowerCase().trim();
      const validCategories = ['mens', 'womens', 'smartwatches', 'luxury-dress', 'everyday-analog', 'clocks'];
      if (validCategories.includes(cat)) {
        filterState.category = cat;
      }
    }

    // 2. Brand param
    if (params.has('brand')) {
      const brandParam = params.get('brand').toLowerCase().trim();
      // Handle slug or name
      const allBrands = window.PKProducts.getBrands();
      const matchedBrand = allBrands.find(b => b.query === brandParam || b.name.toLowerCase() === brandParam);
      if (matchedBrand) {
        filterState.brands = [matchedBrand.name.toLowerCase()];
      } else if (brandParam) {
        filterState.brands = [brandParam];
      }
    }

    // 3. Search query param
    if (params.has('search')) {
      const q = params.get('search').trim();
      if (q) {
        filterState.searchQuery = q;
        const searchInput = document.getElementById('catalog-search');
        if (searchInput) {
          searchInput.value = q;
        }
      }
    }

    // 4. Price params
    if (params.has('minPrice')) {
      const min = parseInt(params.get('minPrice'), 10);
      if (!isNaN(min) && min >= 0) filterState.minPrice = min;
    }
    if (params.has('maxPrice')) {
      const max = parseInt(params.get('maxPrice'), 10);
      if (!isNaN(max) && max >= 0) filterState.maxPrice = max;
    }

    // 5. Gender param
    if (params.has('gender')) {
      const gen = params.get('gender').trim();
      if (['Men', 'Women', 'Unisex'].includes(gen)) {
        filterState.gender = gen;
      }
    }

    // 6. Sort param
    if (params.has('sort')) {
      const s = params.get('sort').trim();
      const validSorts = ['price-asc', 'price-desc'];
      if (validSorts.includes(s)) {
        filterState.sortBy = s;
        const sortSelect = document.getElementById('catalog-sort');
        if (sortSelect) sortSelect.value = s;
      }
    }
  }

  /**
   * Updates the browser URL query string smoothly to reflect current state.
   */
  function syncURLWithFilterState() {
    const params = new URLSearchParams();

    if (filterState.category && filterState.category !== 'all') {
      params.set('category', filterState.category);
    }
    if (filterState.brands.length === 1) {
      params.set('brand', filterState.brands[0]);
    } else if (filterState.brands.length > 1) {
      params.set('brand', filterState.brands.join(','));
    }
    if (filterState.searchQuery) {
      params.set('search', filterState.searchQuery);
    }
    if (filterState.minPrice !== null) {
      params.set('minPrice', filterState.minPrice);
    }
    if (filterState.maxPrice !== null) {
      params.set('maxPrice', filterState.maxPrice);
    }
    if (filterState.gender && filterState.gender !== 'all') {
      params.set('gender', filterState.gender);
    }
    if (filterState.sortBy && filterState.sortBy !== 'price-asc') {
      params.set('sort', filterState.sortBy);
    }

    const newQuery = params.toString();
    const newRelativePathQuery = window.location.pathname + (newQuery ? '?' + newQuery : '');
    window.history.replaceState(null, '', newRelativePathQuery);
  }

  /**
   * Populates the Brand Checkboxes dynamically based on PKProducts.
   */
  function populateDynamicBrandFilters(containerId) {
    const container = document.getElementById(containerId);
    if (!container || !window.PKProducts) return;

    const allProducts = window.PKProducts.getAll();
    const allBrands = window.PKProducts.getBrands();

    const brandCounts = {};
    allProducts.forEach(p => {
      const bKey = p.brand.toLowerCase();
      brandCounts[bKey] = (brandCounts[bKey] || 0) + 1;
    });

    const html = allBrands.map(b => {
      const bKey = b.name.toLowerCase();
      const count = brandCounts[bKey] || 0;
      const isChecked = filterState.brands.includes(bKey);
      const countLabel = count > 0 ? `(${count})` : '(Showroom)';

      return `
        <label class="filter-checkbox-label">
          <span class="filter-checkbox-left">
            <input 
              type="checkbox" 
              name="brand-filter" 
              value="${bKey}" 
              ${isChecked ? 'checked' : ''}
            >
            <span>${b.name}</span>
          </span>
          <span class="filter-count">${countLabel}</span>
        </label>
      `;
    }).join('');

    container.innerHTML = html;
  }

  /**
   * Filters the master products list against all active filter parameters.
   * 
   * @returns {Array} Filtered list of products
   */
  function getFilteredProducts() {
    if (!window.PKProducts) return [];

    let result = window.PKProducts.getAll();

    // 1. Search Query
    if (filterState.searchQuery) {
      const q = filterState.searchQuery.toLowerCase();
      result = result.filter(p => {
        const nameMatch = p.name.toLowerCase().includes(q);
        const brandMatch = p.brand.toLowerCase().includes(q);
        const catMatch = p.category.toLowerCase().includes(q);
        const descMatch = (p.description || '').toLowerCase().includes(q);
        const movementMatch = (p.movement || '').toLowerCase().includes(q);
        return nameMatch || brandMatch || catMatch || descMatch || movementMatch;
      });
    }

    // 2. Category Filter
    if (filterState.category && filterState.category !== 'all') {
      result = result.filter(p => {
        const pCat = (window.PKProducts && typeof window.PKProducts.normalizeCategory === 'function')
          ? window.PKProducts.normalizeCategory(p.category)
          : (p.category || '').toLowerCase();
        if (filterState.category === 'luxury-dress') {
          return pCat === 'luxury-dress' || p.price >= 15000 || (p.movement || '').toLowerCase().includes('automatic') || (p.description || '').toLowerCase().includes('dress');
        }
        if (filterState.category === 'everyday-analog') {
          return pCat === 'everyday-analog' || ((pCat === 'mens' || pCat === 'womens') && p.price < 15000);
        }
        return pCat === filterState.category || p.category === filterState.category;
      });
    }

    // 3. Brand Filter (OR logic within selected brands)
    if (filterState.brands.length > 0) {
      result = result.filter(p => filterState.brands.includes(p.brand.toLowerCase()));
    }

    // 4. Price Filter
    if (filterState.minPrice !== null && !isNaN(filterState.minPrice)) {
      result = result.filter(p => p.price >= filterState.minPrice);
    }
    if (filterState.maxPrice !== null && !isNaN(filterState.maxPrice)) {
      result = result.filter(p => p.price <= filterState.maxPrice);
    }

    // 5. Gender Filter (applicable to watches; clocks have gender = null)
    if (filterState.gender && filterState.gender !== 'all') {
      result = result.filter(p => {
        if (!p.gender) return false;
        return p.gender === filterState.gender || p.gender === 'Unisex';
      });
    }

    return result;
  }

  /**
   * Sorts the filtered array using a non-destructive copied array.
   * 
   * @param {Array} list - Array of products to sort
   * @returns {Array} Sorted array
   */
  function sortProducts(list) {
    const sorted = [...list];

    switch (filterState.sortBy) {
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'price-asc':
      default:
        sorted.sort((a, b) => a.price - b.price);
        break;
    }

    return sorted;
  }

  /**
   * Generates the product card markup.
   */
  function createProductCardHTML(p, isWishlisted) {
    const formattedPrice = window.PKProducts.formatINR(p.price);
    const activeClass = isWishlisted ? 'active' : '';
    const heartIcon = isWishlisted ? 'fa-solid fa-heart' : 'fa-regular fa-heart';
    const ariaPressed = isWishlisted ? 'true' : 'false';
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
            aria-pressed="${ariaPressed}"
          >
            <i class="${heartIcon}" aria-hidden="true"></i>
          </button>
          <img 
            src="${p.image || 'assets/images/products/watch-1.jpeg'}" 
            alt="${p.brand} - ${p.name}" 
            loading="lazy" 
            width="400" 
            height="400"
            onerror="this.onerror=null; this.src='assets/images/products/watch-1.jpeg';"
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
  }

  /**
   * Updates the breadcrumb navigation.
   */
  function updateBreadcrumb() {
    const breadcrumbContainer = document.getElementById('shop-breadcrumbs');
    if (!breadcrumbContainer) return;

    let trail = `
      <span class="breadcrumb-item"><a href="index.html">Home</a></span>
      <span class="breadcrumb-separator"><i class="fa-solid fa-chevron-right"></i></span>
      <span class="breadcrumb-item ${filterState.category === 'all' && filterState.brands.length === 0 ? 'active' : ''}">
        <a href="shop.html">Shop</a>
      </span>
    `;

    if (filterState.category && filterState.category !== 'all') {
      const catObj = window.PKProducts.getCategories().find(c => c.query === filterState.category);
      const catTitle = catObj ? catObj.title : filterState.category;
      trail += `
        <span class="breadcrumb-separator"><i class="fa-solid fa-chevron-right"></i></span>
        <span class="breadcrumb-item active">${catTitle}</span>
      `;
    } else if (filterState.brands.length === 1) {
      trail += `
        <span class="breadcrumb-separator"><i class="fa-solid fa-chevron-right"></i></span>
        <span class="breadcrumb-item active">Brand: ${filterState.brands[0].toUpperCase()}</span>
      `;
    }

    breadcrumbContainer.innerHTML = trail;
  }

  /**
   * Renders the active filter chips and handles removal.
   */
  function renderActiveChips() {
    const container = document.getElementById('active-chips-container');
    if (!container) return;

    const chips = [];

    // Category Chip
    if (filterState.category && filterState.category !== 'all') {
      const catObj = window.PKProducts.getCategories().find(c => c.query === filterState.category);
      const label = catObj ? catObj.title : filterState.category;
      chips.push(`
        <span class="active-chip">
          Category: ${label}
          <button type="button" class="active-chip-remove" data-filter-type="category" aria-label="Remove category filter">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </span>
      `);
    }

    // Brand Chips
    filterState.brands.forEach(b => {
      chips.push(`
        <span class="active-chip">
          Brand: ${b.toUpperCase()}
          <button type="button" class="active-chip-remove" data-filter-type="brand" data-filter-val="${b}" aria-label="Remove ${b} brand filter">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </span>
      `);
    });

    // Price Chip
    if (filterState.minPrice !== null || filterState.maxPrice !== null) {
      let priceLabel = 'Price: ';
      if (filterState.minPrice !== null && filterState.maxPrice !== null) {
        priceLabel += `₹${filterState.minPrice.toLocaleString('en-IN')} – ₹${filterState.maxPrice.toLocaleString('en-IN')}`;
      } else if (filterState.minPrice !== null) {
        priceLabel += `Above ₹${filterState.minPrice.toLocaleString('en-IN')}`;
      } else {
        priceLabel += `Under ₹${filterState.maxPrice.toLocaleString('en-IN')}`;
      }

      chips.push(`
        <span class="active-chip">
          ${priceLabel}
          <button type="button" class="active-chip-remove" data-filter-type="price" aria-label="Remove price filter">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </span>
      `);
    }

    // Gender Chip
    if (filterState.gender && filterState.gender !== 'all') {
      chips.push(`
        <span class="active-chip">
          Gender: ${filterState.gender}
          <button type="button" class="active-chip-remove" data-filter-type="gender" aria-label="Remove gender filter">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </span>
      `);
    }

    // Search Query Chip
    if (filterState.searchQuery) {
      chips.push(`
        <span class="active-chip">
          Search: "${filterState.searchQuery}"
          <button type="button" class="active-chip-remove" data-filter-type="search" aria-label="Clear search query">
            <i class="fa-solid fa-xmark"></i>
          </button>
        </span>
      `);
    }

    // If any chip is present, also append a "Clear All" link button
    if (chips.length > 0) {
      chips.push(`
        <button type="button" id="btn-chips-clear-all" class="btn-clear-all" style="margin-left: 6px;">
          Clear All
        </button>
      `);
    }

    container.innerHTML = chips.join('');
  }

  /**
   * Core function: Runs filters, sorts results, and updates the UI.
   */
  function applyFiltersAndRender() {
    const rawFiltered = getFilteredProducts();
    const sortedProducts = sortProducts(rawFiltered);
    const totalCount = window.PKProducts ? window.PKProducts.getAll().length : 0;
    const matchCount = sortedProducts.length;

    // 1. Update Results Count text
    const countEl = document.getElementById('results-count');
    if (countEl) {
      countEl.innerHTML = `Showing <strong>${matchCount}</strong> of <strong>${totalCount}</strong> timepieces`;
    }

    // 2. Render Cards or Empty State
    const gridContainer = document.getElementById('shop-products-container');
    const emptyStateEl = document.getElementById('catalog-empty-state');

    if (matchCount === 0) {
      if (filterState.brands.length > 0 && gridContainer) {
        if (emptyStateEl) emptyStateEl.classList.remove('visible');
        const allBrands = window.PKProducts ? window.PKProducts.getBrands() : [];
        const selectedBrandNames = filterState.brands.map(bKey => {
          const matched = allBrands.find(b => b.name.toLowerCase() === bKey || b.query === bKey);
          return matched ? matched.name : bKey.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        });
        const brandLabel = selectedBrandNames.join(', ');
        const waMsg = encodeURIComponent(`Hi P.K. Watch Co., I am looking for ${brandLabel} watches. Could you share available models and pricing at your Ghumar Mandi showroom?`);
        const waUrl = `https://wa.me/919872530030?text=${waMsg}`;

        gridContainer.innerHTML = `
          <div class="pk-brand-inquiry-card" style="grid-column: 1 / -1; padding: 2.5rem 2rem; text-align: center; background: #faf8f5; border: 1px solid rgba(176, 141, 87, 0.38); border-radius: 14px; box-shadow: 0 10px 30px rgba(23, 21, 19, 0.06);">
            <span style="display: inline-block; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.14em; text-transform: uppercase; color: #b08d57; margin-bottom: 0.75rem;">
              <i class="fa-solid fa-gem" aria-hidden="true"></i> Authorised Multi-Brand Showroom
            </span>
            <h2 style="font-family: 'Playfair Display', serif; font-size: 1.75rem; color: #171513; margin-bottom: 0.75rem;">
              Explore ${brandLabel} at Our Showroom
            </h2>
            <p style="max-width: 600px; margin: 0 auto 1.5rem; color: #5c564e; line-height: 1.65; font-size: 0.98rem;">
              We carry authentic ${brandLabel} collections at our Ghumar Mandi store. Live models rotate daily&mdash;message us on WhatsApp for today&rsquo;s in-store stock and pricing.
            </p>
            <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; justify-content: center;">
              <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
                <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
                Ask ${brandLabel} Stock on WhatsApp
              </a>
              <button type="button" class="btn btn-secondary sidebar-clear-all-btn">
                View All Available Models
              </button>
            </div>
          </div>
        `;
      } else {
        if (gridContainer) gridContainer.innerHTML = '';
        if (emptyStateEl) emptyStateEl.classList.add('visible');
      }
    } else {
      if (emptyStateEl) emptyStateEl.classList.remove('visible');
      if (gridContainer) {
        const wishlist = getWishlistItems();
        gridContainer.innerHTML = sortedProducts.map(p => {
          const isWishlisted = wishlist.includes(p.id);
          return createProductCardHTML(p, isWishlisted);
        }).join('');
      }
    }

    // 3. Render Breadcrumb & Active Chips
    updateBreadcrumb();
    renderActiveChips();

    // 4. Synchronize URL query params
    syncURLWithFilterState();
  }

  /**
   * Resets all filter controls to their pristine defaults.
   */
  function clearAllFilters() {
    filterState.category = 'all';
    filterState.brands = [];
    filterState.minPrice = null;
    filterState.maxPrice = null;
    filterState.gender = 'all';
    filterState.searchQuery = '';
    filterState.sortBy = 'price-asc';

    // Synchronize UI Form Controls in Desktop and Mobile
    document.querySelectorAll('input[name="category-filter"]').forEach(r => {
      r.checked = r.value === 'all';
    });
    document.querySelectorAll('input[name="brand-filter"]').forEach(c => {
      c.checked = false;
    });
    document.querySelectorAll('input[name="gender-filter"]').forEach(r => {
      r.checked = r.value === 'all';
    });
    document.querySelectorAll('.price-number-input').forEach(inp => {
      inp.value = '';
    });
    document.querySelectorAll('.price-pill-btn').forEach(b => {
      b.classList.remove('active');
    });

    const searchInput = document.getElementById('catalog-search');
    if (searchInput) searchInput.value = '';
    const searchClear = document.getElementById('catalog-search-clear');
    if (searchClear) searchClear.classList.remove('visible');

    const sortSelect = document.getElementById('catalog-sort');
    if (sortSelect) sortSelect.value = 'price-asc';

    applyFiltersAndRender();
  }

  /**
   * Sets up all event listeners for search, sidebar, toolbar, and drawer.
   */
  function initCatalogueEvents() {
    // 1. Search Bar Input & Clear
    const searchInput = document.getElementById('catalog-search');
    const searchClear = document.getElementById('catalog-search-clear');

    if (searchInput) {
      let debounceTimeout;
      searchInput.addEventListener('input', function () {
        const val = searchInput.value.trim();
        if (searchClear) {
          searchClear.classList.toggle('visible', val.length > 0);
        }

        clearTimeout(debounceTimeout);
        debounceTimeout = setTimeout(() => {
          filterState.searchQuery = val;
          applyFiltersAndRender();
        }, 250);
      });

      if (searchClear) {
        searchClear.addEventListener('click', function () {
          searchInput.value = '';
          searchClear.classList.remove('visible');
          filterState.searchQuery = '';
          applyFiltersAndRender();
          searchInput.focus();
        });
      }
    }

    // 2. Category Selection (Delegated for sidebar + mobile drawer)
    document.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'category-filter') {
        filterState.category = e.target.value;
        // Synchronize other radio with same value (e.g. mobile vs desktop)
        document.querySelectorAll(`input[name="category-filter"][value="${e.target.value}"]`).forEach(r => {
          r.checked = true;
        });
        applyFiltersAndRender();
      }
    });

    // 3. Brand Selection (Delegated)
    document.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'brand-filter') {
        const brandVal = e.target.value;
        if (e.target.checked) {
          if (!filterState.brands.includes(brandVal)) {
            filterState.brands.push(brandVal);
          }
        } else {
          filterState.brands = filterState.brands.filter(b => b !== brandVal);
        }
        // Synchronize duplicate checkboxes
        document.querySelectorAll(`input[name="brand-filter"][value="${brandVal}"]`).forEach(cb => {
          cb.checked = e.target.checked;
        });
        applyFiltersAndRender();
      }
    });

    // 4. Gender Selection (Delegated)
    document.addEventListener('change', function (e) {
      if (e.target && e.target.name === 'gender-filter') {
        filterState.gender = e.target.value;
        document.querySelectorAll(`input[name="gender-filter"][value="${e.target.value}"]`).forEach(r => {
          r.checked = true;
        });
        applyFiltersAndRender();
      }
    });

    // 5. Price Filter Apply Button & Inputs
    document.addEventListener('click', function (e) {
      const applyBtn = e.target.closest('.btn-price-apply');
      if (applyBtn) {
        const container = applyBtn.closest('.price-filter-wrapper') || document;
        const minInp = container.querySelector('.price-min-input');
        const maxInp = container.querySelector('.price-max-input');

        const minVal = minInp && minInp.value ? parseInt(minInp.value, 10) : null;
        const maxVal = maxInp && maxInp.value ? parseInt(maxInp.value, 10) : null;

        if (minVal !== null && maxVal !== null && minVal > maxVal) {
          alert('Minimum price cannot be greater than maximum price.');
          return;
        }

        filterState.minPrice = minVal !== null && minVal >= 0 ? minVal : null;
        filterState.maxPrice = maxVal !== null && maxVal >= 0 ? maxVal : null;

        // Deselect quick pills
        document.querySelectorAll('.price-pill-btn').forEach(p => p.classList.remove('active'));

        applyFiltersAndRender();
      }
    });

    // 6. Quick Price Range Pills
    document.addEventListener('click', function (e) {
      const pill = e.target.closest('.price-pill-btn');
      if (pill) {
        e.preventDefault();
        const min = pill.getAttribute('data-min') ? parseInt(pill.getAttribute('data-min'), 10) : null;
        const max = pill.getAttribute('data-max') ? parseInt(pill.getAttribute('data-max'), 10) : null;

        document.querySelectorAll('.price-pill-btn').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        filterState.minPrice = min;
        filterState.maxPrice = max;

        // Populate inputs
        document.querySelectorAll('.price-min-input').forEach(inp => {
          inp.value = min !== null ? min : '';
        });
        document.querySelectorAll('.price-max-input').forEach(inp => {
          inp.value = max !== null ? max : '';
        });

        applyFiltersAndRender();
      }
    });

    // 7. Sort Dropdown
    const sortSelect = document.getElementById('catalog-sort');
    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        filterState.sortBy = sortSelect.value;
        applyFiltersAndRender();
      });
    }

    // 8. Grid vs List View Toggle
    const gridBtn = document.getElementById('view-grid-btn');
    const listBtn = document.getElementById('view-list-btn');
    const productsContainer = document.getElementById('shop-products-container');

    if (gridBtn && listBtn && productsContainer) {
      gridBtn.addEventListener('click', function () {
        gridBtn.classList.add('active');
        listBtn.classList.remove('active');
        productsContainer.classList.remove('view-list');
        filterState.viewMode = 'grid';
      });

      listBtn.addEventListener('click', function () {
        listBtn.classList.add('active');
        gridBtn.classList.remove('active');
        productsContainer.classList.add('view-list');
        filterState.viewMode = 'list';
      });
    }

    // 9. Active Chip Removal
    document.addEventListener('click', function (e) {
      const removeBtn = e.target.closest('.active-chip-remove');
      if (removeBtn) {
        const type = removeBtn.getAttribute('data-filter-type');
        const val = removeBtn.getAttribute('data-filter-val');

        if (type === 'category') {
          filterState.category = 'all';
          document.querySelectorAll('input[name="category-filter"]').forEach(r => {
            r.checked = r.value === 'all';
          });
        } else if (type === 'brand' && val) {
          filterState.brands = filterState.brands.filter(b => b !== val);
          document.querySelectorAll(`input[name="brand-filter"][value="${val}"]`).forEach(cb => {
            cb.checked = false;
          });
        } else if (type === 'price') {
          filterState.minPrice = null;
          filterState.maxPrice = null;
          document.querySelectorAll('.price-number-input').forEach(inp => inp.value = '');
          document.querySelectorAll('.price-pill-btn').forEach(p => p.classList.remove('active'));
        } else if (type === 'gender') {
          filterState.gender = 'all';
          document.querySelectorAll('input[name="gender-filter"]').forEach(r => {
            r.checked = r.value === 'all';
          });
        } else if (type === 'search') {
          filterState.searchQuery = '';
          const inp = document.getElementById('catalog-search');
          if (inp) inp.value = '';
          const sc = document.getElementById('catalog-search-clear');
          if (sc) sc.classList.remove('visible');
        }

        applyFiltersAndRender();
      }

      // Clear All Click (from chips row or empty state or sidebar)
      if (e.target.closest('#btn-chips-clear-all') || e.target.closest('#empty-state-clear-btn') || e.target.closest('.sidebar-clear-all-btn')) {
        clearAllFilters();
      }
    });

    // 10. Wishlist Toggle Event Delegation
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('.product-wishlist-btn');
      if (!btn) return;

      e.preventDefault();
      const productId = btn.getAttribute('data-id');
      if (!productId) return;

      let wishlist = getWishlistItems();
      const isSaved = wishlist.includes(productId);

      if (isSaved) {
        wishlist = wishlist.filter(id => id !== productId);
      } else {
        wishlist.push(productId);
      }

      setWishlistItems(wishlist);

      // Synchronize all buttons on page for this product
      document.querySelectorAll(`.product-wishlist-btn[data-id="${productId}"]`).forEach(b => {
        if (!isSaved) {
          b.classList.add('active');
          b.setAttribute('aria-pressed', 'true');
          b.setAttribute('aria-label', 'Remove from wishlist');
          const icon = b.querySelector('i');
          if (icon) icon.className = 'fa-solid fa-heart';
        } else {
          b.classList.remove('active');
          b.setAttribute('aria-pressed', 'false');
          b.setAttribute('aria-label', 'Add to wishlist');
          const icon = b.querySelector('i');
          if (icon) icon.className = 'fa-regular fa-heart';
        }
      });

      updateHeaderWishlistBadge(wishlist.length);
    });

    // 11. Mobile Filter Drawer Open / Close
    const mobileFilterBtn = document.getElementById('mobile-filter-btn');
    const drawer = document.getElementById('mobile-filter-drawer');
    const backdrop = document.getElementById('mobile-filter-backdrop');
    const closeBtn = document.getElementById('mobile-drawer-close');
    const applyDrawerBtn = document.getElementById('mobile-drawer-apply-btn');
    const clearDrawerBtn = document.getElementById('mobile-drawer-clear-btn');

    function openMobileDrawer() {
      if (drawer && backdrop) {
        drawer.classList.add('open');
        backdrop.classList.add('active');
        document.body.style.overflow = 'hidden';
        if (closeBtn) setTimeout(() => closeBtn.focus(), 100);
      }
    }

    function closeMobileDrawer() {
      if (drawer && backdrop) {
        drawer.classList.remove('open');
        backdrop.classList.remove('active');
        document.body.style.overflow = '';
        if (mobileFilterBtn) mobileFilterBtn.focus();
      }
    }

    if (mobileFilterBtn) mobileFilterBtn.addEventListener('click', openMobileDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeMobileDrawer);
    if (backdrop) backdrop.addEventListener('click', closeMobileDrawer);
    if (applyDrawerBtn) {
      applyDrawerBtn.addEventListener('click', function () {
        closeMobileDrawer();
        const mainGrid = document.getElementById('shop-products-container');
        if (mainGrid) {
          mainGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }
    if (clearDrawerBtn) {
      clearDrawerBtn.addEventListener('click', function () {
        clearAllFilters();
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer && drawer.classList.contains('open')) {
        closeMobileDrawer();
      }
    });
  }

  /**
   * Dynamically updates category filter counts in sidebar and mobile drawer.
   */
  function updateCategoryCounts() {
    if (!window.PKProducts) return;
    const all = window.PKProducts.getAll();
    const counts = {
      all: all.length,
      mens: 0,
      womens: 0,
      smartwatches: 0,
      clocks: 0
    };
    all.forEach(p => {
      const cat = (typeof window.PKProducts.normalizeCategory === 'function')
        ? window.PKProducts.normalizeCategory(p.category)
        : p.category;
      if (counts[cat] !== undefined) {
        counts[cat]++;
      }
    });

    document.querySelectorAll('input[name="category-filter"]').forEach(radio => {
      const val = radio.value;
      const countEl = radio.closest('.filter-checkbox-label')?.querySelector('.filter-count');
      if (countEl && counts[val] !== undefined) {
        countEl.textContent = `(${counts[val]})`;
      }
    });
  }

  /**
   * Boot the shop catalogue on DOM ready.
   */
  document.addEventListener('DOMContentLoaded', function () {
    // 0. Update category counts dynamically
    updateCategoryCounts();

    // 1. Populate dynamic brand filters in desktop sidebar and mobile drawer
    populateDynamicBrandFilters('sidebar-brands-list');
    populateDynamicBrandFilters('mobile-drawer-brands-list');

    // 2. Parse URL query parameters
    parseURLQueryParameters();

    // 3. Synchronize initial category & gender UI radio selections
    if (filterState.category) {
      document.querySelectorAll(`input[name="category-filter"][value="${filterState.category}"]`).forEach(r => {
        r.checked = true;
      });
    }
    if (filterState.gender) {
      document.querySelectorAll(`input[name="gender-filter"][value="${filterState.gender}"]`).forEach(r => {
        r.checked = true;
      });
    }
    if (filterState.minPrice !== null) {
      document.querySelectorAll('.price-min-input').forEach(inp => inp.value = filterState.minPrice);
    }
    if (filterState.maxPrice !== null) {
      document.querySelectorAll('.price-max-input').forEach(inp => inp.value = filterState.maxPrice);
    }

    // 4. Wire all interactive events
    initCatalogueEvents();

    // 5. Initial filter calculation and product rendering
    applyFiltersAndRender();
  });

})();

