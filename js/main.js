/**
 * ============================================================================
 * P. K. WATCH CO. — MAIN APPLICATION SCRIPT (main.js)
 * Phase 1: Project Setup & Design System
 * 
 * Purpose:
 * Initializes shared components on DOM ready, manages mobile menu interactivity,
 * handles accessibility (ARIA attributes, keyboard navigation), and ensures safe
 * execution across all pages.
 * ============================================================================
 */

(function () {
  'use strict';

  /**
   * Initializes the shared components (Announcement, Header, Footer)
   * into their designated mounting containers.
   */
  function initSharedComponents() {
    if (typeof window.PKComponents === 'undefined') {
      console.warn('[P.K. Watch Co.] Components library (components.js) not loaded.');
      return;
    }

    // Check optional page identifier specified on <body data-page="...">
    const activePage = document.body.getAttribute('data-page') || '';

    // Render components
    window.PKComponents.renderAnnouncement('announcement-root');
    window.PKComponents.renderHeader('header-root', activePage);
    window.PKComponents.renderFooter('footer-root');
  }

  /**
   * Sets up interactive and accessible mobile navigation behavior.
   * Handles opening, closing, backdrop dismissal, body scroll locking,
   * and keyboard 'Escape' support.
   */
  function initMobileMenu() {
    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const closeBtn = document.getElementById('mobile-menu-close');
    const drawer = document.getElementById('mobile-nav-drawer');
    const backdrop = document.getElementById('mobile-nav-backdrop');

    if (!toggleBtn || !drawer || !backdrop) {
      return;
    }

    /**
     * Opens the mobile menu drawer.
     */
    function openMenu() {
      drawer.classList.add('open');
      backdrop.classList.add('active');
      toggleBtn.setAttribute('aria-expanded', 'true');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden'; // Prevent background scrolling

      // Set focus to the close button for keyboard accessibility
      if (closeBtn) {
        setTimeout(() => closeBtn.focus(), 100);
      }
    }

    /**
     * Closes the mobile menu drawer.
     */
    function closeMenu() {
      drawer.classList.remove('open');
      backdrop.classList.remove('active');
      toggleBtn.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = ''; // Restore background scrolling

      // Return focus to toggle button
      toggleBtn.focus();
    }

    // Click event listeners
    toggleBtn.addEventListener('click', openMenu);
    
    if (closeBtn) {
      closeBtn.addEventListener('click', closeMenu);
    }
    
    backdrop.addEventListener('click', closeMenu);

    // Keyboard support: Close on 'Escape' key
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && drawer.classList.contains('open')) {
        closeMenu();
      }
    });
  }

  /**
   * Ensures the copyright year in the footer is always up to date.
   */
  function updateCopyrightYear() {
    const yearSpan = document.getElementById('current-year');
    if (yearSpan) {
      yearSpan.textContent = new Date().getFullYear();
    }
  }

  /**
   * Initial boot sequence when the DOM is fully loaded.
   */
  document.addEventListener('DOMContentLoaded', function () {
    // 1. Mount shared header and footer
    initSharedComponents();

    // 2. Initialize mobile navigation behavior
    initMobileMenu();

    // 3. Ensure dynamic year is set
    updateCopyrightYear();

    // 4. Verify LocalStorage utility readiness & refresh badge counts
    if (window.PKStorage && window.PKStorage.isAvailable()) {
      if (window.PKComponents && typeof window.PKComponents.updateHeaderCounts === 'function') {
        window.PKComponents.updateHeaderCounts();
      }
    }
  });

})();

