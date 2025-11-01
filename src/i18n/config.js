export const SUPPORTED_LANGUAGES = {
  en: {
    code: 'en',
    name: 'English',
    flag: '🇺🇸',
    direction: 'ltr'
  },
  fr: {
    code: 'fr', 
    name: 'Français',
    flag: '🇫🇷',
    direction: 'ltr'
  }
};

export const DEFAULT_LANGUAGE = 'fr';
export const STORAGE_KEY = 'app_language';

export const getLanguageFromStorage = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored && SUPPORTED_LANGUAGES[stored] ? stored : DEFAULT_LANGUAGE;
  } catch (error) {
    console.warn('Failed to read language from localStorage:', error);
    return DEFAULT_LANGUAGE;
  }
};

export const setLanguageToStorage = (language) => {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch (error) {
    console.warn('Failed to save language to localStorage:', error);
  }
};