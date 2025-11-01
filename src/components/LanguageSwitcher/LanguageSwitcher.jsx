import React from 'react';
import { useTranslation } from '../../i18n';
import './LanguageSwitcher.css';

const LanguageSwitcher = ({ className = '' }) => {
  const { currentLanguage, toggleLanguage } = useTranslation();

  const handleLanguageSwitch = () => {
    toggleLanguage();
  };

  return (
    <button
      onClick={handleLanguageSwitch}
      className={`language-switcher ${className}`}
      type="button"
      aria-label={`Current language: ${currentLanguage.toUpperCase()}. Click to switch language`}
    >
      <div className="language-switcher__track">
        <div className={`language-switcher__slider ${currentLanguage === 'fr' ? 'french' : 'english'}`}>
          <span className="language-switcher__active-text">
            {currentLanguage.toUpperCase()}
          </span>
        </div>
        <span className={`language-switcher__label left ${currentLanguage === 'en' ? 'active' : 'inactive'}`}>
          EN
        </span>
        <span className={`language-switcher__label right ${currentLanguage === 'fr' ? 'active' : 'inactive'}`}>
          FR
        </span>
      </div>
    </button>
  );
};

export default LanguageSwitcher;