import { useLanguage } from '../../context/LanguageContext';
import './LanguageToggle.css';

export default function LanguageToggle() {
  const { language, toggleLanguage, t } = useLanguage();

  return (
    <button
      className="lang-toggle"
      onClick={toggleLanguage}
      aria-label={t(language === 'en' ? 'common.switchToHindi' : 'common.switchToEnglish')}
      title={t(language === 'en' ? 'common.switchToHindi' : 'common.switchToEnglish')}
    >
      <span className="lang-toggle-track">
        <span className={`lang-toggle-option ${language === 'en' ? 'active' : ''}`}>EN</span>
        <span className={`lang-toggle-option ${language === 'hi' ? 'active' : ''}`}>हिन्दी</span>
        <span
          className="lang-toggle-slider"
          style={{ transform: language === 'hi' ? 'translateX(100%)' : 'translateX(0)' }}
        />
      </span>
    </button>
  );
}
