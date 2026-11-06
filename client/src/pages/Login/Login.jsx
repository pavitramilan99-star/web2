import { Link } from 'react-router-dom';
import PhoneAuthForm from '../../components/common/PhoneAuthForm';
import Navbar from '../../components/layout/Navbar';
import { useLanguage } from '../../context/LanguageContext';
import './Login.css';

export default function Login() {
  const { t } = useLanguage();
  return (
    <>
    <Navbar isAuthenticated={false} />
    <div className="login-container">
      <div className="login-visual-panel">
        <div className="visual-overlay" />
        <div className="visual-content">
          <Link to="/" className="navbar-logo" style={{ color: 'white', fontSize: '2.5rem' }}>
            <span>Pavitra <span style={{ color: 'var(--color-primary)' }}>Milan</span></span>
          </Link>
          <h2>{t('auth.slogan')}</h2>
          <p>{t('auth.loginPitch')}</p>
        </div>
      </div>
      <div className="login-form-panel">
        <div className="login-form-wrapper">
          <div className="text-center" style={{ marginBottom: '2rem' }}>
            <h1 style={{ fontSize: 'var(--fs-3xl)', marginBottom: '0.5rem' }}>{t('auth.signIn')}</h1>
            <p className="text-secondary">{t('auth.verifyPhone')}</p>
          </div>
          <PhoneAuthForm mode="login" />
          <p className="text-center text-sm text-secondary" style={{ marginTop: '2rem' }}>
            {t('auth.newHere')} <Link to="/register" style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--color-primary)' }}>{t('auth.createAccount')}</Link>
          </p>
        </div>
      </div>
    </div>
    </>
  );
}
