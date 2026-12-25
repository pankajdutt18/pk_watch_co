/**
 * ============================================================================
 * P. K. WATCH CO. — CENTRAL PRODUCT DATASET (products.js)
 * Phase 3 & Phase 4: Product Catalogue & Product Details
 * 
 * Purpose:
 * Single source of truth for the product catalogue and product details.
 * Contains curated showroom products across Men's Watches, Women's Watches,
 * Smartwatches, Luxury & Dress, Everyday Analog, and Wall & Table Clocks
 * with horology specifications and image galleries.
 * All prices are in Indian Rupees (INR) and formatted via Indian locale.
 * ============================================================================
 */

(function (global) {
  'use strict';

  /**
   * Shared Currency Formatter using Indian locale notation (e.g. 12495 -> ₹12,495)
   * 
   * @param {number} amount - Numeric price
   * @returns {string} Formatted INR currency string
   */
  function formatINR(amount) {
    if (typeof amount !== 'number') return '₹' + amount;
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  }

  // 1. Categories Metadata
  const categories = [
    {
      id: 'cat-mens',
      query: 'mens',
      title: "Men's Watches",
      label: 'Classic, Chronograph & Sport',
      image: 'assets/images/products/mens-watches.jpeg',
      fallback: 'assets/images/products/mens-category.svg',
      link: 'shop.html?category=mens'
    },
    {
      id: 'cat-womens',
      query: 'womens',
      title: "Women's Watches",
      label: 'Elegant, Rose Gold & Minimalist',
      image: 'assets/images/products/womens-watches.jpeg',
      fallback: 'assets/images/products/womens-category.svg',
      link: 'shop.html?category=womens'
    },
    {
      id: 'cat-smartwatches',
      query: 'smartwatches',
      title: 'Smartwatches',
      label: 'Connected Tech & Activity Tracking',
      image: 'assets/images/products/smart-watches.jpeg',
      fallback: 'assets/images/products/smartwatch-category.svg',
      link: 'shop.html?category=smartwatches'
    },
    {
      id: 'cat-luxury-dress',
      query: 'luxury-dress',
      title: 'Luxury & Dress',
      label: 'Executive, Automatic & Formal',
      image: 'assets/images/products/watch-3.jpeg',
      fallback: 'assets/images/products/mens-category.svg',
      link: 'shop.html?category=luxury-dress'
    },
    {
      id: 'cat-everyday-analog',
      query: 'everyday-analog',
      title: 'Everyday Analog',
      label: 'Reliable Daily & Casual Classics',
      image: 'assets/images/products/watch-1.jpeg',
      fallback: 'assets/images/products/mens-category.svg',
      link: 'shop.html?category=everyday-analog'
    },
    {
      id: 'cat-clocks',
      query: 'clocks',
      title: 'Wall & Table Clocks',
      label: 'Wall Horology, Alarm & Table Clocks',
      image: 'assets/images/products/clocks.jpeg',
      fallback: 'assets/images/products/clocks-category.svg',
      link: 'shop.html?category=clocks'
    }
  ];

  // 2. Verified Physical Store Brands (P. K. WATCH CO., Ghumar Mandi, Ludhiana)
  const showroomBrandNames = [
    'Casio',
    'Fossil',
    'Titan',
    'Fastrack',
    'Sonata',
    'Timex',
    'Tommy Hilfiger',
    'Armani Exchange',
    'Police',
    'Movado',
    'Seiko',
    'Giordano',
    'Swiss Eagle',
    'Maxima'
  ];

  const brands = [
    { name: 'Casio', query: 'casio', origin: 'G-Shock, Edifice, Vintage' },
    { name: 'Fossil', query: 'fossil', origin: 'USA' },
    { name: 'Titan', query: 'titan', origin: 'India' },
    { name: 'Fastrack', query: 'fastrack', origin: 'India' },
    { name: 'Sonata', query: 'sonata', origin: 'India' },
    { name: 'Timex', query: 'timex', origin: 'USA' },
    { name: 'Tommy Hilfiger', query: 'tommy-hilfiger', origin: 'USA' },
    { name: 'Armani Exchange', query: 'armani-exchange', origin: 'Italy' },
    { name: 'Police', query: 'police', origin: 'Italy' },
    { name: 'Movado', query: 'movado', origin: 'Switzerland' },
    { name: 'Seiko', query: 'seiko', origin: 'Alarm & Table Clocks' },
    { name: 'Giordano', query: 'giordano', origin: 'Hong Kong' },
    { name: 'Swiss Eagle', query: 'swiss-eagle', origin: 'Switzerland' },
    { name: 'Maxima', query: 'maxima', origin: 'India' },
    { name: 'Michael Kors', query: 'michael-kors', origin: 'USA' },
    { name: 'Emporio Armani', query: 'emporio-armani', origin: 'Italy' },
    { name: 'Diesel', query: 'diesel', origin: 'Italy' },
    { name: 'Guess', query: 'guess', origin: 'USA' },
    { name: 'Boss', query: 'boss', origin: 'Germany' },
    { name: 'Calvin Klein', query: 'calvin-klein', origin: 'USA' },
    { name: 'P. K. Heritage', query: 'pk-heritage', origin: 'India' }
  ];

  // 3. Central Master Catalogue
  const products = [
    // --- MEN'S WATCHES ---
    {
      id: 'pk-feat-01',
      brand: 'Fossil',
      name: 'Grant Chronograph Navy Dial',
      category: 'mens',
      price: 12495,
      image: 'assets/images/products/watch-1.jpeg',
      images: [
        'assets/images/products/watch-1.jpeg',
        'assets/images/products/mens-watches.jpeg'
      ],
      description: 'Roman numeral markers with rich navy blue dial and rose-gold accent finish. Balanced proportions designed for everyday versatility and formal occasions.',
      movement: 'Quartz Chronograph',
      display: 'Chronograph Analog',
      strapMaterial: 'Genuine Leather (Navy Blue)',
      caseMaterial: 'Stainless Steel',
      caseDiameter: '44 mm',
      dialColor: 'Navy Blue & Rose Gold',
      waterResistance: '50 Metres (5 ATM)',
      gender: 'Men',
      featured: true,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000001
    },
    {
      id: 'pk-feat-02',
      brand: 'Armani Exchange',
      name: 'Hampton Minimalist Gunmetal',
      category: 'mens',
      price: 11995,
      image: 'assets/images/products/watch-2.jpeg',
      images: [
        'assets/images/products/watch-2.jpeg'
      ],
      description: 'Sleek monochromatic dark gunmetal finish with signature A|X logo styling. Engineered for a clean, contemporary profile with breathable stainless steel mesh.',
      movement: 'Quartz Three-Hand',
      display: 'Analog Minimalist',
      strapMaterial: 'Stainless Steel Mesh (Gunmetal)',
      caseMaterial: 'Gunmetal Ion-Plated Steel',
      caseDiameter: '46 mm',
      dialColor: 'Sunray Gunmetal Grey',
      waterResistance: '50 Metres (5 ATM)',
      gender: 'Men',
      featured: true,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000002
    },
    {
      id: 'pk-feat-03',
      brand: 'Seiko',
      name: 'Presage Cocktail Time Blue Sunburst',
      category: 'mens',
      price: 38500,
      image: 'assets/images/products/watch-3.jpeg',
      images: [
        'assets/images/products/watch-3.jpeg',
        'assets/images/hero/hero-watch.svg'
      ],
      description: 'Automatic mechanical winding movement with radiant guilloché blue sunburst dial. Inspired by classic bar craft, featuring exhibition caseback and box-shaped glass.',
      movement: 'Automatic Mechanical (Calibre 4R35)',
      display: 'Analog with Date Display',
      strapMaterial: 'Solid Stainless Steel Bracelet',
      caseMaterial: 'Polished Stainless Steel',
      caseDiameter: '40.5 mm',
      dialColor: 'Radiant Sunburst Blue',
      waterResistance: '50 Metres (5 ATM)',
      gender: 'Men',
      featured: true,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000003
    },
    {
      id: 'pk-feat-04',
      brand: 'Casio',
      name: 'Edifice Carbon Chronograph',
      category: 'mens',
      price: 14995,
      image: 'assets/images/products/watch-4.jpeg',
      images: [
        'assets/images/products/watch-4.jpeg'
      ],
      description: 'High-precision solar-assisted chronograph with genuine carbon-textured dial. High-speed multi-hand movement designed for motorsport-inspired accuracy.',
      movement: 'Solar-Powered Quartz Chronograph',
      display: 'Multi-Dial Chronograph',
      strapMaterial: 'Solid Stainless Steel Links',
      caseMaterial: 'Stainless Steel with Carbon Inlay',
      caseDiameter: '45.6 mm',
      dialColor: 'Carbon Weave Black',
      waterResistance: '100 Metres (10 ATM)',
      gender: 'Men',
      featured: true,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000004
    },
    {
      id: 'pk-new-02',
      brand: 'Diesel',
      name: 'Mega Chief Bold Industrial',
      category: 'mens',
      price: 19495,
      image: 'assets/images/products/watch-9.jpeg',
      images: [
        'assets/images/products/watch-9.jpeg'
      ],
      description: 'Signature crown clip design with matte black tactical finish and red accents. Distinctive oversize case delivering an assertive industrial statement.',
      movement: 'Quartz Chronograph',
      display: 'Chronograph Analog',
      strapMaterial: 'Textured Tactical Silicone',
      caseMaterial: 'Matte Black Ion-Plated Steel',
      caseDiameter: '51 mm',
      dialColor: 'Matte Black with Red Accents',
      waterResistance: '100 Metres (10 ATM)',
      gender: 'Men',
      featured: false,
      isNewArrival: true,
      badge: null,
      addedAt: 1698000015
    },
    {
      id: 'pk-new-04',
      brand: 'Calvin Klein',
      name: 'Minimal Clean Steel Mesh',
      category: 'mens',
      price: 13500,
      image: 'assets/images/products/watch-10.jpeg',
      images: [
        'assets/images/products/watch-10.jpeg'
      ],
      description: 'Sophisticated minimalist aesthetic featuring a clean white dial and fine mesh band. Subtle CK branding on an ultra-slim stainless steel housing.',
      movement: 'Swiss Precision Quartz',
      display: 'Two-Hand Minimalist',
      strapMaterial: 'Milanese Steel Mesh',
      caseMaterial: 'Polished Stainless Steel',
      caseDiameter: '40 mm',
      dialColor: 'Optic White & Silver',
      waterResistance: '30 Metres (3 ATM)',
      gender: 'Unisex',
      featured: false,
      isNewArrival: true,
      badge: null,
      addedAt: 1698000016
    },
    {
      id: 'pk-cat-01',
      brand: 'Emporio Armani',
      name: 'Classic Dress Croc Leather',
      category: 'mens',
      price: 22995,
      image: 'assets/images/products/watch-5.jpeg',
      images: [
        'assets/images/products/watch-5.jpeg'
      ],
      description: 'Sophisticated silver dial adorned with the Emporio Armani eagle crest and black leather. Tailored for executive suits and formal celebrations.',
      movement: 'Quartz Three-Hand',
      display: 'Analog with Roman Numerals',
      strapMaterial: 'Embossed Croc Leather (Black)',
      caseMaterial: 'Polished Stainless Steel',
      caseDiameter: '41 mm',
      dialColor: 'Silver Sunburst',
      waterResistance: '50 Metres (5 ATM)',
      gender: 'Men',
      featured: true,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000005
    },
    {
      id: 'pk-cat-02',
      brand: 'Boss',
      name: 'Governor Classic Chronograph',
      category: 'mens',
      price: 24500,
      image: 'assets/images/products/watch-11.webp',
      images: [
        'assets/images/products/watch-11.webp'
      ],
      description: 'Executive chronograph design with deep charcoal sunray dial and brown stitched leather. Precision German-directed horology with timeless presence.',
      movement: 'Quartz Chronograph',
      display: 'Multi-Eye Chronograph',
      strapMaterial: 'Stitched Calfskin Leather (Brown)',
      caseMaterial: 'Stainless Steel',
      caseDiameter: '44 mm',
      dialColor: 'Charcoal Grey',
      waterResistance: '50 Metres (5 ATM)',
      gender: 'Men',
      featured: false,
      isNewArrival: true,
      badge: null,
      addedAt: 1698000017
    },

    // --- WOMEN'S WATCHES ---
    {
      id: 'pk-new-01',
      brand: 'Michael Kors',
      name: 'Slim Runway Champagne Gold',
      category: 'womens',
      price: 16995,
      image: 'assets/images/products/watch-12.jpg',
      images: [
        'assets/images/products/watch-12.jpg'
      ],
      description: 'Monochromatic champagne gold ion-plated stainless steel with sunray dial. An iconic silhouette crafted with slender bracelet links for effortless day-to-evening wear.',
      movement: 'Quartz Three-Hand',
      display: 'Analog Sunray',
      strapMaterial: 'Gold Ion-Plated Stainless Steel',
      caseMaterial: 'Gold Ion-Plated Stainless Steel',
      caseDiameter: '38 mm',
      dialColor: 'Champagne Gold',
      waterResistance: '50 Metres (5 ATM)',
      gender: 'Women',
      featured: false,
      isNewArrival: true,
      badge: null,
      addedAt: 1698000018
    },
    {
      id: 'pk-new-03',
      brand: 'Guess',
      name: 'Frontier Crystal Bezel Two-Tone',
      category: 'womens',
      price: 18995,
      image: 'assets/images/products/watch-13.jpeg',
      images: [
        'assets/images/products/watch-13.jpeg'
      ],
      description: 'Gleaming crystal-studded bezel with versatile two-tone gold and steel bracelet. Triple subdial display tracking day, date, and 24-hour time.',
      movement: 'Multi-Function Quartz',
      display: 'Analog Multi-Eye',
      strapMaterial: 'Two-Tone Stainless Steel',
      caseMaterial: 'Gold & Steel Ion-Plated',
      caseDiameter: '40 mm',
      dialColor: 'Black & Gold Pavé',
      waterResistance: '50 Metres (5 ATM)',
      gender: 'Women',
      featured: false,
      isNewArrival: true,
      badge: null,
      addedAt: 1698000019
    },
    {
      id: 'pk-cat-03',
      brand: 'Fossil',
      name: 'Jacqueline Slim Rose Gold',
      category: 'womens',
      price: 9995,
      image: 'assets/images/products/watch-14.jpeg',
      images: [
        'assets/images/products/watch-14.jpeg',
        'assets/images/products/womens-watches.jpeg'
      ],
      description: 'Understated elegance featuring a slender case, Roman numerals, and rose-gold mesh. Balanced proportions designed for wrist comfort and timeless gifting.',
      movement: 'Quartz Three-Hand',
      display: 'Analog with Date',
      strapMaterial: 'Rose Gold Stainless Steel Mesh',
      caseMaterial: 'Rose Gold Ion-Plated Steel',
      caseDiameter: '36 mm',
      dialColor: 'Clean White with Rose Accents',
      waterResistance: '30 Metres (3 ATM)',
      gender: 'Women',
      featured: false,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000006
    },
    {
      id: 'pk-cat-04',
      brand: 'Armani Exchange',
      name: 'Lady Hampton Crystal Accent',
      category: 'womens',
      price: 13495,
      image: 'assets/images/products/watch-15.jpeg',
      images: [
        'assets/images/products/watch-15.jpeg'
      ],
      description: 'Contemporary feminine styling with crystal indices and deep matte dial. Slim case height complemented by a polished three-link rose-gold bracelet.',
      movement: 'Quartz Three-Hand',
      display: 'Analog with Crystal Markers',
      strapMaterial: 'Rose Gold Stainless Steel Bracelet',
      caseMaterial: 'Stainless Steel',
      caseDiameter: '36 mm',
      dialColor: 'Midnight Black & Rose Gold',
      waterResistance: '50 Metres (5 ATM)',
      gender: 'Women',
      featured: false,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000007
    },
    {
      id: 'pk-cat-05',
      brand: 'Guess',
      name: 'Nova Champagne Glitz',
      category: 'womens',
      price: 15495,
      image: 'assets/images/products/watch-16.jpeg',
      images: [
        'assets/images/products/watch-16.jpeg'
      ],
      description: 'Signature Guess triangle motif with sparkling pavé border on a champagne sunray dial. Polished gold-tone link bracelet with secure jewelry clasp.',
      movement: 'Quartz Three-Hand',
      display: 'Analog Glitz',
      strapMaterial: 'Gold-Tone Stainless Steel',
      caseMaterial: 'Gold-Tone Stainless Steel',
      caseDiameter: '38 mm',
      dialColor: 'Champagne Pavé Glitz',
      waterResistance: '30 Metres (3 ATM)',
      gender: 'Women',
      featured: false,
      isNewArrival: true,
      badge: null,
      addedAt: 1698000020
    },

    // --- SMARTWATCHES ---
    {
      id: 'pk-cat-06',
      brand: 'Fossil',
      name: 'Gen 6 Touchscreen Smartwatch',
      category: 'smartwatches',
      price: 18495,
      image: 'assets/images/products/watch-6.jpeg',
      images: [
        'assets/images/products/watch-6.jpeg',
        'assets/images/products/smart-watches.jpeg'
      ],
      description: 'Always-on AMOLED display with heart rate, blood oxygen tracking, and voice assistance. Rapid charging reaches 80% in approximately 30 minutes.',
      movement: 'Qualcomm Snapdragon Wear 4100+',
      display: '1.28-inch AMOLED Touchscreen',
      strapMaterial: 'Breathable Black Silicone',
      caseMaterial: 'Smoke Grey Stainless Steel',
      caseDiameter: '44 mm',
      dialColor: 'Customizable Digital OLED',
      waterResistance: '3 ATM (Swimproof)',
      gender: 'Unisex',
      featured: true,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000008
    },
    {
      id: 'pk-cat-07',
      brand: 'Diesel',
      name: 'Griffed Connected Smartwatch',
      category: 'smartwatches',
      price: 21995,
      image: 'assets/images/products/watch-17.jpeg',
      images: [
        'assets/images/products/watch-17.jpeg'
      ],
      description: 'Industrial Diesel styling powered by smart notification filters, activity, and sleep monitoring. Cyberpunk interactive dial faces with rugged casing.',
      movement: 'Wearable Connected Processor',
      display: 'High-Res Digital OLED',
      strapMaterial: 'Dual-Layer Leather & Silicone',
      caseMaterial: 'Matte Gunmetal Ion-Plated',
      caseDiameter: '45.5 mm',
      dialColor: 'Interactive Digital Face',
      waterResistance: '3 ATM (Splash Resistant)',
      gender: 'Men',
      featured: false,
      isNewArrival: true,
      badge: null,
      addedAt: 1698000021
    },
    {
      id: 'pk-cat-08',
      brand: 'Emporio Armani',
      name: 'Smartwatch 3 Connected Steel',
      category: 'smartwatches',
      price: 26995,
      image: 'assets/images/products/watch-7.jpeg',
      images: [
        'assets/images/products/watch-7.jpeg'
      ],
      description: 'Italian luxury watch aesthetic seamlessly paired with cutting-edge health tracking. Built-in speaker allows untethered voice calls and notifications.',
      movement: 'Smart Wearable Processor',
      display: 'AMOLED Full Touchscreen',
      strapMaterial: 'Brushed Stainless Steel Links',
      caseMaterial: 'Stainless Steel',
      caseDiameter: '44.5 mm',
      dialColor: 'Curated EA Digital Dials',
      waterResistance: '30 Metres (3 ATM)',
      gender: 'Men',
      featured: true,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000009
    },
    {
      id: 'pk-cat-09',
      brand: 'Casio',
      name: 'G-Shock Bluetooth Connected Hybrid',
      category: 'smartwatches',
      price: 12995,
      image: 'assets/images/products/watch-18.jpeg',
      images: [
        'assets/images/products/watch-18.jpeg'
      ],
      description: 'Shock-resistant resin case with smartphone Bluetooth link for automatic time synchronization. World time for 300 cities, step tracker, and phone finder.',
      movement: 'Bluetooth Connected Tough Quartz',
      display: 'Analog-Digital Hybrid',
      strapMaterial: 'Impact-Resistant Resin',
      caseMaterial: 'Carbon Core Guard Resin',
      caseDiameter: '48.6 mm',
      dialColor: 'Tactical Matte Black',
      waterResistance: '200 Metres (20 ATM)',
      gender: 'Men',
      featured: false,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000010
    },

    // --- CLOCKS ---
    {
      id: 'pk-cat-10',
      brand: 'P. K. Heritage',
      name: 'Heritage Roman Walnut Wall Clock',
      category: 'clocks',
      price: 3495,
      image: 'assets/images/products/watch-8.jpeg',
      images: [
        'assets/images/products/watch-8.jpeg',
        'assets/images/products/clocks.jpeg'
      ],
      description: 'Solid walnut-finish wooden frame with antique Roman numerals and silent sweep movement. Designed for serene living rooms, executive chambers, and retail lounges.',
      movement: 'Silent Sweep Quartz (Non-Ticking)',
      display: 'Classic Roman Analog',
      strapMaterial: 'Wall Mount Bracket (Rear Slot)',
      caseMaterial: 'Solid Hardwood & Beveled Glass',
      caseDiameter: '350 mm (14 inches)',
      dialColor: 'Warm Antique Cream & Gold',
      waterResistance: 'Indoor Wall Mount',
      gender: null,
      featured: true,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000011
    },
    {
      id: 'pk-cat-11',
      brand: 'P. K. Heritage',
      name: 'Minimalist Teakwood Wall Clock',
      category: 'clocks',
      price: 4250,
      image: 'assets/images/products/watch-19.jpeg',
      images: [
        'assets/images/products/watch-19.jpeg'
      ],
      description: 'Contemporary Scandinavian-inspired wooden dial with raised white batons and quiet movement. Crafted from responsibly sourced seasoned teak disc.',
      movement: 'Silent Quartz Movement',
      display: 'Minimalist Baton Analog',
      strapMaterial: 'Flush Wall Mount',
      caseMaterial: 'Natural Seasoned Teakwood',
      caseDiameter: '300 mm (12 inches)',
      dialColor: 'Warm Teak Grain',
      waterResistance: 'Indoor Wall Mount',
      gender: null,
      featured: false,
      isNewArrival: true,
      badge: null,
      addedAt: 1698000022
    },
    {
      id: 'pk-cat-12',
      brand: 'P. K. Heritage',
      name: 'Executive Regulator Wall Clock with Pendulum',
      category: 'clocks',
      price: 8995,
      image: 'assets/images/products/watch-20.jpeg',
      images: [
        'assets/images/products/watch-20.jpeg',
        'assets/images/products/clocks.jpeg'
      ],
      description: 'Architectural mahogany wall clock featuring glass pendulum chamber and brass accents. An authoritative heirloom horology centerpiece.',
      movement: 'Precision Quartz with Swinging Pendulum',
      display: 'Regulator Roman Analog',
      strapMaterial: 'Heavy-Duty Wall Anchor Mount',
      caseMaterial: 'Polished Mahogany & Brass',
      caseDiameter: '650 mm × 260 mm',
      dialColor: 'Ivory White with Brass Rim',
      waterResistance: 'Indoor Wall Mount',
      gender: null,
      featured: false,
      isNewArrival: false,
      badge: null,
      addedAt: 1698000012
    }
  ];

  /**
   * Category normalization helper.
   * Maps varied label inputs (e.g. "Men's Watches", "mens", "Men") to canonical slug.
   */
  function normalizeCategorySlug(cat) {
    if (!cat) return 'mens';
    const c = String(cat).trim().toLowerCase();
    if (c.includes('women')) return 'womens';
    if (c.includes('men') && !c.includes('women')) return 'mens';
    if (c.includes('smart')) return 'smartwatches';
    if (c.includes('luxury') || c.includes('dress')) return 'luxury-dress';
    if (c.includes('everyday') || c.includes('analog')) return 'everyday-analog';
    if (c.includes('clock')) return 'clocks';
    if (c === 'mens' || c === 'womens' || c === 'smartwatches' || c === 'luxury-dress' || c === 'everyday-analog' || c === 'clocks') return c;
    return c;
  }

  // Expose API Globally
  global.PKProducts = {
    get products() {
      return this.getAll();
    },
    categories: categories,
    brands: brands,
    formatINR: formatINR,
    normalizeCategory: normalizeCategorySlug,
    getCustomProducts: function () {
      if (typeof window !== 'undefined' && window.PKStorage && window.PKStorage.isAvailable()) {
        const custom = window.PKStorage.get('pk_custom_products', []);
        if (Array.isArray(custom)) {
          return custom.map(p => {
            const cat = normalizeCategorySlug(p.category);
            const img = p.image || 'assets/images/products/watch-1.jpeg';
            return {
              ...p,
              category: cat,
              image: img,
              images: (Array.isArray(p.images) && p.images.length > 0) ? p.images : [img],
              gallery: (Array.isArray(p.gallery) && p.gallery.length > 0) ? p.gallery : [img],
              inStock: p.inStock !== false,
              featured: Boolean(p.featured),
              isNewArrival: p.isNewArrival !== false
            };
          });
        }
      }
      return [];
    },
    getAll: function () {
      const custom = this.getCustomProducts();
      return [...custom, ...products];
    },
    getById: function (id) {
      if (!id) return null;
      const normalizedId = String(id).trim().toLowerCase();
      const all = this.getAll();
      return all.find(p => p.id.toLowerCase() === normalizedId) || null;
    },
    addProduct: function (newProd) {
      if (!newProd || !newProd.id) return false;
      const cat = normalizeCategorySlug(newProd.category);
      const img = newProd.image || 'assets/images/products/watch-1.jpeg';
      const normalizedProd = {
        ...newProd,
        category: cat,
        image: img,
        images: (Array.isArray(newProd.images) && newProd.images.length > 0) ? newProd.images : [img],
        gallery: (Array.isArray(newProd.gallery) && newProd.gallery.length > 0) ? newProd.gallery : [img],
        inStock: newProd.inStock !== false,
        featured: Boolean(newProd.featured),
        isNewArrival: newProd.isNewArrival !== false
      };
      const custom = this.getCustomProducts();
      // Prepend so the newest product shows first
      custom.unshift(normalizedProd);
      if (typeof window !== 'undefined' && window.PKStorage && window.PKStorage.isAvailable()) {
        let saved = window.PKStorage.set('pk_custom_products', custom);
        // If storage failed (e.g. quota limit reached due to large image), fall back to default image
        if (!saved) {
          console.warn('[PKProducts] Storage write failed, attempting fallback with default image');
          const fallbackCustom = custom.map((item, idx) => {
            if (idx === 0) {
              return {
                ...item,
                image: 'assets/images/products/watch-1.jpeg',
                images: ['assets/images/products/watch-1.jpeg'],
                gallery: ['assets/images/products/watch-1.jpeg']
              };
            }
            return item;
          });
          saved = window.PKStorage.set('pk_custom_products', fallbackCustom);
        }
        return saved;
      }
      return true;
    },
    deleteProduct: function (id) {
      if (!id) return false;
      let custom = this.getCustomProducts();
      custom = custom.filter(p => p.id !== id);
      if (typeof window !== 'undefined' && window.PKStorage && window.PKStorage.isAvailable()) {
        window.PKStorage.set('pk_custom_products', custom);
      }
      return true;
    },
    getRelated: function (currentId, limit = 4) {
      const all = this.getAll();
      const current = all.find(p => p.id === currentId);
      if (!current) return all.slice(0, limit);

      const currentCat = normalizeCategorySlug(current.category);

      // Prefer products from same category or same brand, excluding current
      const sameCategory = all.filter(p => p.id !== currentId && normalizeCategorySlug(p.category) === currentCat);
      const sameBrand = all.filter(p => p.id !== currentId && p.brand === current.brand && normalizeCategorySlug(p.category) !== currentCat);
      const others = all.filter(p => p.id !== currentId && normalizeCategorySlug(p.category) !== currentCat && p.brand !== current.brand);

      const combined = [...sameCategory, ...sameBrand, ...others];
      return combined.slice(0, limit);
    },
    getCategories: function () {
      return [...categories];
    },
    getBrands: function () {
      const brandMap = new Map();
      brands.forEach(b => brandMap.set(b.name.toLowerCase(), { ...b }));
      try {
        const custom = this.getCustomProducts();
        custom.forEach(p => {
          if (p.brand) {
            const key = p.brand.trim().toLowerCase();
            if (!brandMap.has(key)) {
              brandMap.set(key, {
                name: p.brand.trim(),
                query: p.brand.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
                origin: 'Showroom Portfolio'
              });
            }
          }
        });
      } catch (e) {
        // Safe fallback
      }
      return Array.from(brandMap.values());
    }
  };

  // Synchronize with PKHomepageData for seamless backward compatibility
  global.PKHomepageData = {
    categories: categories,
    get brands() {
      return global.PKProducts.getBrands().filter(b => showroomBrandNames.includes(b.name));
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

  if (typeof window !== 'undefined') {
    window.PKProducts = global.PKProducts;
    window.PKHomepageData = global.PKHomepageData;
  }

})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
