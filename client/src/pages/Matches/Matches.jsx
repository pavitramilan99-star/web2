import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getMatches } from '../../services/matchService';
import Layout from '../../components/layout/Layout';
import ProfileCard from '../../components/common/ProfileCard';
import Loader from '../../components/common/Loader';
import { Handshake } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import './Matches.css';

export default function Matches() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadMatches() {
      try {
        setLoading(true);
        setError(null);
        const res = await getMatches(1, 50);
        if (res.data?.data) {
          const transformed = res.data.data.map((m) => ({
            id: m.user?.id || m.matchId,
            matchId: m.matchId,
            fullName: m.user?.profile?.fullName || null,
            city: m.user?.profile?.city,
            occupation: m.user?.profile?.occupation,
            highestQualification: m.user?.profile?.highestQualification,
            profilePhoto: m.user?.profile?.profilePhoto,
            dateOfBirth: m.user?.profile?.dateOfBirth,
            isMatched: true,
            isVerified: true,
            phone: m.user?.phone || null,
            matchedDate: m.matchedAt || null,
          }));
          setMatches(transformed);
        }
      } catch (err) {
        console.error('Failed to fetch matches:', err);
        setError('matches.loadFailed');
      } finally {
        setLoading(false);
      }
    }

    loadMatches();
  }, []);

  return (
    <Layout isAuthenticated={true} user={user}>
      <div className="container section">
        <div className="matches-header">
          <h1>{t('matches.title')}</h1>
          <span className="badge badge-primary">{matches.length} {t('matches.count')}</span>
        </div>
        <p className="text-secondary" style={{ marginBottom: 'var(--spacing-xl)' }}>
          {t('matches.contactNote')}
        </p>

        {loading ? (
          <Loader text={t('matches.loading')} />
        ) : error ? (
          <div className="alert alert-danger">{t(error)}</div>
        ) : matches.length === 0 ? (
          <div className="empty-state text-center" style={{ padding: '4rem 1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
              <Handshake size={48} color="var(--color-primary)" />
            </div>
            <h3>{t('matches.noMatchesTitle')}</h3>
            <p className="text-secondary">
              {t('matches.noMatches')}
            </p>
          </div>
        ) : (
          <div className="matches-grid">
            {matches.map((profile) => (
              <div key={profile.id} className="match-card-wrapper">
                <ProfileCard
                  profile={profile}
                  showContact={true}
                  onViewProfile={(id) => navigate(`/profile/${id}`)}
                />
                <div className="match-date">{t('matches.matchedOn')} {profile.matchedDate ? new Date(profile.matchedDate).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN') : t('matches.recently')}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
