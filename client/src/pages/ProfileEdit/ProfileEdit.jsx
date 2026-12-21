import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { deleteAdditionalPhoto, getMyProfile, updateProfile, uploadPhoto } from '../../services/profileService';
import Layout from '../../components/layout/Layout';
import Input from '../../components/common/Input';
import HeightFields from '../../components/common/HeightFields';
import HobbiesSelector from '../../components/common/HobbiesSelector';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import { Eye, Trash2 } from 'lucide-react';
import { cmToFeetInches, feetInchesToCm } from '../../utils/height';
import { getMinimumAgeBirthDate, meetsMinimumAge } from '../../utils/age';
import { parseHobbies } from '../../utils/hobbies';
import './ProfileEdit.css';

export default function ProfileEdit() {
  const { user, updateUser, refreshUser } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('personal');
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    gender: 'MALE',
    dateOfBirth: '',
    maritalStatus: 'NEVER_MARRIED',
    birthPlace: '',
    heightFeet: '',
    heightInches: '',
    weight: '',
    city: '',
    state: '',
    permanentCity: '',
    permanentState: '',
    country: 'India',
    aboutMe: '',
    expectations: '',
    highestQualification: '',
    course: '',
    college: '',
    occupation: '',
    companyName: '',
    annualIncome: '',
    workLocation: '',
    fatherName: '',
    fatherOccupation: '',
    motherName: '',
    motherOccupation: '',
    brothers: 0,
    sisters: 0,
    familyType: 'NUCLEAR',
    familyStatus: 'MIDDLE_CLASS',
    religion: 'Hindu',
    caste: '',
    subCaste: '',
    gotra: '',
    manglikStatus: 'NO',
    motherTongue: 'Hindi',
    diet: 'VEGETARIAN',
    smoking: 'No',
    drinking: 'No',
    hobbies: [],
    ageMin: 21,
    ageMax: 35,
    heightMinFeet: 4,
    heightMinInches: 11,
    heightMaxFeet: 6,
    heightMaxInches: 3,
    partnerEducation: '',
    partnerOccupation: '',
    partnerLocation: '',
    profilePhoto: null,
    additionalPhotos: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState({ type: '', text: '' });

  const tabs = [
    { id: 'personal', label: t('fields.personal') },
    { id: 'education', label: t('fields.education') },
    { id: 'family', label: t('fields.family') },
    { id: 'lifestyle', label: t('fields.lifestyle') },
    { id: 'partner', label: t('fields.partnerPreferences') },
  ];

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const res = await getMyProfile();
        if (res.data?.data) {
          const p = res.data.data;
          const prefs = p.partnerPreference || {};
          const height = cmToFeetInches(p.height);
          const heightMin = cmToFeetInches(prefs.heightMin);
          const heightMax = cmToFeetInches(prefs.heightMax);
          setFormData({
            fullName: p.fullName || '',
            phone: p.phone || '',
            gender: p.gender || 'MALE',
            dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split('T')[0] : '',
            maritalStatus: p.maritalStatus || 'NEVER_MARRIED',
            birthPlace: p.birthPlace || '',
            heightFeet: height.feet,
            heightInches: height.inches,
            weight: p.weight || '',
            city: p.city || '',
            state: p.state || '',
            permanentCity: p.permanentCity || '',
            permanentState: p.permanentState || '',
            country: p.country || 'India',
            aboutMe: p.aboutMe || '',
            expectations: p.expectations || '',
            highestQualification: p.highestQualification || '',
            course: p.course || '',
            college: p.college || '',
            occupation: p.occupation || '',
            companyName: p.companyName || '',
            annualIncome: p.annualIncome || '',
            workLocation: p.workLocation || '',
            fatherName: p.fatherName || '',
            fatherOccupation: p.fatherOccupation || '',
            motherName: p.motherName || '',
            motherOccupation: p.motherOccupation || '',
            brothers: p.brothers || 0,
            sisters: p.sisters || 0,
            familyType: p.familyType || 'NUCLEAR',
            familyStatus: p.familyStatus || 'MIDDLE_CLASS',
            religion: p.religion || 'Hindu',
            caste: p.caste || '',
            subCaste: p.subCaste || '',
            gotra: p.gotra || '',
            manglikStatus: p.manglikStatus || 'NO',
            motherTongue: p.motherTongue || 'Hindi',
            diet: p.diet || 'VEGETARIAN',
            smoking: p.smoking || 'No',
            drinking: p.drinking || 'No',
            hobbies: parseHobbies(p.hobbies),
            profilePhoto: p.profilePhoto || null,
            additionalPhotos: Array.isArray(p.additionalPhotos) ? p.additionalPhotos : [],
            ageMin: prefs.ageMin || 21,
            ageMax: prefs.ageMax || 35,
            heightMinFeet: heightMin.feet,
            heightMinInches: heightMin.inches,
            heightMaxFeet: heightMax.feet,
            heightMaxInches: heightMax.inches,
            partnerEducation: Array.isArray(prefs.education) ? prefs.education.join(', ') : prefs.education || '',
            partnerOccupation: Array.isArray(prefs.occupation) ? prefs.occupation.join(', ') : prefs.occupation || '',
            partnerLocation: Array.isArray(prefs.locations) ? prefs.locations.join(', ') : prefs.locations || '',
          });
        }
      } catch (err) {
        console.error('Failed to load profile for edit:', err);
        setMessage({ type: 'danger', text: 'profileEdit.loadFailed' });
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === 'dateOfBirth' && errors.dateOfBirth) {
      setErrors((prev) => ({ ...prev, dateOfBirth: null }));
    }
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!meetsMinimumAge(formData.dateOfBirth)) {
      setErrors({ dateOfBirth: 'profileEdit.minimumAge' });
      setActiveTab('personal');
      return;
    }
    setErrors({});
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        fullName: formData.fullName.trim() || undefined,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth || undefined,
        maritalStatus: formData.maritalStatus,
        birthPlace: formData.birthPlace || null,
        height: feetInchesToCm(formData.heightFeet, formData.heightInches),
        weight: formData.weight ? parseFloat(formData.weight) : null,
        city: formData.city || null,
        state: formData.state || null,
        permanentCity: formData.permanentCity || null,
        permanentState: formData.permanentState || null,
        country: formData.country || 'India',
        aboutMe: formData.aboutMe || null,
        expectations: formData.expectations || null,
        highestQualification: formData.highestQualification || null,
        course: formData.course || null,
        college: formData.college || null,
        occupation: formData.occupation || null,
        companyName: formData.companyName || null,
        annualIncome: formData.annualIncome || null,
        workLocation: formData.workLocation || null,
        fatherName: formData.fatherName || null,
        fatherOccupation: formData.fatherOccupation || null,
        motherName: formData.motherName || null,
        motherOccupation: formData.motherOccupation || null,
        brothers: formData.brothers ? parseInt(formData.brothers, 10) : 0,
        sisters: formData.sisters ? parseInt(formData.sisters, 10) : 0,
        familyType: formData.familyType || null,
        familyStatus: formData.familyStatus || null,
        religion: formData.religion || null,
        caste: formData.caste || null,
        subCaste: formData.subCaste || null,
        gotra: formData.gotra || null,
        manglikStatus: formData.manglikStatus || null,
        motherTongue: formData.motherTongue || null,
        diet: formData.diet || null,
        smoking: formData.smoking || null,
        drinking: formData.drinking || null,
        hobbies: formData.hobbies.length ? formData.hobbies : null,
        partnerPreference: {
          ageMin: Number(formData.ageMin) || 21,
          ageMax: Number(formData.ageMax) || 35,
          heightMin: feetInchesToCm(formData.heightMinFeet, formData.heightMinInches),
          heightMax: feetInchesToCm(formData.heightMaxFeet, formData.heightMaxInches),
          education: formData.partnerEducation ? [formData.partnerEducation] : [],
          occupation: formData.partnerOccupation ? [formData.partnerOccupation] : [],
          locations: formData.partnerLocation ? [formData.partnerLocation] : [],
        },
      };

      await updateProfile(payload);
      await refreshUser();
      setMessage({ type: 'success', text: 'profileEdit.updated' });
    } catch (err) {
      console.error('Failed to update profile:', err);
      const validationDetails = Array.isArray(err.response?.data?.errors)
        ? err.response.data.errors
          .map((item) => [item.field || item.path, item.message || item.msg].filter(Boolean).join(': '))
          .filter(Boolean)
          .join(' ')
        : '';
      const networkFailure = err.code === 'ERR_NETWORK'
        || err.code === 'ECONNABORTED'
        || Boolean(err.request);
      const detail = validationDetails
        || (err.response?.status
          ? `Request failed with HTTP ${err.response.status}. Check the server terminal for the detailed error.`
          : networkFailure
            ? 'Could not reach the API server. Check that the backend is running.'
            : 'The app could not finish saving. Your changes may already be saved; refresh the page to check.');
      setMessage({
        type: 'danger',
        text: 'profileEdit.updateFailed',
        detail,
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    setMessage({ type: '', text: '' });

    try {
      const data = new FormData();
      data.append('photo', file);
      const res = await uploadPhoto(data, 'profile');
      if (res.data?.data?.url) {
        const profilePhoto = res.data.data.url;
        setFormData((prev) => ({ ...prev, profilePhoto }));
        updateUser({ profile: { ...user?.profile, profilePhoto } });
        await refreshUser();
        setMessage({ type: 'success', text: 'profileEdit.photoUploaded' });
      }
    } catch (err) {
      console.error('Failed to upload photo:', err);
      setMessage({
        type: 'danger',
        text: err.response?.data?.code === 'PHOTO_STORAGE_NOT_CONFIGURED'
          ? 'profileEdit.photoStorageNotConfigured'
          : 'profileEdit.photoFailed',
      });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAdditionalPhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (!files.length) return;
    const available = 5 - formData.additionalPhotos.length;
    if (files.length > available) {
      setMessage({ type: 'danger', text: `You can add only ${available} more photo${available === 1 ? '' : 's'}.` });
      return;
    }
    setUploadingPhoto(true);
    try {
      const added = [];
      for (const file of files) {
        const data = new FormData();
        data.append('photo', file);
        const response = await uploadPhoto(data, 'additional');
        if (response.data?.data?.url) added.push(response.data.data);
      }
      setFormData((prev) => ({ ...prev, additionalPhotos: [...prev.additionalPhotos, ...added] }));
      await refreshUser();
      setMessage({ type: 'success', text: 'Additional photos uploaded.' });
    } catch (err) {
      console.error('Failed to upload additional photos:', err);
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Could not upload the additional photos.' });
      try {
        const latest = await getMyProfile();
        setFormData((prev) => ({ ...prev, additionalPhotos: latest.data?.data?.additionalPhotos || prev.additionalPhotos }));
      } catch { /* Retain the current gallery if refresh fails. */ }
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleAdditionalPhotoDelete = async (photo) => {
    try {
      await deleteAdditionalPhoto(photo.reference);
      setFormData((prev) => ({ ...prev, additionalPhotos: prev.additionalPhotos.filter((item) => item.reference !== photo.reference) }));
      await refreshUser();
    } catch (err) {
      setMessage({ type: 'danger', text: err.response?.data?.message || 'Could not remove this photo.' });
    }
  };

  if (loading) {
    return (
      <Layout isAuthenticated={true} user={user}>
        <Loader text={t('common.loading')} />
      </Layout>
    );
  }

  const initials = (formData.fullName || 'User')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <Layout isAuthenticated={true} user={user}>
      <div className="profile-edit-page container section">
        <div className="edit-header">
          <h1>{t('profileEdit.title')}</h1>
          <div className="edit-header-actions">
            <Link to={`/profile/${user.id}`} className="btn btn-outline">
              <Eye size={16} aria-hidden="true" />
              {t('profileEdit.viewMyProfile')}
            </Link>
            <Button onClick={handleSave} loading={saving}>
              {t('profileEdit.saveAll')}
            </Button>
          </div>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`} style={{ marginBottom: '1.5rem' }}>
            {t(message.text)}
            {message.detail && <p style={{ margin: '0.5rem 0 0' }}>{message.detail}</p>}
          </div>
        )}

        <div className="tabs">
          {tabs.map((t) => (
            <button
              key={t.id}
              className={`tab-item ${activeTab === t.id ? 'active' : ''}`}
              onClick={() => setActiveTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="edit-form card">
          {activeTab === 'personal' && (
            <>
              <div className="edit-photo-area">
                <div className="avatar avatar-2xl">
                  {formData.profilePhoto ? (
                    <img src={formData.profilePhoto} alt={t('fields.profile')} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    initials
                  )}
                </div>
                <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                  {uploadingPhoto ? t('profileEdit.uploading') : t('profileEdit.changePhoto')}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoUpload}
                    disabled={uploadingPhoto}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
              <section className="additional-photos-section" style={{ margin: '1.5rem 0', padding: '1rem', border: '1px solid var(--border-color, #ddd)', borderRadius: '12px' }}>
                <h3>Additional photos ({formData.additionalPhotos.length}/5)</h3>
                <p className="text-sm text-muted">A main photo makes your profile visible. Three additional photos are recommended; you can upload up to 5.</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', margin: '1rem 0' }}>
                  {formData.additionalPhotos.map((photo) => (
                    <div key={photo.reference} style={{ position: 'relative', width: 92, height: 92 }}>
                      <img src={photo.url} alt="Additional profile" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 10 }} />
                      <button type="button" aria-label="Remove photo" title="Remove photo" onClick={() => handleAdditionalPhotoDelete(photo)} disabled={uploadingPhoto} style={{ position: 'absolute', top: 4, right: 4, border: 0, borderRadius: '50%', padding: 5, background: 'white', cursor: uploadingPhoto ? 'wait' : 'pointer' }}><Trash2 size={15} /></button>
                    </div>
                  ))}
                </div>
                {formData.additionalPhotos.length < 5 && <label className="btn btn-outline btn-sm" style={{ cursor: uploadingPhoto ? 'wait' : 'pointer' }}>
                  {uploadingPhoto ? 'Uploading…' : 'Add additional photos'}
                  <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleAdditionalPhotoUpload} disabled={uploadingPhoto} style={{ display: 'none' }} />
                </label>}
              </section>
              <div className="edit-grid">
                <Input label={t('fields.fullName')} name="fullName" value={formData.fullName} onChange={handleChange} />
                <div>
                  <Input label={t('fields.whatsApp')} name="phone" type="tel" value={formData.phone} readOnly />
                  <p className="text-sm text-muted">{t('profileEdit.phoneCannotChange')}</p>
                </div>
                <Input label={t('fields.gender')} name="gender" type="select" value={formData.gender} onChange={handleChange}>
                  <option value="MALE">{t('options.male')}</option>
                  <option value="FEMALE">{t('options.female')}</option>
                  <option value="OTHER">{t('options.other')}</option>
                </Input>
                <Input label={t('fields.maritalStatus')} name="maritalStatus" type="select" value={formData.maritalStatus} onChange={handleChange}>
                  <option value="NEVER_MARRIED">{t('options.neverMarried')}</option>
                  <option value="DIVORCED">{t('options.divorced')}</option>
                  <option value="WIDOWED">{t('options.widowed')}</option>
                  <option value="AWAITING_DIVORCE">{t('options.awaitingDivorce')}</option>
                </Input>
                <Input
                  label={`${t('fields.dateOfBirth')} *`}
                  name="dateOfBirth"
                  type="date"
                  value={formData.dateOfBirth}
                  max={getMinimumAgeBirthDate()}
                  onChange={handleChange}
                  error={errors.dateOfBirth && t(errors.dateOfBirth)}
                  required
                />
                <Input label={t('fields.birthPlace')} name="birthPlace" value={formData.birthPlace} onChange={handleChange} />
                <HeightFields
                  label={t('fields.height')}
                  feetName="heightFeet"
                  inchesName="heightInches"
                  feet={formData.heightFeet}
                  inches={formData.heightInches}
                  onChange={handleChange}
                />
                <Input label={t('fields.weight')} name="weight" type="number" value={formData.weight} onChange={handleChange} />
                <h3 className="edit-grid-heading">Current location</h3>
                <Input label="Current city" name="city" value={formData.city} onChange={handleChange} />
                <Input label="Current state" name="state" value={formData.state} onChange={handleChange} />
                <h3 className="edit-grid-heading">Permanent location</h3>
                <Input label="Permanent city" name="permanentCity" value={formData.permanentCity} onChange={handleChange} />
                <Input label="Permanent state" name="permanentState" value={formData.permanentState} onChange={handleChange} />
                <Input label={t('fields.country')} name="country" value={formData.country} onChange={handleChange} />
              </div>
              <Input label={t('fields.aboutMe')} name="aboutMe" type="textarea" value={formData.aboutMe} onChange={handleChange} rows="4" />
              <Button onClick={handleSave} loading={saving} style={{ marginTop: '1rem' }}>
                {t('profileEdit.savePersonal')}
              </Button>
            </>
          )}

          {activeTab === 'education' && (
            <>
              <div className="edit-grid">
                <Input label={t('fields.highestQualification')} name="highestQualification" type="select" value={formData.highestQualification} onChange={handleChange}>
                  <option value="HIGH_SCHOOL">{t('options.highSchool')}</option>
                  <option value="DIPLOMA">{t('options.diploma')}</option>
                  <option value="BACHELORS">{t('options.bachelors')}</option>
                  <option value="MASTERS">{t('options.masters')}</option>
                  <option value="DOCTORATE">{t('options.doctorate')}</option>
                </Input>
                <Input label="Course" name="course" value={formData.course} onChange={handleChange} placeholder="e.g. Computer Science" />
                <Input label={t('fields.college')} name="college" value={formData.college} onChange={handleChange} />
                <Input label={t('fields.occupation')} name="occupation" value={formData.occupation} onChange={handleChange} />
                <Input label={t('fields.company')} name="companyName" value={formData.companyName} onChange={handleChange} />
                <Input label={t('fields.annualIncome')} name="annualIncome" type="select" value={formData.annualIncome} onChange={handleChange}>
                  <option value="BELOW_3_LAKH">{t('options.below3')}</option>
                  <option value="3_5_LAKH">{t('options.3to5')}</option>
                  <option value="5_10_LAKH">{t('options.5to10')}</option>
                  <option value="10_20_LAKH">{t('options.10to20')}</option>
                  <option value="ABOVE_20_LAKH">{t('options.above20')}</option>
                </Input>
                <Input label={t('fields.workLocation')} name="workLocation" value={formData.workLocation} onChange={handleChange} />
              </div>
              <Button onClick={handleSave} loading={saving} style={{ marginTop: '1rem' }}>
                {t('profileEdit.saveEducation')}
              </Button>
            </>
          )}

          {activeTab === 'family' && (
            <>
              <div className="edit-grid">
                <Input label={t('fields.fatherName')} name="fatherName" value={formData.fatherName} onChange={handleChange} />
                <Input label={t('fields.fatherOccupation')} name="fatherOccupation" value={formData.fatherOccupation} onChange={handleChange} />
                <Input label={t('fields.motherName')} name="motherName" value={formData.motherName} onChange={handleChange} />
                <Input label={t('fields.motherOccupation')} name="motherOccupation" value={formData.motherOccupation} onChange={handleChange} />
                <Input label={t('fields.brothers')} name="brothers" type="number" value={formData.brothers} onChange={handleChange} />
                <Input label={t('fields.sisters')} name="sisters" type="number" value={formData.sisters} onChange={handleChange} />
                <Input label={t('fields.familyType')} name="familyType" type="select" value={formData.familyType} onChange={handleChange}>
                  <option value="NUCLEAR">{t('options.nuclear')}</option>
                  <option value="JOINT">{t('options.joint')}</option>
                </Input>
                <Input label={t('fields.familyStatus')} name="familyStatus" type="select" value={formData.familyStatus} onChange={handleChange}>
                  <option value="MIDDLE_CLASS">{t('options.middleClass')}</option>
                  <option value="UPPER_MIDDLE_CLASS">{t('options.upperMiddleClass')}</option>
                  <option value="RICH">{t('options.rich')}</option>
                </Input>
                <Input label={t('fields.religion')} name="religion" value={formData.religion} onChange={handleChange} />
                <Input label={t('fields.caste')} name="caste" value={formData.caste} onChange={handleChange} />
                <Input label={t('profileLabels.gotra')} name="gotra" value={formData.gotra} onChange={handleChange} />
                <Input label={t('fields.manglik')} name="manglikStatus" type="select" value={formData.manglikStatus} onChange={handleChange}>
                  <option value="NO">{t('options.no')}</option>
                  <option value="YES">{t('options.yes')}</option>
                  <option value="DONT_KNOW">{t('options.dontKnow')}</option>
                </Input>
                <Input label={t('fields.motherTongue')} name="motherTongue" value={formData.motherTongue} onChange={handleChange} />
              </div>
              <Button onClick={handleSave} loading={saving} style={{ marginTop: '1rem' }}>
                {t('profileEdit.saveFamily')}
              </Button>
            </>
          )}

          {activeTab === 'lifestyle' && (
            <>
              <div className="edit-grid">
                <Input label={t('fields.diet')} name="diet" type="select" value={formData.diet} onChange={handleChange}>
                  <option value="VEGETARIAN">{t('options.vegetarian')}</option>
                  <option value="NON_VEGETARIAN">{t('options.nonVegetarian')}</option>
                  <option value="EGGETARIAN">{t('options.eggetarian')}</option>
                  <option value="VEGAN">{t('options.vegan')}</option>
                </Input>
                <Input label={t('fields.smoking')} name="smoking" type="select" value={formData.smoking} onChange={handleChange}>
                  <option value="No">{t('options.no')}</option>
                  <option value="Yes">{t('options.yes')}</option>
                  <option value="Occasionally">{t('options.occasionally')}</option>
                </Input>
                <Input label={t('fields.drinking')} name="drinking" type="select" value={formData.drinking} onChange={handleChange}>
                  <option value="No">{t('options.no')}</option>
                  <option value="Yes">{t('options.yes')}</option>
                  <option value="Occasionally">{t('options.occasionally')}</option>
                </Input>
              </div>
              <HobbiesSelector value={formData.hobbies} onChange={(hobbies) => setFormData((prev) => ({ ...prev, hobbies }))} />
              <Button onClick={handleSave} loading={saving} style={{ marginTop: '1rem' }}>
                {t('profileEdit.saveLifestyle')}
              </Button>
            </>
          )}

          {activeTab === 'partner' && (
            <>
              <div className="edit-grid">
                <Input label={t('fields.minAge')} name="ageMin" type="number" value={formData.ageMin} onChange={handleChange} />
                <Input label={t('fields.maxAge')} name="ageMax" type="number" value={formData.ageMax} onChange={handleChange} />
                <HeightFields
                  label={t('fields.minHeight')}
                  feetName="heightMinFeet"
                  inchesName="heightMinInches"
                  feet={formData.heightMinFeet}
                  inches={formData.heightMinInches}
                  onChange={handleChange}
                />
                <HeightFields
                  label={t('fields.maxHeight')}
                  feetName="heightMaxFeet"
                  inchesName="heightMaxInches"
                  feet={formData.heightMaxFeet}
                  inches={formData.heightMaxInches}
                  onChange={handleChange}
                />
                <Input label={t('fields.preferredEducation')} name="partnerEducation" value={formData.partnerEducation} onChange={handleChange} />
                <Input label={t('fields.partnerOccupation')} name="partnerOccupation" value={formData.partnerOccupation} onChange={handleChange} />
                <Input label={t('fields.preferredLocation')} name="partnerLocation" value={formData.partnerLocation} onChange={handleChange} />
              </div>
              <Button onClick={handleSave} loading={saving} style={{ marginTop: '1rem' }}>
                {t('profileEdit.savePartner')}
              </Button>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
