/**
 * ============================================================================
 * P. K. WATCH CO. — SIMULATED CHECKOUT CONTROLLER (checkout.js)
 * Phase 7: Simulated Checkout & Interactive Features
 * 
 * Purpose:
 * Powers the demonstration checkout process. Validates cart items, verifies that
 * the cart is non-empty, calculates accurate order subtotals and totals, performs
 * rigorous client-side customer detail validation (with Indian phone and PIN format
 * checks), captures selected simulated payment mode, generates a unique demo
 * reference ID (PK-DEMO-2026-XXXXXX), securely records the demo order in
 * LocalStorage, debounces duplicate submissions, resets the cart (while strictly
 * preserving the wishlist), and redirects to the confirmation view.
 * ============================================================================
 */

(function () {
  'use strict';

  const CART_STORAGE_KEY = 'pk_cart_items';
  const LAST_ORDER_KEY = 'pk_last_demo_order';
  const ORDERS_HISTORY_KEY = 'pk_demo_orders';
  const FALLBACK_IMAGE = 'assets/images/products/product-fossil.svg';

  // Submission lock to debounce double-clicks
  let isSubmitting = false;

  /**
   * Formats a raw number into Indian Rupee currency notation.
   * e.g., 24995 -> "₹24,995"
   * 
   * @param {number} num 
   * @returns {string} Formatted currency string
   */
  function formatINR(num) {
    const val = Math.round(Number(num) || 0);
    return '₹' + val.toLocaleString('en-IN');
  }

  /**
   * Generates an unambiguous, unique demo order reference.
   * Format: PK-DEMO-2026-XXXXXX (6 alphanumeric chars, avoiding 0/O and 1/I)
   * 
   * @returns {string} Unique demo order reference
   */
  function generateDemoOrderReference() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let suffix = '';
    for (let i = 0; i < 6; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'PK-DEMO-2026-' + suffix;
  }

  /**
   * Safely retrieves and reconciles cart items from LocalStorage against
   * the master product dataset.
   * 
   * @returns {Array<Object>} Validated cart items
   */
  function getValidatedCart() {
    if (!window.PKStorage || !window.PKStorage.isAvailable()) {
      return [];
    }

    const raw = window.PKStorage.get(CART_STORAGE_KEY, []);
    if (!Array.isArray(raw)) return [];

    const validated = [];

    raw.forEach(item => {
      if (!item || typeof item !== 'object') return;
      const itemId = String(item.id || '').trim();
      if (!itemId) return;

      let masterProduct = null;
      if (window.PKProducts && typeof window.PKProducts.getById === 'function') {
        masterProduct = window.PKProducts.getById(itemId);
      }

      let qty = parseInt(item.quantity, 10);
      if (isNaN(qty) || qty < 1) qty = 1;

      if (masterProduct) {
        validated.push({
          id: masterProduct.id,
          name: masterProduct.name,
          brand: masterProduct.brand,
          price: Number(masterProduct.price) || 0,
          image: masterProduct.image || FALLBACK_IMAGE,
          quantity: qty,
          subtotal: (Number(masterProduct.price) || 0) * qty
        });
      } else if (typeof item.price === 'number' && !isNaN(item.price) && item.name) {
        const itemPrice = Number(item.price) || 0;
        validated.push({
          id: itemId,
          name: String(item.name),
          brand: String(item.brand || 'Luxury Watch'),
          price: itemPrice,
          image: item.image || FALLBACK_IMAGE,
          quantity: qty,
          subtotal: itemPrice * qty
        });
      }
    });

    return validated;
  }

  /**
   * Renders the order summary sidebar with items and calculated totals.
   * 
   * @param {Array<Object>} items - Validated items array
   */
  function renderOrderSummary(items) {
    const listContainer = document.getElementById('summary-items-list');
    const subtotalEl = document.getElementById('summary-subtotal');
    const totalEl = document.getElementById('summary-total');
    const countEl = document.getElementById('summary-count');

    if (!listContainer || !subtotalEl || !totalEl) return;

    let subtotal = 0;
    let totalCount = 0;

    let html = '';
    items.forEach(item => {
      const lineTotal = item.price * item.quantity;
      subtotal += lineTotal;
      totalCount += item.quantity;

      html += `
        <div class="summary-item-card">
          <img 
            src="${item.image}" 
            alt="${item.name}" 
            class="summary-item-img"
            loading="lazy"
            onerror="this.onerror=null; this.src='${FALLBACK_IMAGE}';"
          >
          <div class="summary-item-details">
            <p class="summary-item-brand">${item.brand}</p>
            <h4 class="summary-item-name" title="${item.name}">${item.name}</h4>
            <p class="summary-item-qty">Qty: ${item.quantity} &times; ${formatINR(item.price)}</p>
          </div>
          <span class="summary-item-price">${formatINR(lineTotal)}</span>
        </div>
      `;
    });

    listContainer.innerHTML = html;
    subtotalEl.textContent = formatINR(subtotal);
    totalEl.textContent = formatINR(subtotal);
    if (countEl) {
      countEl.textContent = `(${totalCount} ${totalCount === 1 ? 'item' : 'items'})`;
    }
  }

  /**
   * Field validation helper. Toggles error class and message visibility.
   * 
   * @param {HTMLElement} inputEl - Target input/select/textarea
   * @param {boolean} isValid - Validity check result
   * @param {string} errorMsg - Descriptive error text to display if invalid
   * @returns {boolean} isValid
   */
  function setFieldValidity(inputEl, isValid, errorMsg = '') {
    if (!inputEl) return isValid;

    const errorContainer = document.getElementById(inputEl.id + '-error');

    if (!isValid) {
      inputEl.classList.add('is-invalid');
      inputEl.setAttribute('aria-invalid', 'true');
      if (errorContainer) {
        errorContainer.textContent = errorMsg;
        errorContainer.classList.add('visible');
      }
    } else {
      inputEl.classList.remove('is-invalid');
      inputEl.removeAttribute('aria-invalid');
      if (errorContainer) {
        errorContainer.textContent = '';
        errorContainer.classList.remove('visible');
      }
    }

    return isValid;
  }

  /**
   * Validates a single form field by ID.
   * 
   * @param {string} fieldId - ID of field to validate
   * @returns {boolean} True if valid
   */
  function validateSingleField(fieldId) {
    const input = document.getElementById(fieldId);
    if (!input) return true;

    const val = input.value.trim();

    switch (fieldId) {
      case 'checkout-name':
        if (!val || val.length < 2) {
          return setFieldValidity(input, false, 'Please enter your full name (at least 2 letters).');
        }
        return setFieldValidity(input, true);

      case 'checkout-email': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!val || !emailRegex.test(val)) {
          return setFieldValidity(input, false, 'Please enter a valid email address for order confirmation.');
        }
        return setFieldValidity(input, true);
      }

      case 'checkout-phone': {
        // Indian phone numbers: optional +91, 10 digits starting with 6-9
        const cleanPhone = val.replace(/[\s\-\(\)]/g, '');
        const phoneRegex = /^(\+91)?([6-9]\d{9})$/;
        if (!val || !phoneRegex.test(cleanPhone)) {
          return setFieldValidity(input, false, 'Please enter a valid 10-digit Indian mobile number.');
        }
        return setFieldValidity(input, true);
      }

      case 'checkout-address1':
        if (!val || val.length < 5) {
          return setFieldValidity(input, false, 'Please enter street address / house details (at least 5 characters).');
        }
        return setFieldValidity(input, true);

      case 'checkout-city':
        if (!val || val.length < 2) {
          return setFieldValidity(input, false, 'Please enter a valid city name.');
        }
        return setFieldValidity(input, true);

      case 'checkout-state':
        if (!val) {
          return setFieldValidity(input, false, 'Please select a state or union territory.');
        }
        return setFieldValidity(input, true);

      case 'checkout-pincode': {
        const pinRegex = /^[1-9][0-9]{5}$/;
        if (!val || !pinRegex.test(val)) {
          return setFieldValidity(input, false, 'Please enter a valid 6-digit Indian PIN code.');
        }
        return setFieldValidity(input, true);
      }

      default:
        return true;
    }
  }

  /**
   * Sets up interactive radio card selection for demo payment methods.
   */
  function initPaymentMethodSelector() {
    const optionCards = document.querySelectorAll('.payment-option-card');
    const radios = document.querySelectorAll('input[name="demo_payment_method"]');

    function updateSelectedCard(selectedRadio) {
      optionCards.forEach(card => {
        const radioInCard = card.querySelector('input[type="radio"]');
        if (radioInCard === selectedRadio) {
          card.classList.add('selected');
        } else {
          card.classList.remove('selected');
        }
      });
    }

    radios.forEach(radio => {
      radio.addEventListener('change', function () {
        updateSelectedCard(this);
      });
    });

    optionCards.forEach(card => {
      card.addEventListener('click', function (e) {
        if (e.target.tagName.toLowerCase() !== 'input') {
          const radio = this.querySelector('input[type="radio"]');
          if (radio && !radio.checked) {
            radio.checked = true;
            radio.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }
      });
    });
  }

  /**
   * Initializes event listeners for form validation on blur and input.
   */
  function initValidationListeners() {
    const requiredFieldIds = [
      'checkout-name',
      'checkout-email',
      'checkout-phone',
      'checkout-address1',
      'checkout-city',
      'checkout-state',
      'checkout-pincode'
    ];

    requiredFieldIds.forEach(id => {
      const input = document.getElementById(id);
      if (!input) return;

      input.addEventListener('blur', function () {
        validateSingleField(id);
      });

      input.addEventListener('input', function () {
        if (this.classList.contains('is-invalid')) {
          validateSingleField(id);
        }
      });
    });
  }

  /**
   * Handles checkout form submission.
   * 
   * @param {Event} e - Submit event
   * @param {Array<Object>} cartItems - Current validated cart items
   */
  function handleCheckoutSubmit(e, cartItems) {
    e.preventDefault();

    if (isSubmitting) return;

    // Validate cart is still present
    if (!cartItems || cartItems.length === 0) {
      if (window.PKComponents && PKComponents.showNotification) {
        PKComponents.showNotification('Your shopping bag is empty. Please add items before checking out.', 'error');
      }
      return;
    }

    // Validate all required fields
    const requiredFieldIds = [
      'checkout-name',
      'checkout-email',
      'checkout-phone',
      'checkout-address1',
      'checkout-city',
      'checkout-state',
      'checkout-pincode'
    ];

    let firstInvalidEl = null;
    let isFormValid = true;

    requiredFieldIds.forEach(id => {
      const isValid = validateSingleField(id);
      if (!isValid) {
        isFormValid = false;
        if (!firstInvalidEl) {
          firstInvalidEl = document.getElementById(id);
        }
      }
    });

    if (!isFormValid) {
      if (firstInvalidEl) {
        firstInvalidEl.focus();
        firstInvalidEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (window.PKComponents && PKComponents.showNotification) {
        PKComponents.showNotification('Please correct the highlighted fields before placing your simulated order.', 'error');
      }
      return;
    }

    // Capture payment mode
    const selectedRadio = document.querySelector('input[name="demo_payment_method"]:checked');
    const paymentId = selectedRadio ? selectedRadio.value : 'cod';
    let paymentLabel = 'Demo: Pay on Delivery (Showroom or Courier)';
    if (paymentId === 'upi_sim') {
      paymentLabel = 'Demo: UPI Payment (Simulation)';
    } else if (paymentId === 'card_sim') {
      paymentLabel = 'Demo: Credit / Debit Card (Simulation)';
    }

    // Capture customer inputs
    const fullName = (document.getElementById('checkout-name')?.value || '').trim();
    const email = (document.getElementById('checkout-email')?.value || '').trim();
    const phone = (document.getElementById('checkout-phone')?.value || '').trim();
    const address1 = (document.getElementById('checkout-address1')?.value || '').trim();
    const address2 = (document.getElementById('checkout-address2')?.value || '').trim();
    const landmark = (document.getElementById('checkout-landmark')?.value || '').trim();
    const city = (document.getElementById('checkout-city')?.value || '').trim();
    const state = (document.getElementById('checkout-state')?.value || '').trim();
    const pincode = (document.getElementById('checkout-pincode')?.value || '').trim();
    const notes = (document.getElementById('checkout-notes')?.value || '').trim();

    // Lock submission
    isSubmitting = true;
    const submitBtn = document.getElementById('btn-submit-order');
    if (submitBtn) {
      submitBtn.disabled = true;
      const textSpan = submitBtn.querySelector('.btn-text');
      const spinnerSpan = submitBtn.querySelector('.btn-spinner');
      if (textSpan) textSpan.style.display = 'none';
      if (spinnerSpan) spinnerSpan.style.display = 'inline-flex';
    }

    // Calculate totals
    let subtotal = 0;
    let totalCount = 0;
    cartItems.forEach(item => {
      subtotal += item.price * item.quantity;
      totalCount += item.quantity;
    });

    // Generate reference
    const orderRef = generateDemoOrderReference();

    // Order placement date and expected delivery date (7 calendar days after order date)
    const orderPlacementDate = new Date();
    const expectedDeliveryDate = new Date(orderPlacementDate);
    expectedDeliveryDate.setDate(orderPlacementDate.getDate() + 7);

    function formatReadableDate(d) {
      return d.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }

    // Build Demo Order Record
    const demoOrderRecord = {
      orderRef: orderRef,
      createdAt: orderPlacementDate.toISOString(),
      orderDate: orderPlacementDate.toISOString(),
      formattedDate: orderPlacementDate.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      formattedOrderDate: formatReadableDate(orderPlacementDate),
      expectedDeliveryDate: expectedDeliveryDate.toISOString(),
      formattedExpectedDeliveryDate: formatReadableDate(expectedDeliveryDate),
      estimatedDelivery: 'Within 7 Days',
      deliveryStatus: 'Order Placed',
      deliveryTimeline: [
        { stage: 'Order Placed', dayOffset: 0, status: 'completed' },
        { stage: 'Order Confirmed', dayOffset: 1, status: 'pending' },
        { stage: 'Shipped', dayOffset: 2, status: 'pending' },
        { stage: 'Out for Delivery', dayOffset: 5, status: 'pending' },
        { stage: 'Delivered', dayOffset: 7, status: 'pending' }
      ],
      customer: {
        fullName: fullName,
        email: email,
        phone: phone,
        address1: address1,
        address2: address2,
        landmark: landmark,
        city: city,
        state: state,
        pincode: pincode,
        notes: notes
      },
      payment: {
        methodId: paymentId,
        methodName: paymentLabel,
        status: 'Simulated Demo (Authorized / No Money Charged)',
        isDemo: true
      },
      items: cartItems.map(item => {
        const fullProd = (window.PKProducts && typeof window.PKProducts.getById === 'function')
          ? window.PKProducts.getById(item.id)
          : null;
        return {
          id: item.id,
          name: item.name,
          brand: item.brand || (fullProd ? fullProd.brand : 'Luxury Timepiece'),
          category: (fullProd && fullProd.category) ? fullProd.category : 'Timepieces',
          gender: (fullProd && fullProd.gender) ? fullProd.gender : 'Unisex',
          movement: (fullProd && fullProd.movement) ? fullProd.movement : 'Precision Calibre',
          caseDiameter: (fullProd && fullProd.caseDiameter) ? fullProd.caseDiameter : 'Standard',
          strapMaterial: (fullProd && fullProd.strapMaterial) ? fullProd.strapMaterial : 'Fine Horology Strap',
          price: item.price,
          quantity: item.quantity,
          subtotal: item.price * item.quantity,
          image: item.image
        };
      }),
      pricing: {
        subtotal: subtotal,
        shipping: 0,
        shippingLabel: 'Free Insured Showroom Delivery',
        taxLabel: 'Included (18% GST)',
        total: subtotal,
        itemCount: totalCount
      },
      status: 'Simulated Order Confirmed',
      store: {
        name: 'P. K. WATCH CO.',
        tagline: 'Ludhiana’s Premier Watch Destination',
        address: 'Fountain Chowk, Ludhiana, Punjab 141001, India',
        phone: '+91 98141 12345',
        hours: 'Monday – Saturday: 10:30 AM – 8:30 PM (Sunday Closed)'
      }
    };

    // 1. Save demo order record to LocalStorage
    window.PKStorage.set(LAST_ORDER_KEY, demoOrderRecord);

    // 2. Prepend to demo orders history
    const history = window.PKStorage.get(ORDERS_HISTORY_KEY, []);
    const updatedHistory = Array.isArray(history) ? history : [];
    updatedHistory.unshift(demoOrderRecord);
    if (updatedHistory.length > 25) {
      updatedHistory.length = 25; // keep last 25 orders
    }
    window.PKStorage.set(ORDERS_HISTORY_KEY, updatedHistory);

    // 3. Clear shopping cart ONLY (Wishlist must remain untouched!)
    window.PKStorage.set(CART_STORAGE_KEY, []);

    // 4. Update header bag count immediately
    if (window.PKComponents && typeof window.PKComponents.updateHeaderCounts === 'function') {
      window.PKComponents.updateHeaderCounts();
    }

    // 5. Brief realistic pause, then navigate to confirmation page
    setTimeout(function () {
      window.location.href = 'order-confirmation.html?ref=' + encodeURIComponent(orderRef);
    }, 600);
  }

  /**
   * Boots the checkout flow.
   */
  function initCheckout() {
    const emptyContainer = document.getElementById('checkout-empty-container');
    const contentContainer = document.getElementById('checkout-content-container');
    const checkoutForm = document.getElementById('checkout-form');

    // Retrieve and validate current cart
    const cartItems = getValidatedCart();

    if (!cartItems || cartItems.length === 0) {
      // Cart is empty: show friendly empty view and hide form
      if (emptyContainer) emptyContainer.style.display = 'block';
      if (contentContainer) contentContainer.style.display = 'none';
      return;
    }

    // Cart is active: show form and render summary
    if (emptyContainer) emptyContainer.style.display = 'none';
    if (contentContainer) contentContainer.style.display = 'grid';

    renderOrderSummary(cartItems);
    initPaymentMethodSelector();
    initValidationListeners();

    if (checkoutForm) {
      checkoutForm.addEventListener('submit', function (e) {
        handleCheckoutSubmit(e, cartItems);
      });
    }
  }

  // DOM ready hook
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCheckout);
  } else {
    initCheckout();
  }

})();

