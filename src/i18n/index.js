// Main exports for the i18n system
export { LanguageProvider, useLanguageContext } from './LanguageContext';
export { useTranslation } from './useTranslation';
export { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from './config';
export { interpolate, getNestedValue, hasTranslationKey, formatDate, formatNumber, pluralize } from './utils';