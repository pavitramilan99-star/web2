import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import PhoneAuthForm from '../../components/common/PhoneAuthForm';
import Navbar from '../../components/layout/Navbar';
import { useLanguage } from '../../context/LanguageContext';
import './Register.css';

export default function Register() {
  const { t } = useLanguage();
  return (
    <>
    <Navbar isAuthenticated={false} />
    <div className="register-container">
      <div className="register-visual-panel">
        <div className="visual-overlay" />
        <div className="visual-content">
          <Link to="/" className="navbar-logo" style={{ color: 'white', fontSize: '2.5rem' }}>
            <span>Pavitra <span style={{ color: 'var(--color-primary)' }}>Milan</span></span>
          </Link>
          <h2>{t('auth.registerPitch')}</h2>
          <p>{t('auth.registerDescription')}</p>
          <div className="visual-features">
            <div className="visual-feature"><span><Check size={16} /></span> {t('auth.verifiedProfiles')}</div>
            <div className="visual-feature"><span><Check size={16} /></span> {t('auth.communityMatching')}</div>
            <div className="visual-feature"><span><Check size={16} /></span> {t('auth.securePrivate')}</div>
          </div>
        </div>
      </div>
      <div className="register-form-panel">
        <div className="register-form-wrapper">
          <div className="text-center" style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: 'var(--fs-3xl)', marginBottom: '0.5rem' }}>{t('auth.createAccount')}</h1>
            <p className="text-secondary">{t('auth.verifyToStart')}</p>
          </div>
          <PhoneAuthForm mode="register" />
          <p className="text-center text-sm text-secondary" style={{ marginTop: '2rem' }}>
            {t('auth.alreadyAccount')} <Link to="/login" style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--color-primary)' }}>{t('auth.signIn')}</Link>
          </p>
        </div>
      </div>
    </div>
    </>
  );
}
