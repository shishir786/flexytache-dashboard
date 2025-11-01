import { useLanguageContext } from './LanguageContext';

/**
 * Custom hook for accessing translation functionality
 * @returns {Object} Translation utilities and language controls
 */
export const useTranslation = () => {
  const { currentLanguage, setLanguage, t, translations } = useLanguageContext();

  /**
   * Get translation for a key with optional parameters
   * @param {string} key - Translation key (supports dot notation)
   * @param {Object} params - Parameters for string interpolation
   * @param {string} fallback - Fallback text if translation not found
   * @returns {string} Translated text
   */
  const translate = (key, params = {}, fallback = key) => {
    return t(key, params, fallback);
  };

  /**
   * Check if a translation key exists
   * @param {string} key - Translation key to check
   * @returns {boolean} True if key exists in current language
   */
  const hasTranslation = (key) => {
    try {
      const keys = key.split('.');
      let value = translations;
      
      for (const k of keys) {
        value = value?.[k];
      }
      
      return value !== undefined && value !== null;
    } catch (error) {
      return false;
    }
  };

  /**
   * Get all translations for a specific namespace
   * @param {string} namespace - Namespace key (e.g., 'header', 'common')
   * @returns {Object} All translations in the namespace
   */
  const getNamespace = (namespace) => {
    return translations?.[namespace] || {};
  };

  /**
   * Toggle between supported languages
   */
  const toggleLanguage = () => {
    const newLanguage = currentLanguage === 'en' ? 'fr' : 'en';
    setLanguage(newLanguage);
  };

  return {
    // Translation function (main interface)
    t: translate,
    
    // Language controls
    currentLanguage,
    setLanguage,
    toggleLanguage,
    
    // Utility functions
    hasTranslation,
    getNamespace,
    
    // Raw translations object (for advanced use cases)
    translations
  };
};