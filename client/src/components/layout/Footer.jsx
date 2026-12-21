import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import './Footer.css';

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="navbar-logo" style={{ textDecoration: 'none' }}>
              <span style={{ fontSize: 'var(--fs-xl)', fontWeight: 800, color: 'var(--text-primary)' }}>Pavitra <span style={{ color: 'var(--color-primary)' }}>Milan</span></span>
            </Link>
            <p className="footer-desc">{t('footer.description')}</p>
          </div>
          <div>
            <h4 className="footer-title">{t('footer.quickLinks')}</h4>
            <div className="footer-links">
              <Link to="/about">{t('footer.about')}</Link>
              <Link to="/privacy">{t('footer.privacy')}</Link>
              <Link to="/register">{t('nav.register')}</Link>
              <Link to="/login">{t('nav.login')}</Link>
            </div>
          </div>
          <div>
            <h4 className="footer-title">{t('footer.contact')}</h4>
            <div className="footer-links">
              <a href="mailto:support@pavitramilan.com">pavitramilan99@gmail.com</a>
              <a href="tel:+911234567890">+91 8920245794</a>
              <span style={{ color: 'var(--text-muted)', fontSize: 'var(--fs-sm)' }}>{t('footer.city')}</span>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px' }}>
            © {new Date().getFullYear()} Pavitra Milan. {t('footer.copyright')} <Heart size={14} fill="var(--color-primary)" color="var(--color-primary)" /> {t('footer.inIndia')}
          </p>
        </div>
      </div>
    </footer>
  );
}
