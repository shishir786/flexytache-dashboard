/**
 * Utility functions for translation system
 */

/**
 * Interpolate parameters into a translation string
 * @param {string} text - Translation text with placeholders
 * @param {Object} params - Parameters to interpolate
 * @returns {string} Interpolated text
 */
export const interpolate = (text, params = {}) => {
  if (typeof text !== 'string' || Object.keys(params).length === 0) {
    return text;
  }

  return text.replace(/\{(\w+)\}/g, (match, key) => {
    return params.hasOwnProperty(key) ? String(params[key]) : match;
  });
};

/**
 * Get nested value from object using dot notation
 * @param {Object} obj - Object to search in
 * @param {string} path - Dot notation path (e.g., 'header.welcome')
 * @returns {*} Value at path or undefined
 */
export const getNestedValue = (obj, path) => {
  if (!obj || typeof path !== 'string') {
    return undefined;
  }

  return path.split('.').reduce((current, key) => {
    return current && current[key] !== undefined ? current[key] : undefined;
  }, obj);
};

/**
 * Check if a translation key exists in translations object
 * @param {Object} translations - Translations object
 * @param {string} key - Translation key to check
 * @returns {boolean} True if key exists
 */
export const hasTranslationKey = (translations, key) => {
  return getNestedValue(translations, key) !== undefined;
};

/**
 * Format date according to current language
 * @param {Date|string} date - Date to format
 * @param {string} language - Language code ('en' or 'fr')
 * @param {Object} options - Intl.DateTimeFormat options
 * @returns {string} Formatted date
 */
export const formatDate = (date, language = 'en', options = {}) => {
  try {
    const dateObj = date instanceof Date ? date : new Date(date);
    const locale = language === 'fr' ? 'fr-FR' : 'en-US';
    
    const defaultOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      ...options
    };

    return new Intl.DateTimeFormat(locale, defaultOptions).format(dateObj);
  } catch (error) {
    console.warn('Error formatting date:', error);
    return String(date);
  }
};

/**
 * Format number according to current language
 * @param {number} number - Number to format
 * @param {string} language - Language code ('en' or 'fr')
 * @param {Object} options - Intl.NumberFormat options
 * @returns {string} Formatted number
 */
export const formatNumber = (number, language = 'en', options = {}) => {
  try {
    const locale = language === 'fr' ? 'fr-FR' : 'en-US';
    return new Intl.NumberFormat(locale, options).format(number);
  } catch (error) {
    console.warn('Error formatting number:', error);
    return String(number);
  }
};

/**
 * Pluralization helper for different languages
 * @param {number} count - Count for pluralization
 * @param {Object} forms - Plural forms object { zero?, one, other }
 * @param {string} language - Language code
 * @returns {string} Correct plural form
 */
export const pluralize = (count, forms, language = 'en') => {
  if (typeof forms !== 'object' || forms === null) {
    return String(count);
  }

  // Simple pluralization rules for English and French
  if (count === 0 && forms.zero) {
    return forms.zero;
  } else if (count === 1 && forms.one) {
    return forms.one;
  } else if (forms.other) {
    return forms.other;
  }

  return forms.one || String(count);
};