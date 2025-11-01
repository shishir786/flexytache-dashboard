import React, { createContext, useContext, useState, useEffect } from 'react';
import { getLanguageFromStorage, setLanguageToStorage, DEFAULT_LANGUAGE } from './config';
import { interpolate, getNestedValue } from './utils';

// Import translation files
import enTranslations from './translations/en.json';
import frTranslations from './translations/fr.json';

const translations = {
  en: enTranslations,
  fr: frTranslations
};

const LanguageContext = createContext();

export const useLanguageContext = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguageContext must be used within a LanguageProvider');
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [currentLanguage, setCurrentLanguage] = useState(DEFAULT_LANGUAGE);

  // Initialize language from storage on mount
  useEffect(() => {
    const savedLanguage = getLanguageFromStorage();
    setCurrentLanguage(savedLanguage);
  }, []);

  const setLanguage = (language) => {
    if (translations[language]) {
      setCurrentLanguage(language);
      setLanguageToStorage(language);
    } else {
      console.warn(`Language "${language}" is not supported. Falling back to ${DEFAULT_LANGUAGE}`);
      setCurrentLanguage(DEFAULT_LANGUAGE);
    }
  };

  // Translation function with interpolation support
  const t = (key, fallback = key) => {
    try {
      let value = getNestedValue(translations[currentLanguage], key);
      
      if (value === undefined || value === null) {
        // Try fallback to English if current language doesn't have the key
        if (currentLanguage !== 'en') {
          const fallbackValue = getNestedValue(translations.en, key);
          if (fallbackValue !== undefined && fallbackValue !== null) {
            if (process.env.NODE_ENV === 'development') {
              console.warn(`Translation missing for key "${key}" in language "${currentLanguage}". Using English fallback.`);
            }
            return fallbackValue;
          }
        }
        
        if (process.env.NODE_ENV === 'development') {
          console.warn(`Translation missing for key "${key}" in all languages. Using fallback: "${fallback}"`);
        }
        return fallback;
      }
      
      return value;
    } catch (error) {
      console.error(`Error getting translation for key "${key}":`, error);
      return fallback;
    }
  };

  // Enhanced translation function with interpolation
  const translate = (key, params = {}, fallback = key) => {
    const text = t(key, fallback);
    
    // Handle string interpolation using utility function
    if (typeof text === 'string' && Object.keys(params).length > 0) {
      return interpolate(text, params);
    }
    
    return text;
  };

  const value = {
    currentLanguage,
    setLanguage,
    t: translate,
    translations: translations[currentLanguage]
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
};