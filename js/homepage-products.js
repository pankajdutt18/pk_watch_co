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
    global.PKHomepageData = {
      categories: global.PKProducts.getCategories(),
      get brands() {
        const realBrands = [
          'Casio', 'Fossil', 'Titan', 'Fastrack', 'Sonata', 'Timex',
          'Tommy Hilfiger', 'Armani Exchange', 'Police', 'Movado',
          'Seiko', 'Giordano', 'Swiss Eagle', 'Maxima'
        ];
        return global.PKProducts.getBrands().filter(b => realBrands.includes(b.name));
      },
      get featuredProducts() {
        const all = global.PKProducts.getAll();
        const customFeatured = all.filter(p => String(p.id).startsWith('pk-custom-') && p.featured);
        const defaultFeatured = all.filter(p => ['pk-feat-01', 'pk-feat-02', 'pk-feat-03', 'pk-feat-04'].includes(p.id));
        return [...customFeatured, ...defaultFeatured];
      },
      get newArrivals() {
        const all = global.PKProducts.getAll();
        const customNew = all.filter(p => String(p.id).startsWith('pk-custom-') && p.isNewArrival !== false);
        const defaultNew = all.filter(p => ['pk-new-01', 'pk-new-02', 'pk-new-03', 'pk-new-04'].includes(p.id));
        return [...customNew, ...defaultNew];
      }
    };
  }

  if (typeof window !== 'undefined' && global.PKHomepageData) {
    window.PKHomepageData = global.PKHomepageData;
  }

})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
