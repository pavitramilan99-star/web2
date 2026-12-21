import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getProfileById } from '../../services/profileService';
import { sendInterest } from '../../services/interestService';
import { blockUser } from '../../services/reportService';
import { formatHeight } from '../../utils/height';
import { parseHobbies } from '../../utils/hobbies';
import Layout from '../../components/layout/Layout';
import Loader from '../../components/common/Loader';
import { MapPin, Briefcase, GraduationCap, Check, Heart, Ban, AlertTriangle, X } from 'lucide-react';
import './ProfileDetails.css';

function getAge(dateOfBirth) {
  if (!dateOfBirth) return null;
  const birthDate = new Date(dateOfBirth);
  if (Number.isNaN(birthDate.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const birthdayNotReached = today.getMonth() < birthDate.getMonth()
    || (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate());
  if (birthdayNotReached) age -= 1;
  return age >= 0 ? age : null;
}

export default function ProfileDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const optionTranslations = {
    NEVER_MARRIED: t('options.neverMarried'), DIVORCED: t('options.divorced'), WIDOWED: t('options.widowed'),
    AWAITING_DIVORCE: t('options.awaitingDivorce'), NUCLEAR: t('options.nuclear'), JOINT: t('options.joint'),
    MIDDLE_CLASS: t('options.middleClass'), UPPER_MIDDLE_CLASS: t('options.upperMiddleClass'), RICH: t('options.rich'),
    NO: t('options.no'), YES: t('options.yes'), DONT_KNOW: t('options.dontKnow'),
    VEGETARIAN: t('options.vegetarian'), NON_VEGETARIAN: t('options.nonVegetarian'), EGGETARIAN: t('options.eggetarian'), VEGAN: t('options.vegan'),
    MALE: t('options.male'), FEMALE: t('options.female'), OTHER: t('options.other'),
    BACHELORS: t('options.bachelors'), BACHELORS_DEGREE: t('options.bachelors'), MASTERS: t('options.masters'), MASTERS_DEGREE: t('options.masters'),
    DOCTORATE: t('options.doctorate'), DIPLOMA: t('options.diploma'), HIGH_SCHOOL: t('options.highSchool'),
    BELOW_3_LAKH: t('options.below3'), '3_5_LAKH': t('options.3to5'), '5_10_LAKH': t('options.5to10'),
    '10_20_LAKH': t('options.10to20'), '25_50_LAKH': t('options.20to50'), ABOVE_20_LAKH: t('options.above20'), ABOVE_50_LAKH: t('options.above50'),
  };
  const translateOption = (value) => optionTranslations[value] || value;
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [interestSent, setInterestSent] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [photoViewer, setPhotoViewer] = useState(null);

  useEffect(() => {
    if (!photoViewer) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setPhotoViewer(null);
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [photoViewer]);

  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        setError(null);
        const res = await getProfileById(id);
        if (res.data?.data) {
          setProfile(res.data.data);
          if (res.data.data.hasSentInterest) {
            setInterestSent(true);
          }
        }
      } catch (err) {
        console.error('Failed to load profile details:', err);
        setError('profileDetails.loadFailed');
      } finally {
        setLoading(false);
      }
    }

    if (id) {
      loadProfile();
    }
  }, [id]);

  const handleSendInterest = async () => {
    try {
      const targetId = profile?.userId || profile?.id;
      await sendInterest(targetId);
      setInterestSent(true);
    } catch (err) {
      if (err.response?.status === 409) {
        setInterestSent(true);
      } else {
        console.error('Failed to send interest:', err);
        alert(t('profileDetails.sendInterestFailed'));
      }
    }
  };

  const handleBlockUser = async () => {
    if (!window.confirm(t('profileDetails.confirmBlock'))) return;
    try {
      const targetId = profile?.userId || profile?.id;
      await blockUser(targetId);
      setBlocked(true);
    } catch (err) {
      console.error('Failed to block user:', err);
      alert(t('profileDetails.blockFailed'));
    }
  };

  if (loading) {
    return (
      <Layout isAuthenticated={true} user={user}>
        <Loader text={t('profileDetails.loading')} />
      </Layout>
    );
  }

  if (error || !profile) {
    return (
      <Layout isAuthenticated={true} user={user}>
        <div className="container section text-center" style={{ padding: '4rem 1rem' }}>
          <h2>{t('profileLabels.profileNotFound')}</h2>
          <p className="text-secondary" style={{ margin: '1rem 0 2rem' }}>
            {error ? t(error) : t('profileLabels.profileUnavailable')}
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/search')}>
            {t('profileLabels.backToProfiles')}
          </button>
        </div>
      </Layout>
    );
  }

  const name = profile.fullName || t('profileDetails.candidate');
  const initials = name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);
  const prefs = profile.partnerPreference || {};
  const isOwnProfile = profile.userId === user?.id;
  const age = getAge(profile.dateOfBirth);
  const currentLocation = [profile.city, profile.state].filter(Boolean).join(', ');
  const permanentLocation = [profile.permanentCity, profile.permanentState].filter(Boolean).join(', ');
  const hobbies = parseHobbies(profile.hobbies);

  return (
    <Layout isAuthenticated={true} user={user}>
      <div className="profile-details-page">
        <div className="container">
          {/* Hero Section */}
          <section className="profile-hero animate-fadeInUp">
            <div className="profile-avatar-section">
              <button className={`profile-avatar${profile.profilePhoto ? ' photo-viewer-trigger' : ''}`} type="button" onClick={() => profile.profilePhoto && setPhotoViewer({ url: profile.profilePhoto, alt: name })} disabled={!profile.profilePhoto} aria-label={profile.profilePhoto ? `Enlarge ${name}'s main photo` : undefined}>
                {profile.profilePhoto ? (
                  <img src={profile.profilePhoto} alt={name} />
                ) : (
                  <span>{initials}</span>
                )}
              </button>
            </div>
            <div className="profile-info">
              <div className="profile-name-row">
                <h1 className="profile-name">{name}{age !== null && <span className="profile-age">, {age}</span>}</h1>
                <div className="profile-badges">
                  {profile.isVerified && <span className="badge badge-verified">{t('profileLabels.verified')}</span>}
                </div>
              </div>
              {profile.occupation && (
                  <p className="profile-occupation">
                  <Briefcase size={16} /> {profile.occupation}{profile.companyName ? ` ${t('profileDetails.companyAt')} ${profile.companyName}` : ''}
                </p>
              )}
              {profile.height && <p className="profile-height">{formatHeight(profile.height)}</p>}
              {currentLocation && <p className="profile-location"><MapPin size={16} /> Current · {currentLocation}</p>}
              {permanentLocation && <p className="profile-location"><MapPin size={16} /> Permanent · {permanentLocation}</p>}
              {profile.highestQualification && (
                <p className="profile-education">
                  <GraduationCap size={16} /> {profile.highestQualification}{profile.course ? ` · ${profile.course}` : ''}
                </p>
              )}

              {!isOwnProfile && <div className="profile-actions">
                {interestSent ? (
                  <button
                    className="btn btn-secondary"
                    disabled
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', opacity: 0.8, cursor: 'not-allowed' }}
                  >
                    <Check size={16} /> {t('common.requestSent')}
                  </button>
                ) : (
                  <button className="btn btn-primary" onClick={handleSendInterest} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Heart size={16} /> {t('common.sendInterest')}
                  </button>
                )}

                {blocked ? (
                  <span className="badge badge-danger" style={{ padding: '0.6rem 1.2rem', fontSize: '0.95rem' }}>
                    {t('profileDetails.blocked')}
                  </span>
                ) : (
                  <button className="btn btn-ghost" onClick={handleBlockUser} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Ban size={16} /> {t('profileDetails.block')}
                  </button>
                )}

                <Link to={`/report/${profile.userId || profile.id}`} className="btn btn-ghost profile-report-btn" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <AlertTriangle size={16} /> {t('profileDetails.report')}
                </Link>
              </div>}
            </div>
          </section>

          {profile.additionalPhotos?.length > 0 && (
            <section className="profile-gallery" aria-label="Additional profile photos">
              <div className="profile-gallery-heading">
                <div>
                  <h2>Photos</h2>
                  <p>Get a closer look at {name}'s profile photos</p>
                </div>
                <span>{profile.additionalPhotos.length} photos</span>
              </div>
              <div className="profile-gallery-grid">
              {profile.additionalPhotos.map((photo, index) => (
                <button className="profile-photo-thumbnail" key={photo.reference || index} type="button" onClick={() => setPhotoViewer({ url: photo.url || photo, alt: `${name} additional photo ${index + 1}` })} aria-label={`Enlarge ${name}'s additional photo ${index + 1}`}>
                  <img src={photo.url || photo} alt={`${name} additional photo ${index + 1}`} />
                </button>
              ))}
              </div>
            </section>
          )}

          <div className="profile-sections animate-fadeInUp">
              <section className="profile-detail-section">
                <h2>{t('profileLabels.about')}</h2>
                {profile.aboutMe && (
                  <div className="about-section">
                    <h3>{t('profileLabels.aboutMe')}</h3>
                    <p className="about-text">{profile.aboutMe}</p>
                  </div>
                )}
                <div className="info-grid">
                  {profile.dateOfBirth && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.dob')}</span>
                      <span className="info-item-value">{new Date(profile.dateOfBirth).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN')}</span>
                    </div>
                  )}
                  {profile.height && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.height')}</span>
                      <span className="info-item-value">{formatHeight(profile.height)}</span>
                    </div>
                  )}
                  {profile.weight && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.weight')}</span>
                      <span className="info-item-value">{profile.weight} {t('common.kg')}</span>
                    </div>
                  )}
                  {profile.maritalStatus && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.maritalStatus')}</span>
                      <span className="info-item-value">{translateOption(profile.maritalStatus)}</span>
                    </div>
                  )}
                  {profile.motherTongue && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.motherTongue')}</span>
                      <span className="info-item-value">{profile.motherTongue}</span>
                    </div>
                  )}
                </div>
              </section>

              <section className="profile-detail-section">
                <h2>{t('profileLabels.educationCareer')}</h2>
                <div className="info-grid">
                  {profile.highestQualification && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.qualification')}</span>
                      <span className="info-item-value">{translateOption(profile.highestQualification)}</span>
                    </div>
                  )}
                  {profile.course && (
                    <div className="info-item">
                      <span className="info-item-label">Course</span>
                      <span className="info-item-value">{profile.course}</span>
                    </div>
                  )}
                  {profile.college && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.college')}</span>
                      <span className="info-item-value">{profile.college}</span>
                    </div>
                  )}
                  {profile.occupation && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.occupation')}</span>
                      <span className="info-item-value">{profile.occupation}</span>
                    </div>
                  )}
                  {profile.companyName && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.company')}</span>
                      <span className="info-item-value">{profile.companyName}</span>
                    </div>
                  )}
                  {profile.annualIncome && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.income')}</span>
                      <span className="info-item-value">{translateOption(profile.annualIncome)}</span>
                    </div>
                  )}
                  {profile.workLocation && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.workLocation')}</span>
                      <span className="info-item-value">{profile.workLocation}</span>
                    </div>
                  )}
                </div>
              </section>

              <section className="profile-detail-section">
                <h2>{t('profileLabels.family')}</h2>
                <div className="info-grid">
                  {profile.fatherName && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.fatherName')}</span>
                      <span className="info-item-value">{profile.fatherName}</span>
                    </div>
                  )}
                  {profile.fatherOccupation && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.fatherOccupation')}</span>
                      <span className="info-item-value">{profile.fatherOccupation}</span>
                    </div>
                  )}
                  {profile.motherName && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.motherName')}</span>
                      <span className="info-item-value">{profile.motherName}</span>
                    </div>
                  )}
                  {profile.motherOccupation && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.motherOccupation')}</span>
                      <span className="info-item-value">{profile.motherOccupation}</span>
                    </div>
                  )}
                  {profile.brothers !== null && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.brothers')}</span>
                      <span className="info-item-value">{profile.brothers}</span>
                    </div>
                  )}
                  {profile.sisters !== null && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.sisters')}</span>
                      <span className="info-item-value">{profile.sisters}</span>
                    </div>
                  )}
                  {profile.familyType && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.familyType')}</span>
                      <span className="info-item-value">{translateOption(profile.familyType)}</span>
                    </div>
                  )}
                  {profile.familyStatus && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.familyStatus')}</span>
                      <span className="info-item-value">{translateOption(profile.familyStatus)}</span>
                    </div>
                  )}
                </div>
              </section>

              <section className="profile-detail-section">
                <h2>{t('profileLabels.religionLifestyle')}</h2>
                <div className="info-grid">
                  {profile.religion && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.religion')}</span>
                      <span className="info-item-value">{profile.religion}</span>
                    </div>
                  )}
                  {profile.caste && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.caste')}</span>
                      <span className="info-item-value">{profile.caste}</span>
                    </div>
                  )}
                  {profile.gotra && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.gotra')}</span>
                      <span className="info-item-value">{profile.gotra}</span>
                    </div>
                  )}
                  {profile.manglikStatus && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.manglik')}</span>
                      <span className="info-item-value">{translateOption(profile.manglikStatus)}</span>
                    </div>
                  )}
                  {profile.diet && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.diet')}</span>
                      <span className="info-item-value">{translateOption(profile.diet)}</span>
                    </div>
                  )}
                  {profile.smoking && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.smoking')}</span>
                      <span className="info-item-value">{translateOption(profile.smoking)}</span>
                    </div>
                  )}
                  {profile.drinking && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.drinking')}</span>
                      <span className="info-item-value">{translateOption(profile.drinking)}</span>
                    </div>
                  )}
                </div>

                {hobbies.length > 0 && (
                  <div className="lifestyle-section">
                    <h3>Hobbies &amp; Interests</h3>
                    <div className="profile-hobbies-list">
                      {hobbies.map((hobby) => (
                        <span className="chip chip-active" key={hobby}>{hobby}</span>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              <section className="profile-detail-section">
                <h2>{t('profileLabels.preferences')}</h2>
                <div className="info-grid">
                  {prefs.ageMin && prefs.ageMax && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.preferredAge')}</span>
                      <span className="info-item-value">{prefs.ageMin} - {prefs.ageMax} {t('common.years')}</span>
                    </div>
                  )}
                  {prefs.heightMin && prefs.heightMax && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.preferredHeight')}</span>
                      <span className="info-item-value">{formatHeight(prefs.heightMin)} - {formatHeight(prefs.heightMax)}</span>
                    </div>
                  )}
                  {prefs.education && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.preferredEducation')}</span>
                      <span className="info-item-value">
                        {Array.isArray(prefs.education) ? prefs.education.map(translateOption).join(', ') : translateOption(prefs.education)}
                      </span>
                    </div>
                  )}
                  {prefs.occupation && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.preferredOccupation')}</span>
                      <span className="info-item-value">
                        {Array.isArray(prefs.occupation) ? prefs.occupation.map(translateOption).join(', ') : translateOption(prefs.occupation)}
                      </span>
                    </div>
                  )}
                  {prefs.locations && (
                    <div className="info-item">
                      <span className="info-item-label">{t('profileLabels.preferredLocation')}</span>
                      <span className="info-item-value">
                        {Array.isArray(prefs.locations) ? prefs.locations.join(', ') : prefs.locations}
                      </span>
                    </div>
                  )}
                  {prefs.otherExpectations && (
                    <div className="info-item" style={{ gridColumn: '1 / -1' }}>
                      <span className="info-item-label">{t('profileLabels.expectations')}</span>
                      <span className="info-item-value">{prefs.otherExpectations}</span>
                    </div>
                  )}
                </div>
              </section>
          </div>
        </div>
      </div>
      {photoViewer && (
        <div className="photo-viewer-backdrop" role="presentation" onClick={(event) => { if (event.target === event.currentTarget) setPhotoViewer(null); }}>
          <div className="photo-viewer-dialog" role="dialog" aria-modal="true" aria-label="Enlarged profile photo">
            <button className="photo-viewer-close" type="button" onClick={() => setPhotoViewer(null)} aria-label="Close enlarged photo"><X size={24} /></button>
            <img src={photoViewer.url} alt={photoViewer.alt} />
          </div>
        </div>
      )}
    </Layout>
  );
}
