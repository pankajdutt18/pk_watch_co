/**
 * ============================================================================
 * P. K. WATCH CO. — REUSABLE UI COMPONENTS (components.js)
 * Phase 1: Project Setup & Design System
 * 
 * Purpose:
 * Renders the shared header, announcement bar, and footer dynamically into
 * mounting elements (<div id="..."></div>) on every page. This prevents markup
 * duplication and maintains a single source of truth for navigation and branding.
 * ============================================================================
 */

(function (global) {
  'use strict';

  /**
   * Helper function to detect which page is currently loaded in the browser.
   * Compares the current window path against target HTML file names.
   * 
   * @param {string} targetPage - Filename to check (e.g., 'index.html', 'shop.html')
   * @returns {boolean} True if current URL matches the target page.
   */
  function isCurrentPage(targetPage) {
    if (typeof window === 'undefined') return false;
    const currentPath = window.location.pathname.toLowerCase();
    
    // Normalize root path to 'index.html'
    if ((targetPage === 'index.html' || targetPage === '') && 
        (currentPath.endsWith('/') || currentPath.endsWith('/index.html') || currentPath.endsWith('index'))) {
      return true;
    }
    
    return currentPath.endsWith(targetPage.toLowerCase());
  }

  /**
   * 1. Renders the Slim Top Announcement Bar
   * Mounted in: <div id="announcement-root"></div>
   * 
   * @param {string} containerId - Element ID to mount into (default: 'announcement-root')
   */
  function renderAnnouncement(containerId = 'announcement-root') {
    const container = document.getElementById(containerId);
    if (!container) return;

    container.innerHTML = `
      <aside class="announcement-bar" role="region" aria-label="Store Announcement">
        <div class="container">
          <p class="announcement-text">
            <span class="announcement-dot" aria-hidden="true"></span>
            Discover watches for every moment.
          </p>
        </div>
      </aside>
    `;
  }

  /**
   * 2. Renders the Main Header & Responsive Navigation
   * Mounted in: <div id="header-root"></div>
   * 
   * @param {string} containerId - Element ID to mount into (default: 'header-root')
   * @param {string} activePage - Optional page identifier override
   */
  function renderHeader(containerId = 'header-root', activePage = '') {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Determine active navigation states
    const isHome = activePage === 'home' || isCurrentPage('index.html');
    const isShop = activePage === 'shop' || activePage === 'product' || isCurrentPage('shop.html') || isCurrentPage('product.html');
    const isAbout = activePage === 'about' || isCurrentPage('about.html');
    const isGallery = activePage === 'gallery' || isCurrentPage('gallery.html');
    const isLocation = activePage === 'location' || isCurrentPage('location.html');
    const isContact = activePage === 'contact' || isCurrentPage('contact.html');
    const isWishlist = activePage === 'wishlist' || isCurrentPage('wishlist.html');
    const isCart = activePage === 'cart' || activePage === 'checkout' || isCurrentPage('cart.html') || isCurrentPage('checkout.html') || isCurrentPage('order-confirmation.html');

    // Retrieve saved wishlist count safely
    let wishlistCount = 0;
    let cartCount = 0;
    if (typeof global.PKStorage !== 'undefined' && global.PKStorage.isAvailable()) {
      const savedWishlist = global.PKStorage.get('pk_wishlist_items', []);
      if (Array.isArray(savedWishlist)) {
        wishlistCount = savedWishlist.length;
      }
      const savedCart = global.PKStorage.get('pk_cart_items', []);
      if (Array.isArray(savedCart)) {
        cartCount = savedCart.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 1), 0);
      }
    }

    container.innerHTML = `
      <header class="site-header" role="banner">
        <div class="container">
          <div class="header-inner">
            
            <!-- Brand Wordmark -->
            <a href="index.html" class="brand-wordmark" aria-label="P. K. Watch Co. - Return to Homepage">
              <span class="wordmark-title">
                P. K. WATCH CO<span class="wordmark-accent">.</span>
              </span>
              <span class="wordmark-location">Ghumar Mandi, Ludhiana &bull; Est. 1950</span>
            </a>

            <!-- Desktop Navigation Menu -->
            <nav class="desktop-nav" role="navigation" aria-label="Main Navigation">
              <ul class="nav-list">
                <li>
                  <a href="index.html" class="nav-link ${isHome ? 'active' : ''}" ${isHome ? 'aria-current="page"' : ''}>
                    Home
                  </a>
                </li>
                <li>
                  <a href="shop.html" class="nav-link ${isShop ? 'active' : ''}" ${isShop ? 'aria-current="page"' : ''}>
                    Shop
                  </a>
                </li>
                <li>
                  <a href="about.html" class="nav-link ${isAbout ? 'active' : ''}" ${isAbout ? 'aria-current="page"' : ''}>
                    About Us
                  </a>
                </li>
                <li>
                  <a href="gallery.html" class="nav-link ${isGallery ? 'active' : ''}" ${isGallery ? 'aria-current="page"' : ''}>
                    Gallery
                  </a>
                </li>
                <li>
                  <a href="location.html" class="nav-link ${isLocation ? 'active' : ''}" ${isLocation ? 'aria-current="page"' : ''}>
                    Location
                  </a>
                </li>
                <li>
                  <a href="contact.html" class="nav-link ${isContact ? 'active' : ''}" ${isContact ? 'aria-current="page"' : ''}>
                    Contact
                  </a>
                </li>
              </ul>
            </nav>

            <!-- Header Action Icons -->
            <div class="header-actions">
              <!-- Search Icon Link -->
              <a href="shop.html" class="action-icon-link" aria-label="Search watches in catalog">
                <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
              </a>

              <!-- Wishlist Icon Link -->
              <a href="wishlist.html" class="action-icon-link ${isWishlist ? 'active' : ''}" aria-label="View saved wishlist">
                <i class="fa-regular fa-heart" aria-hidden="true"></i>
                <span class="badge-count wishlist-badge-count" aria-label="${wishlistCount} items in wishlist">${wishlistCount}</span>
              </a>

              <!-- Shopping Cart Icon Link -->
              <a href="cart.html" class="action-icon-link ${isCart ? 'active' : ''}" aria-label="View shopping bag">
                <i class="fa-solid fa-bag-shopping" aria-hidden="true"></i>
                <span class="badge-count cart-badge-count" aria-label="${cartCount} items in cart">${cartCount}</span>
              </a>

              <!-- Admin Portal Button / Logo -->
              <a href="admin.html" class="action-icon-link admin-header-link" aria-label="Admin Management Panel" title="Admin Portal">
                <i class="fa-solid fa-user-shield" aria-hidden="true"></i>
              </a>

              <!-- Mobile Menu Toggle Button -->
              <button 
                type="button" 
                class="mobile-menu-toggle" 
                id="mobile-menu-toggle" 
                aria-label="Open navigation menu" 
                aria-expanded="false" 
                aria-controls="mobile-nav-drawer"
              >
                <i class="fa-solid fa-bars" aria-hidden="true"></i>
              </button>
            </div>

          </div>
        </div>
      </header>

      <!-- Mobile Navigation Drawer & Backdrop -->
      <div class="mobile-nav-backdrop" id="mobile-nav-backdrop" aria-hidden="true"></div>
      
      <nav id="mobile-nav-drawer" class="mobile-nav-drawer" role="navigation" aria-label="Mobile Navigation" aria-hidden="true">
        <div class="mobile-nav-header">
          <a href="index.html" class="brand-wordmark" aria-label="P. K. Watch Co. Homepage">
            <span class="wordmark-title" style="font-size: 1.25rem;">
              P. K. WATCH CO<span class="wordmark-accent">.</span>
            </span>
            <span class="wordmark-location">Ghumar Mandi, Ludhiana</span>
          </a>
          <button 
            type="button" 
            class="mobile-close-btn" 
            id="mobile-menu-close" 
            aria-label="Close navigation menu"
          >
            <i class="fa-solid fa-xmark" aria-hidden="true"></i>
          </button>
        </div>

        <div class="mobile-nav-body">
          <ul class="mobile-nav-list">
            <li>
              <a href="index.html" class="mobile-nav-link ${isHome ? 'active' : ''}">
                <span>Home</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
            <li>
              <a href="shop.html" class="mobile-nav-link ${isShop ? 'active' : ''}">
                <span>Shop All Watches</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
            <li>
              <a href="index.html#brands" class="mobile-nav-link">
                <span>Featured Brands</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
            <li>
              <a href="about.html" class="mobile-nav-link ${isAbout ? 'active' : ''}">
                <span>About Us</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
            <li>
              <a href="gallery.html" class="mobile-nav-link ${isGallery ? 'active' : ''}">
                <span>Showroom Gallery</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
            <li>
              <a href="location.html" class="mobile-nav-link ${isLocation ? 'active' : ''}">
                <span>Store Location &amp; Map</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
            <li>
              <a href="contact.html" class="mobile-nav-link ${isContact ? 'active' : ''}">
                <span>Contact Showroom</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
            <li>
              <a href="admin.html" class="mobile-nav-link" style="color: var(--color-brand); font-weight: var(--fw-semibold);">
                <span><i class="fa-solid fa-user-shield"></i> Admin Panel</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
            <li>
              <a href="wishlist.html" class="mobile-nav-link ${isWishlist ? 'active' : ''}">
                <span>Saved Wishlist (<span class="wishlist-badge-count">${wishlistCount}</span>)</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
            <li>
              <a href="cart.html" class="mobile-nav-link ${isCart ? 'active' : ''}">
                <span>Shopping Bag (<span class="cart-badge-count">${cartCount}</span>)</span>
                <i class="fa-solid fa-chevron-right" aria-hidden="true"></i>
              </a>
            </li>
          </ul>
        </div>

        <div class="mobile-nav-footer">
          <div class="mobile-retail-note">
            <strong>P. K. WATCH CO. (Est. 1950)</strong>
                              Opp. Royal Hostel For Boys, Adjoining G K Digital, Ghumar Mandi, Ludhiana &ndash; 141001, Punjab<br>
            Multi-brand wristwatches &amp; wall clocks. &bull; <a href="tel:+919872530030" style="color: inherit;">+91 98725 30030</a>
          </div>
        </div>
      </nav>
    `;
  }

  /**
   * 3. Renders the Reusable Footer
   * Mounted in: <div id="footer-root"></div>
   * 
   * @param {string} containerId - Element ID to mount into (default: 'footer-root')
   */
  function renderFooter(containerId = 'footer-root') {
    const container = document.getElementById(containerId);
    if (!container) return;

    // Get current year for copyright
    const currentYear = new Date().getFullYear();

    container.innerHTML = `
      <footer class="site-footer" role="contentinfo">
        <div class="container">
          <div class="footer-grid">
            
            <!-- Column 1: Brand & Heritage -->
            <div class="footer-col">
              <a href="index.html" class="brand-wordmark" aria-label="P. K. Watch Co. Homepage">
                <span class="wordmark-title" style="font-size: 1.35rem;">
                  P. K. WATCH CO<span class="wordmark-accent">.</span>
                </span>
                <span class="wordmark-location">Ghumar Mandi, Ludhiana &bull; Est. 1950</span>
              </a>
              <p class="footer-desc">
                Trusted multi-brand watch &amp; clock showroom in Ghumar Mandi, Ludhiana since 1950. Rated 4.3&#9733; (337+ Google reviews) for authentic timepieces, personal service, and expert watch repairs.

              </p>
              <div class="footer-showroom-badge">
                <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
                <span>Opp. Royal Hostel For Boys, Adjoining G K Digital, Ghumar Mandi, Ludhiana &ndash; 141001</span>
              </div>
            </div>

            <!-- Column 2: Navigation -->
            <div class="footer-col">
              <h2 class="footer-col-title">Navigation</h2>
              <ul class="footer-nav-list">
                <li><a href="index.html" class="footer-nav-link">Home</a></li>
                <li><a href="shop.html" class="footer-nav-link">Shop</a></li>
                <li><a href="about.html" class="footer-nav-link">About Us</a></li>
                <li><a href="gallery.html" class="footer-nav-link">Showroom Gallery</a></li>
                <li><a href="location.html" class="footer-nav-link">Store Location</a></li>
                <li><a href="contact.html" class="footer-nav-link">Contact</a></li>
                <li><a href="admin.html" class="footer-nav-link"><i class="fa-solid fa-user-shield" style="color: var(--color-brand); font-size: 0.75rem;"></i> Admin Panel</a></li>
              </ul>
            </div>

            <!-- Column 3: Shopping Links -->
            <div class="footer-col">
              <h2 class="footer-col-title">Categories</h2>
              <ul class="footer-nav-list">
                <li><a href="shop.html?category=mens" class="footer-nav-link">Men's Watches</a></li>
                <li><a href="shop.html?category=womens" class="footer-nav-link">Women's Watches</a></li>
                <li><a href="shop.html?category=smartwatches" class="footer-nav-link">Smartwatches</a></li>
                <li><a href="shop.html?category=clocks" class="footer-nav-link">Clocks</a></li>
              </ul>
            </div>

            <!-- Column 4: Contact & Physical Store -->
            <div class="footer-col">
              <h2 class="footer-col-title">Retail Showroom</h2>
              <div class="footer-contact-item">
                <i class="fa-solid fa-store" aria-hidden="true"></i>
                <div>
                  <strong>P. K. WATCH CO. (Est. 1950)</strong><br>
                                    Opp. Royal Hostel For Boys, Adjoining G K Digital, Ghumar Mandi, Ludhiana &ndash; 141001, Punjab<br>
                  <a href="https://www.google.com/maps/place/P.+K.+WATCH+CO./@30.9035982,75.8279018,17z/data=!3m2!4b1!5s0x391a83b89ea5865f:0x7c6678d7b1f779e7!4m6!3m5!1s0x391a8377c048ac8d:0x1d71db54bf70e217!8m2!3d30.9035982!4d75.8304767!16s%2Fg%2F1tgyv2k6" target="_blank" rel="noopener noreferrer" style="color: var(--color-brand); font-size: var(--text-xs); text-decoration: none; display: inline-flex; align-items: center; gap: 4px; margin-top: 4px;">
                    Open in Google Maps <i class="fa-solid fa-arrow-right" aria-hidden="true"></i>
                  </a>
                </div>
              </div>
              <div class="footer-contact-item">
                <i class="fa-solid fa-circle-check" aria-hidden="true"></i>
                <div>
                  Mon&ndash;Sat: 10:40 AM &ndash; 9:00 PM | Sun: 11:30 AM &ndash; 9:00 PM<br><a href="tel:+919872530030" style="color: inherit; text-decoration: none;">+91 98725 30030</a> &bull; <a href="https://wa.me/919872530030?text=Hi%20P.K.%20Watch%20Co.,%20I%20would%20like%20to%20enquire%20about%20a%20watch%20at%20your%20Ghumar%20Mandi%20showroom." target="_blank" rel="noopener noreferrer" style="color: var(--color-brand); text-decoration: none;">WhatsApp Desk</a>
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- Bottom Copyright Bar -->
        <div class="footer-bottom">
          <div class="container">
            <div class="footer-bottom-inner">
              <p class="footer-copy">
                &copy; <span id="current-year">${currentYear}</span> P. K. WATCH CO. All rights reserved.
              </p>
              <p class="footer-phase-note">
                Est. 1950 &bull; Ghumar Mandi, Ludhiana &bull; 4.3&#9733; (337+ Google Reviews)
              </p>
            </div>
          </div>
        </div>
      </footer>
    `;

    renderFloatingActions();
  }

  /**
   * 3b. Renders Shared Desktop Floating WhatsApp & Mobile Sticky Action Bar
   * Appends once to document.body across all pages (idempotent).
   */
  function renderFloatingActions() {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.querySelector('.pk-whatsapp-float') || document.querySelector('.pk-mobile-action-bar')) {
      return;
    }

    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <a href="https://wa.me/919872530030?text=Hi%20P.K.%20Watch%20Co.,%20I%20have%20an%20enquiry%20from%20your%20website."
        target="_blank" rel="noopener noreferrer" class="pk-whatsapp-float" aria-label="Chat with P. K. Watch Co. on WhatsApp">
        <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
        <span>Ask Stock on WhatsApp</span>
      </a>

      <nav class="pk-mobile-action-bar" aria-label="Quick Store Actions">
        <a href="tel:+919872530030">
          <i class="fa-solid fa-phone" aria-hidden="true"></i>
          <span>Call</span>
        </a>
        <a href="https://wa.me/919872530030?text=Hi%20P.K.%20Watch%20Co.,%20I%20am%20interested%20in%20a%20watch%20at%20your%20Ghumar%20Mandi%20showroom."
          target="_blank" rel="noopener noreferrer" class="pk-wa-tab">
          <i class="fa-brands fa-whatsapp" aria-hidden="true"></i>
          <span>WhatsApp</span>
        </a>
        <a href="https://www.google.com/maps/place/P.+K.+WATCH+CO./@30.9035982,75.8279018,17z/data=!3m2!4b1!5s0x391a83b89ea5865f:0x7c6678d7b1f779e7!4m6!3m5!1s0x391a8377c048ac8d:0x1d71db54bf70e217!8m2!3d30.9035982!4d75.8304767!16s%2Fg%2F1tgyv2k6"
          target="_blank" rel="noopener noreferrer">
          <i class="fa-solid fa-location-dot" aria-hidden="true"></i>
          <span>Directions</span>
        </a>
      </nav>
    `;

    while (wrapper.firstElementChild) {
      document.body.appendChild(wrapper.firstElementChild);
    }
  }

  /**
   * 4. Centralized Header Counts Updater
   * Updates all .wishlist-badge-count and .cart-badge-count elements across desktop and mobile.
   */
  function updateHeaderCounts() {
    let wishlistCount = 0;
    let cartCount = 0;
    if (typeof global.PKStorage !== 'undefined' && global.PKStorage.isAvailable()) {
      const savedWishlist = global.PKStorage.get('pk_wishlist_items', []);
      if (Array.isArray(savedWishlist)) {
        // Extract string IDs or object IDs safely and deduplicate
        const uniqueIds = new Set();
        savedWishlist.forEach(item => {
          const id = typeof item === 'string' ? item : (item && item.id);
          if (id) uniqueIds.add(String(id).trim().toLowerCase());
        });
        wishlistCount = uniqueIds.size;
      }
      const savedCart = global.PKStorage.get('pk_cart_items', []);
      if (Array.isArray(savedCart)) {
        cartCount = savedCart.reduce((sum, item) => sum + (parseInt(item.quantity, 10) || 1), 0);
      }
    }

    if (typeof document !== 'undefined') {
      document.querySelectorAll('.wishlist-badge-count').forEach(badge => {
        badge.textContent = wishlistCount;
        badge.setAttribute('aria-label', `${wishlistCount} items in wishlist`);
      });

      document.querySelectorAll('.cart-badge-count').forEach(badge => {
        badge.textContent = cartCount;
        badge.setAttribute('aria-label', `${cartCount} items in cart`);
      });
    }

    return { wishlistCount, cartCount };
  }

  /**
   * 5. Shared Accessible Toast Notification
   * Displays non-blocking, accessible feedback toast notifications.
   *
   * @param {string} message - User-facing feedback text
   * @param {'success'|'info'|'error'} type - Notification style
   * @param {number} duration - Milliseconds before auto-dismiss (default: 3200ms)
   */
  function showToast(message, type = 'info', duration = 3200) {
    if (typeof document === 'undefined') return;

    let container = document.getElementById('pk-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'pk-toast-container';
      container.className = 'pk-toast-container';
      container.setAttribute('aria-live', 'polite');
      container.setAttribute('aria-atomic', 'true');
      document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `pk-toast pk-toast-${type}`;
    const iconClass = type === 'success' 
      ? 'fa-circle-check' 
      : (type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-info');

    toast.innerHTML = `
      <i class="fa-solid ${iconClass}" aria-hidden="true"></i>
      <span class="pk-toast-msg">${message}</span>
    `;
    container.appendChild(toast);

    // Trigger smooth fade-in
    if (typeof requestAnimationFrame !== 'undefined') {
      requestAnimationFrame(() => toast.classList.add('visible'));
    } else {
      setTimeout(() => toast.classList.add('visible'), 20);
    }

    // Auto-dismiss after duration
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, duration);
  }

  // Cross-tab storage synchronization
  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    window.addEventListener('storage', function (event) {
      if (event.key === 'pk_cart_items' || event.key === 'pk_wishlist_items') {
        updateHeaderCounts();
      }
    });
  }

  // Expose component render functions globally
  global.PKComponents = {
    renderAnnouncement: renderAnnouncement,
    renderHeader: renderHeader,
    renderFooter: renderFooter,
    renderFloatingActions: renderFloatingActions,
    updateHeaderCounts: updateHeaderCounts,
    showToast: showToast,
    showNotification: showToast
  };
  if (typeof window !== 'undefined') {
    window.PKComponents = global.PKComponents;
  }

})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
