import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import Layout from '../../components/layout/Layout';
import Button from '../../components/common/Button';
import api from '../../services/api';
import { User, Key, Lock, Bell, AlertTriangle } from 'lucide-react';
import './Settings.css';

export default function Settings() {
  const { user, logout, clearLocalSession } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('profile');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [toggles, setToggles] = useState({
    showProfile: true,
  });

  const sections = [
    { id: 'profile', label: t('settings.profile'), icon: User },
    { id: 'account', label: t('settings.account'), icon: Key },
    { id: 'privacy', label: t('settings.privacy'), icon: Lock },
    { id: 'notifications', label: t('settings.notifications'), icon: Bell },
    { id: 'danger', label: t('settings.danger'), icon: AlertTriangle },
  ];

  const handleToggle = (key) => setToggles((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleDeleteAccount = async () => {
    if (!window.confirm(t('settings.deleteAccountConfirm'))) return;

    setDeletingAccount(true);
    setDeleteError('');
    try {
      await api.delete('/auth/account');
      clearLocalSession();
      navigate('/', { replace: true });
    } catch {
      setDeleteError(t('settings.deleteAccountFailed'));
    } finally {
      setDeletingAccount(false);
    }
  };

  const name = user?.profile?.fullName || user?.email?.split('@')[0] || 'User';
  const email = user?.email || '';
  const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <Layout isAuthenticated={true} user={user}>
      <div className="container section">
        <h1 style={{ marginBottom: 'var(--spacing-xl)' }}>{t('settings.title')}</h1>
        <div className="settings-layout">
          <aside className="settings-sidebar">
            {sections.map((s) => {
              const Icon = s.icon;
              return (
                <button
                  key={s.id}
                  className={`settings-nav-item ${activeSection === s.id ? 'active' : ''}`}
                  onClick={() => setActiveSection(s.id)}
                  style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                >
                  <Icon size={16} />
                  <span>{s.label}</span>
                </button>
              );
            })}
          </aside>
          <div className="settings-content">
            {activeSection === 'profile' && (
              <div className="settings-card card">
                <h2>{t('settings.profile')}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', margin: '1.5rem 0' }}>
                  <div className="avatar avatar-xl">
                    {user?.profile?.profilePhoto ? (
                      <img src={user.profile.profilePhoto} alt={name} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      initials
                    )}
                  </div>
                  <div>
                    <h3>{name}</h3>
                    <p className="text-secondary text-sm">{email}</p>
                    <Link to="/profile/edit" style={{ fontSize: 'var(--fs-sm)', marginTop: '4px', display: 'inline-block' }}>
                      {t('settings.editProfile')}
                    </Link>
                  </div>
                </div>
              </div>
            )}

            {activeSection === 'account' && (
              <div className="settings-card card">
                <h2>{t('settings.accountInfo')}</h2>
                <div style={{ marginTop: '1.5rem' }}>
                  <p className="text-secondary">
                    {t('settings.accountDesc')}
                  </p>
                  <Button variant="outline" onClick={logout} style={{ marginTop: '1rem' }}>
                    {t('settings.signOutAccount')}
                  </Button>
                </div>
              </div>
            )}

            {activeSection === 'privacy' && (
              <div className="settings-card card">
                <h2>{t('settings.privacy')}</h2>
                <div className="toggle-row">
                  <div>
                    <h4>{t('settings.showProfile')}</h4>
                    <p className="text-sm text-muted">{t('settings.showProfileDesc')}</p>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" checked={toggles.showProfile} onChange={() => handleToggle('showProfile')} />
                    <span className="toggle-slider" />
                  </label>
                </div>
                <div className="toggle-row">
                  <div>
                    <h4>{t('settings.shareContact')}</h4>
                    <p className="text-sm text-muted">{t('settings.shareContactDesc')}</p>
                  </div>
                  <label className="toggle" aria-label={t('settings.shareContact')}>
                    <input type="checkbox" checked disabled readOnly />
                    <span className="toggle-slider" />
                  </label>
                </div>
              </div>
            )}

            {activeSection === 'notifications' && (
              <div className="settings-card card">
                <h2>{t('settings.notifications')}</h2>
                <p className="text-sm text-muted" style={{ marginBottom: '0.5rem' }}>{t('settings.notificationComingSoon')}</p>
                <div className="toggle-row">
                  <div>
                    <h4>{t('settings.emailNotifications')} <span className="coming-soon-badge">{t('settings.comingSoon')}</span></h4>
                    <p className="text-sm text-muted">{t('settings.emailNotificationsDesc')}</p>
                  </div>
                  <label className="toggle" aria-label={`${t('settings.emailNotifications')}: ${t('settings.comingSoon')}`}>
                    <input type="checkbox" disabled />
                    <span className="toggle-slider" />
                  </label>
                </div>
                <div className="toggle-row">
                  <div>
                    <h4>{t('settings.interestAlerts')} <span className="coming-soon-badge">{t('settings.comingSoon')}</span></h4>
                    <p className="text-sm text-muted">{t('settings.interestAlertsDesc')}</p>
                  </div>
                  <label className="toggle" aria-label={`${t('settings.interestAlerts')}: ${t('settings.comingSoon')}`}>
                    <input type="checkbox" disabled />
                    <span className="toggle-slider" />
                  </label>
                </div>
                <div className="toggle-row">
                  <div>
                    <h4>{t('settings.matchAlerts')} <span className="coming-soon-badge">{t('settings.comingSoon')}</span></h4>
                    <p className="text-sm text-muted">{t('settings.matchAlertsDesc')}</p>
                  </div>
                  <label className="toggle" aria-label={`${t('settings.matchAlerts')}: ${t('settings.comingSoon')}`}>
                    <input type="checkbox" disabled />
                    <span className="toggle-slider" />
                  </label>
                </div>
              </div>
            )}

            {activeSection === 'danger' && (
              <div className="settings-card card danger-zone">
                <h2>{t('settings.danger')}</h2>
                <p className="text-secondary" style={{ margin: '1rem 0' }}>
                  {t('settings.signOutSession')}
                </p>
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <Button variant="danger" onClick={logout}>
                    {t('settings.signOut')}
                  </Button>
                </div>
                <hr style={{ margin: '1.5rem 0', borderColor: 'var(--border-color)' }} />
                <h3>{t('settings.deleteAccount')}</h3>
                <p className="text-secondary" style={{ margin: '0.75rem 0 1rem' }}>
                  {t('settings.deleteAccountDescription')}
                </p>
                {deleteError && <div className="alert alert-danger" role="alert" style={{ marginBottom: '1rem' }}>{deleteError}</div>}
                <Button variant="danger" onClick={handleDeleteAccount} loading={deletingAccount}>
                  {t('settings.deleteAccount')}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
