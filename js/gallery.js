/**
 * ============================================================================
 * P. K. WATCH CO. — GALLERY & LIGHTBOX CONTROLLER (gallery.js)
 * Phase 6: Additional Website Pages
 * 
 * Purpose:
 * Controls the showroom visual gallery and accessible full-screen lightbox modal.
 * Manages image transitions, keyboard navigation (Escape, ArrowLeft, ArrowRight),
 * touch/click navigation, and focus management.
 * ============================================================================
 */

(function () {
  'use strict';

  // Authoritative Gallery Items
  const galleryItems = [
    {
      src: 'assets/images/store/boutique-interior.png',
      title: 'Showroom Interior & Central Aisle',
      badge: 'Main Showroom',
      desc: 'Spacious central aisle flanked by illuminated multi-brand counters, cream and beige architectural finishes, and bright product-display track lighting.'
    },
    {
      src: 'assets/images/store/storefront-showcase.png',
      title: 'Storefront Exterior & Signature Showcase',
      badge: 'Street Facade',
      desc: 'Street-facing commercial storefront in Ludhiana, Punjab featuring the prominent red-orange P. K. WATCH CO. fascia and illuminated showcase windows.'
    },
    {
      src: 'assets/images/store/Illuminated Luxury Watch Boutique.png',
      title: 'Glass Presentation Counters',
      badge: 'Inspection Area',
      desc: 'Long glass display counters featuring velvet watch presentation trays, consultation seating, and dedicated examination lighting for dial inspections.'
    },
    {
      src: 'assets/images/store/Luxury Watch Store Clock Wall.png',
      title: 'Brand Cabinets & Wall Horology',
      badge: 'Wall Horology',
      desc: 'Dedicated watch-brand showcases alongside architectural pendulum wall clocks and heritage Roman numeral wall timepieces.'
    }
  ];

  let currentIndex = 0;
  let lastActiveTrigger = null;

  /**
   * Updates the lightbox modal display with the currently active image.
   */
  function updateLightboxView() {
    const item = galleryItems[currentIndex];
    if (!item) return;

    const img = document.getElementById('lightbox-img');
    const titleEl = document.getElementById('lightbox-title');
    const descEl = document.getElementById('lightbox-desc');
    const counterEl = document.getElementById('lightbox-counter');

    if (img) {
      img.style.opacity = '0.3';
      setTimeout(() => {
        img.src = item.src;
        img.alt = item.title;
        img.style.opacity = '1';
      }, 100);
    }

    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.desc;
    if (counterEl) counterEl.textContent = `Rendering ${currentIndex + 1} of ${galleryItems.length}`;
  }

  /**
   * Opens the lightbox modal.
   */
  function openLightbox(index, triggerEl) {
    const modal = document.getElementById('gallery-lightbox');
    if (!modal) return;

    currentIndex = (index >= 0 && index < galleryItems.length) ? index : 0;
    lastActiveTrigger = triggerEl || null;

    updateLightboxView();
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const closeBtn = document.getElementById('lightbox-close-btn');
    if (closeBtn) {
      setTimeout(() => closeBtn.focus(), 120);
    }
  }

  /**
   * Closes the lightbox modal.
   */
  function closeLightbox() {
    const modal = document.getElementById('gallery-lightbox');
    if (!modal) return;

    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    if (lastActiveTrigger && typeof lastActiveTrigger.focus === 'function') {
      lastActiveTrigger.focus();
    }
  }

  /**
   * Navigates to the next image in the gallery sequence.
   */
  function nextImage() {
    currentIndex = (currentIndex + 1) % galleryItems.length;
    updateLightboxView();
  }

  /**
   * Navigates to the previous image in the gallery sequence.
   */
  function prevImage() {
    currentIndex = (currentIndex - 1 + galleryItems.length) % galleryItems.length;
    updateLightboxView();
  }

  /**
   * Binds all gallery interaction events on DOM ready.
   */
  function initGallery() {
    // 1. Bind Open buttons / cards
    document.querySelectorAll('[data-gallery-index]').forEach(trigger => {
      // Don't bind openLightbox to the swap buttons
      if (trigger.classList.contains('gallery-swap-btn')) return;

      trigger.addEventListener('click', function (e) {
        e.preventDefault();
        const idx = parseInt(this.getAttribute('data-gallery-index'), 10);
        openLightbox(idx, this);
      });
    });

    // 1b. Bind Gallery View Switcher Buttons (e.g. Card 3 dual-image toggle)
    document.querySelectorAll('.gallery-swap-btn').forEach(btn => {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const newSrc = this.getAttribute('data-img-src');
        const img = document.getElementById('gallery-card-3-img');
        if (img && newSrc) {
          img.src = newSrc;
          // Update corresponding galleryItems[2] src
          galleryItems[2].src = newSrc;
        }

        // Toggle active styling
        const parent = this.closest('.gallery-view-switcher');
        if (parent) {
          parent.querySelectorAll('.gallery-swap-btn').forEach(b => {
            b.classList.remove('active');
            b.classList.add('btn-outline-dark');
          });
          this.classList.add('active');
          this.classList.remove('btn-outline-dark');
        }
      });
    });

    // 2. Bind Lightbox Navigation Controls
    const closeBtn = document.getElementById('lightbox-close-btn');
    const prevBtn = document.getElementById('lightbox-prev-btn');
    const nextBtn = document.getElementById('lightbox-next-btn');
    const modal = document.getElementById('gallery-lightbox');

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (prevBtn) prevBtn.addEventListener('click', prevImage);
    if (nextBtn) nextBtn.addEventListener('click', nextImage);

    // Close on click outside content
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target === this) {
          closeLightbox();
        }
      });
    }

    // Keyboard support: Escape, ArrowLeft, ArrowRight
    document.addEventListener('keydown', function (e) {
      if (!modal || !modal.classList.contains('active')) return;

      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        nextImage();
      } else if (e.key === 'ArrowLeft') {
        prevImage();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initGallery);

})();

