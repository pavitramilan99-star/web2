import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { searchProfiles } from '../../services/profileService';
import { getSentInterests, sendInterest } from '../../services/interestService';
import Layout from '../../components/layout/Layout';
import ProfileCard from '../../components/common/ProfileCard';
import Loader from '../../components/common/Loader';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import './SearchProfiles.css';

const defaultFilters = {
  ageMin: '18',
  ageMax: '60',
  city: '',
  religion: '',
  maritalStatus: '',
  education: '',
};

export default function SearchProfiles() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [filters, setFilters] = useState(defaultFilters);
  const [appliedFilters, setAppliedFilters] = useState(defaultFilters);
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [profiles, setProfiles] = useState([]);
  const [sentInterests, setSentInterests] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getSentInterests(1, 100)
      .then((res) => {
        if (!active || !res.data?.data) return;
        const sent = {};
        res.data.data.forEach((interest) => {
          const recipientId = interest.receiver?.id || interest.receiverId;
          if (recipientId) sent[recipientId] = true;
        });
        setSentInterests(sent);
      })
      .catch(() => {});

    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    async function loadProfiles() {
      setLoading(true);
      setError('');
      try {
        const res = await searchProfiles({ ...appliedFilters, page, limit: 12, sortBy });
        if (!active) return;
        setProfiles(res.data?.data || []);
        setTotalPages(res.data?.pagination?.totalPages || 1);
      } catch (err) {
        if (!active) return;
        console.error('Failed to browse profiles:', err);
        setError('search.loadFailed');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadProfiles();
    return () => { active = false; };
  }, [appliedFilters, page, sortBy, t]);

  const updateFilter = (event) => {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  };

  const applyFilters = (event) => {
    event.preventDefault();
    setPage(1);
    setAppliedFilters({ ...filters });
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    setAppliedFilters(defaultFilters);
    setSortBy('newest');
    setPage(1);
  };

  const handleSendInterest = async (targetId) => {
    try {
      await sendInterest(targetId);
      setSentInterests((current) => ({ ...current, [targetId]: true }));
    } catch (err) {
      if (err.response?.status === 409) {
        setSentInterests((current) => ({ ...current, [targetId]: true }));
        return;
      }
      alert(t('search.sendInterestFailed'));
    }
  };

  return (
    <Layout isAuthenticated={true} user={user}>
      <main className="browse-profiles-page">
        <div className="container section">
          <header className="browse-profiles-heading">
            <div>
              <h1>{t('search.title')}</h1>
              <p className="text-secondary">{t('search.intro')}</p>
            </div>
          </header>

          <form className="browse-filters card" onSubmit={applyFilters}>
            <div className="browse-filters-title">
              <h2><SlidersHorizontal size={18} /> {t('search.filters')}</h2>
              <label className="browse-sort">
                <span>{t('search.sortBy')}</span>
                <select className="input-field" value={sortBy} onChange={(event) => { setPage(1); setSortBy(event.target.value); }}>
                  <option value="newest">{t('search.newest')}</option>
                  <option value="ageAsc">{t('search.youngest')}</option>
                  <option value="ageDesc">{t('search.oldest')}</option>
                  <option value="nameAsc">{t('search.nameSort')}</option>
                </select>
              </label>
            </div>

            <div className="browse-filter-grid">
              <label className="browse-filter-field">
                <span>{t('search.minAge')}</span>
                <input className="input-field" type="number" name="ageMin" min="18" max="100" value={filters.ageMin} onChange={updateFilter} />
              </label>
              <label className="browse-filter-field">
                <span>{t('search.maxAge')}</span>
                <input className="input-field" type="number" name="ageMax" min="18" max="100" value={filters.ageMax} onChange={updateFilter} />
              </label>
              <label className="browse-filter-field">
                <span>{t('search.city')}</span>
                <input className="input-field" type="text" name="city" value={filters.city} onChange={updateFilter} placeholder={t('search.anyCity')} />
              </label>
              <label className="browse-filter-field">
                <span>{t('search.religion')}</span>
                <input className="input-field" type="text" name="religion" value={filters.religion} onChange={updateFilter} placeholder={t('search.anyReligion')} />
              </label>
              <label className="browse-filter-field">
                <span>{t('search.maritalStatus')}</span>
                <select className="input-field" name="maritalStatus" value={filters.maritalStatus} onChange={updateFilter}>
                  <option value="">{t('search.anyStatus')}</option>
                  <option value="NEVER_MARRIED">{t('options.neverMarried')}</option>
                  <option value="DIVORCED">{t('options.divorced')}</option>
                  <option value="WIDOWED">{t('options.widowed')}</option>
                  <option value="AWAITING_DIVORCE">{t('options.awaitingDivorce')}</option>
                </select>
              </label>
              <label className="browse-filter-field">
                <span>{t('search.education')}</span>
                <input className="input-field" type="text" name="education" value={filters.education} onChange={updateFilter} placeholder={t('search.anyEducation')} />
              </label>
            </div>

            <div className="browse-filter-actions">
              <button className="btn btn-primary" type="submit">{t('search.apply')}</button>
              <button className="btn btn-outline" type="button" onClick={resetFilters}><RotateCcw size={15} /> {t('search.reset')}</button>
            </div>
          </form>

          {loading ? (
            <Loader text={t('search.loading')} />
          ) : error ? (
            <div className="browse-results-message" role="alert">
              <p>{t(error)}</p>
              <button className="btn btn-outline" onClick={() => setAppliedFilters({ ...appliedFilters })}>{t('search.tryAgain')}</button>
            </div>
          ) : profiles.length === 0 ? (
            <p className="browse-results-message text-secondary">{t('search.noResults')}</p>
          ) : (
            <>
              <div className="browse-profiles-grid">
                {profiles.map((profile) => {
                  const targetId = profile.userId || profile.id;
                  return (
                    <ProfileCard
                      key={profile.id}
                      profile={{ ...profile, id: targetId }}
                      showActions
                      isInterestSent={Boolean(sentInterests[targetId])}
                      onSendInterest={() => handleSendInterest(targetId)}
                      onViewProfile={(id) => navigate(`/profile/${id}`)}
                    />
                  );
                })}
              </div>
              {totalPages > 1 && (
                <nav className="browse-pagination" aria-label={t('search.profilePages')}>
                  <button className="btn btn-outline" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>{t('search.previous')}</button>
                  <span>{t('search.pageCount').replace('{{page}}', page).replace('{{total}}', totalPages)}</span>
                  <button className="btn btn-outline" disabled={page >= totalPages} onClick={() => setPage((current) => current + 1)}>{t('search.next')}</button>
                </nav>
              )}
            </>
          )}
        </div>
      </main>
    </Layout>
  );
}
