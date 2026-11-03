/**
 * ============================================================================
 * P. K. WATCH CO. — LOCALSTORAGE UTILITY (storage.js)
 * Phase 1: Project Setup & Design System
 * 
 * Purpose:
 * Provides a safe, fail-tolerant helper for storing and retrieving JSON data
 * from the browser's LocalStorage. This foundation will power cart and wishlist
 * persistence in subsequent phases.
 * ============================================================================
 */

(function (global) {
  'use strict';

  /**
   * Checks whether LocalStorage is supported and currently accessible in the browser.
   * Browsers in private mode or with strict privacy settings can occasionally block storage.
   * 
   * @returns {boolean} True if LocalStorage is available, false otherwise.
   */
  function isAvailable() {
    try {
      const storage = global.localStorage;
      if (!storage) return false;
      const testKey = '__pk_storage_test__';
      storage.setItem(testKey, testKey);
      storage.removeItem(testKey);
      return true;
    } catch (e) {
      console.warn('[P.K. Watch Co.] LocalStorage is not accessible:', e.message);
      return false;
    }
  }

  /**
   * Safely retrieves and parses a JSON item from LocalStorage.
   * If the key does not exist or the data is malformed JSON, returns the provided fallback.
   * 
   * @param {string} key - The unique storage key.
   * @param {*} fallback - The default value to return if retrieval fails (default: null).
   * @returns {*} The parsed data or the fallback value.
   */
  function get(key, fallback = null) {
    if (!isAvailable()) {
      return fallback;
    }

    try {
      const item = global.localStorage.getItem(key);
      if (item === null) {
        return fallback;
      }
      return JSON.parse(item);
    } catch (error) {
      console.warn(`[P.K. Watch Co.] Error reading key "${key}" from storage:`, error.message);
      return fallback;
    }
  }

  /**
   * Safely serializes and saves a value into LocalStorage as a JSON string.
   * 
   * @param {string} key - The unique storage key.
   * @param {*} value - The JavaScript value/object to store.
   * @returns {boolean} True if the write succeeded, false otherwise.
   */
  function set(key, value) {
    if (!isAvailable()) {
      return false;
    }

    try {
      const serialized = JSON.stringify(value);
      global.localStorage.setItem(key, serialized);
      return true;
    } catch (error) {
      console.error(`[P.K. Watch Co.] Error saving key "${key}" to storage:`, error.message);
      return false;
    }
  }

  /**
   * Removes a specific item from LocalStorage by key.
   * 
   * @param {string} key - The unique storage key to remove.
   * @returns {boolean} True if removed without error, false otherwise.
   */
  function remove(key) {
    if (!isAvailable()) {
      return false;
    }

    try {
      global.localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.warn(`[P.K. Watch Co.] Error removing key "${key}" from storage:`, error.message);
      return false;
    }
  }

  /**
   * Clears all storage keys managed by the application.
   * 
   * @returns {boolean} True if cleared successfully.
   */
  function clear() {
    if (!isAvailable()) {
      return false;
    }

    try {
      global.localStorage.clear();
      return true;
    } catch (error) {
      console.warn('[P.K. Watch Co.] Error clearing storage:', error.message);
      return false;
    }
  }

  // Expose the utility to the global object
  global.PKStorage = {
    isAvailable: isAvailable,
    get: get,
    set: set,
    remove: remove,
    clear: clear
  };
  if (typeof window !== 'undefined') {
    window.PKStorage = global.PKStorage;
  }

})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
