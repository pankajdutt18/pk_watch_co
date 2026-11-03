/**
 * ============================================================================
 * P. K. WATCH CO. — CONTACT FORM CONTROLLER (contact.js)
 * Phase 6: Additional Website Pages
 * 
 * Purpose:
 * Provides client-side validation for the frontend enquiry form, manages inline
 * accessible error indicators, focuses the first invalid field, and provides
 * a clearly labeled academic demonstration submission flow with zero fabricated claims.
 * ============================================================================
 */

(function () {
  'use strict';

  // Email format regex
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  /**
   * Helper to set a field's visual and accessible error state.
   */
  function setFieldError(field, errorEl, message) {
    if (!field || !errorEl) return;
    field.classList.add('is-invalid');
    field.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    errorEl.classList.add('visible');
  }

  /**
   * Helper to clear a field's error state.
   */
  function clearFieldError(field, errorEl) {
    if (!field || !errorEl) return;
    field.classList.remove('is-invalid');
    field.setAttribute('aria-invalid', 'false');
    errorEl.textContent = '';
    errorEl.classList.remove('visible');
  }

  /**
   * Validates an individual form field and returns true if valid.
   */
  function validateField(field) {
    if (!field) return true;
    const id = field.id;
    const errorEl = document.getElementById(`error-${id}`);
    const val = String(field.value || '').trim();

    // 1. Full Name
    if (id === 'enquiry-name') {
      if (!val) {
        setFieldError(field, errorEl, 'Please enter your full name.');
        return false;
      }
      if (val.length < 2) {
        setFieldError(field, errorEl, 'Name must contain at least 2 characters.');
        return false;
      }
      clearFieldError(field, errorEl);
      return true;
    }

    // 2. Email Address
    if (id === 'enquiry-email') {
      if (!val) {
        setFieldError(field, errorEl, 'Please enter your email address.');
        return false;
      }
      if (!EMAIL_REGEX.test(val)) {
        setFieldError(field, errorEl, 'Please enter a valid email address (e.g., name@domain.com).');
        return false;
      }
      clearFieldError(field, errorEl);
      return true;
    }

    // 3. Phone Number (Optional, but validated if entered)
    if (id === 'enquiry-phone') {
      if (val) {
        const digitsOnly = val.replace(/\D/g, '');
        if (digitsOnly.length < 7 || digitsOnly.length > 15) {
          setFieldError(field, errorEl, 'Please enter a valid contact phone number (7–15 digits).');
          return false;
        }
      }
      clearFieldError(field, errorEl);
      return true;
    }

    // 4. Enquiry Type
    if (id === 'enquiry-type') {
      if (!val || val === '') {
        setFieldError(field, errorEl, 'Please select an enquiry category.');
        return false;
      }
      clearFieldError(field, errorEl);
      return true;
    }

    // 5. Subject
    if (id === 'enquiry-subject') {
      if (!val) {
        setFieldError(field, errorEl, 'Please enter an enquiry subject.');
        return false;
      }
      if (val.length < 3) {
        setFieldError(field, errorEl, 'Subject must contain at least 3 characters.');
        return false;
      }
      clearFieldError(field, errorEl);
      return true;
    }

    // 6. Message
    if (id === 'enquiry-message') {
      if (!val) {
        setFieldError(field, errorEl, 'Please enter your message or question.');
        return false;
      }
      if (val.length < 10) {
        setFieldError(field, errorEl, 'Message must be at least 10 characters long.');
        return false;
      }
      clearFieldError(field, errorEl);
      return true;
    }

    return true;
  }

  /**
   * Initializes enquiry form validation and the honest demo submission flow.
   */
  function initContactForm() {
    const form = document.getElementById('enquiry-form');
    const submitBtn = document.getElementById('btn-submit-enquiry');
    const successCard = document.getElementById('demo-success-card');
    const resetBtn = document.getElementById('btn-reset-demo');

    if (!form) return;

    const fields = [
      document.getElementById('enquiry-name'),
      document.getElementById('enquiry-email'),
      document.getElementById('enquiry-phone'),
      document.getElementById('enquiry-type'),
      document.getElementById('enquiry-subject'),
      document.getElementById('enquiry-message')
    ].filter(Boolean);

    // Live validation on blur
    fields.forEach(field => {
      field.addEventListener('blur', () => validateField(field));
      field.addEventListener('input', () => {
        if (field.classList.contains('is-invalid')) {
          validateField(field);
        }
      });
    });

    // Form submission
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      let isFormValid = true;
      let firstInvalidField = null;

      fields.forEach(field => {
        const valid = validateField(field);
        if (!valid) {
          isFormValid = false;
          if (!firstInvalidField) firstInvalidField = field;
        }
      });

      // If invalid, focus the first problematic field
      if (!isFormValid) {
        if (firstInvalidField) {
          firstInvalidField.focus();
        }
        return;
      }

      // Simulate honest processing state (academic demonstration)
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
          <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>
          Validating Demonstration Enquiry...
        `;
      }

      setTimeout(() => {
        form.style.display = 'none';
        if (successCard) {
          successCard.classList.add('visible');
          successCard.focus();
        }

        if (window.PKComponents && typeof window.PKComponents.showToast === 'function') {
          window.PKComponents.showToast('Demonstration enquiry validated successfully.', 'success');
        }
      }, 700);
    });

    // Reset button to allow another demonstration submission
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        fields.forEach(f => {
          const err = document.getElementById(`error-${f.id}`);
          clearFieldError(f, err);
        });

        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `
            <i class="fa-solid fa-paper-plane" aria-hidden="true"></i>
            Send Demonstration Enquiry
          `;
        }

        if (successCard) successCard.classList.remove('visible');
        form.style.display = 'block';

        const nameField = document.getElementById('enquiry-name');
        if (nameField) nameField.focus();
      });
    }
  }

  document.addEventListener('DOMContentLoaded', initContactForm);

})();

