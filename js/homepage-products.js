/**
 * ============================================================================
 * P. K. WATCH CO. — HOMEPAGE PRODUCT & BRAND DATA (homepage-products.js)
 * Synchronized with Central Product Dataset (products.js)
 * ============================================================================
 */

(function (global) {
  'use strict';

  // If central products.js already loaded, ensure PKHomepageData is synchronized
  if (global.PKProducts && global.PKProducts.getAll) {
    const all = global.PKProducts.getAll();
    global.PKHomepageData = {
      categories: global.PKProducts.getCategories(),
      brands: global.PKProducts.getBrands().filter(b => ['Fossil', 'Armani Exchange', 'Michael Kors', 'Emporio Armani', 'Diesel', 'Guess', 'Boss', 'Calvin Klein'].includes(b.name)),
      featuredProducts: all.filter(p => ['pk-feat-01', 'pk-feat-02', 'pk-feat-03', 'pk-feat-04'].includes(p.id)),
      newArrivals: all.filter(p => ['pk-new-01', 'pk-new-02', 'pk-new-03', 'pk-new-04'].includes(p.id))
    };
  }

  if (typeof window !== 'undefined' && global.PKHomepageData) {
    window.PKHomepageData = global.PKHomepageData;
  }

})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
