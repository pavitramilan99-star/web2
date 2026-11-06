import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getMyProfile, updateProfile, uploadPhoto } from '../../services/profileService';
import Layout from '../../components/layout/Layout';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';
import './ProfileEdit.css';

export default function ProfileEdit() {
  const { user, refreshUser } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('personal');
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    gender: 'MALE',
    dateOfBirth: '',
    maritalStatus: 'NEVER_MARRIED',
    birthTime: '',
    birthPlace: '',
    height: '',
    weight: '',
    bloodGroup: '',
    city: '',
    state: '',
    country: 'India',
    aboutMe: '',
    expectations: '',
    highestQualification: '',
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
    hobbies: '',
    ageMin: 21,
    ageMax: 35,
    heightMin: 150,
    heightMax: 190,
    partnerEducation: '',
    partnerOccupation: '',
    partnerLocation: '',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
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
          setFormData({
            fullName: p.fullName || '',
            phone: p.phone || '',
            gender: p.gender || 'MALE',
            dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split('T')[0] : '',
            maritalStatus: p.maritalStatus || 'NEVER_MARRIED',
            birthTime: p.birthTime || '',
            birthPlace: p.birthPlace || '',
            height: p.height || '',
            weight: p.weight || '',
            bloodGroup: p.bloodGroup || '',
            city: p.city || '',
            state: p.state || '',
            country: p.country || 'India',
            aboutMe: p.aboutMe || '',
            expectations: p.expectations || '',
            highestQualification: p.highestQualification || '',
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
            hobbies: p.hobbies || '',
            profilePhoto: p.profilePhoto || null,
            ageMin: prefs.ageMin || 21,
            ageMax: prefs.ageMax || 35,
            heightMin: prefs.heightMin || '',
            heightMax: prefs.heightMax || '',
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
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        phone: formData.phone || '',
        fullName: formData.fullName,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth || null,
        maritalStatus: formData.maritalStatus,
        birthTime: formData.birthTime || null,
        birthPlace: formData.birthPlace || null,
        height: formData.height ? parseFloat(formData.height) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        bloodGroup: formData.bloodGroup || null,
        city: formData.city || null,
        state: formData.state || null,
        country: formData.country || 'India',
        aboutMe: formData.aboutMe || null,
        expectations: formData.expectations || null,
        highestQualification: formData.highestQualification || null,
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
        hobbies: formData.hobbies || null,
        partnerPreference: {
          ageMin: Number(formData.ageMin) || 21,
          ageMax: Number(formData.ageMax) || 35,
          heightMin: formData.heightMin ? parseFloat(formData.heightMin) : null,
          heightMax: formData.heightMax ? parseFloat(formData.heightMax) : null,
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
      setMessage({
        type: 'danger',
        text: 'profileEdit.updateFailed',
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
        setFormData((prev) => ({ ...prev, profilePhoto: res.data.data.url }));
        setMessage({ type: 'success', text: 'profileEdit.photoUploaded' });
      }
    } catch (err) {
      console.error('Failed to upload photo:', err);
      setMessage({
        type: 'danger',
        text: 'profileEdit.photoFailed',
      });
    } finally {
      setUploadingPhoto(false);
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
      <div className="container section">
        <div className="edit-header">
          <h1>{t('profileEdit.title')}</h1>
          <Button onClick={handleSave} loading={saving}>
            {t('profileEdit.saveAll')}
          </Button>
        </div>

        {message.text && (
          <div className={`alert alert-${message.type}`} style={{ marginBottom: '1.5rem' }}>
            {t(message.text)}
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
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    disabled={uploadingPhoto}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
              <div className="edit-grid">
                <Input label={t('fields.fullName')} name="fullName" value={formData.fullName} onChange={handleChange} />
                <Input label={t('fields.whatsApp')} name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder={t('fields.phoneWithCode')} />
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
                <Input label={t('fields.dateOfBirth')} name="dateOfBirth" type="date" value={formData.dateOfBirth} onChange={handleChange} />
                <Input label={t('fields.birthTime')} name="birthTime" type="time" value={formData.birthTime} onChange={handleChange} />
                <Input label={t('fields.birthPlace')} name="birthPlace" value={formData.birthPlace} onChange={handleChange} />
                <Input label={t('fields.height')} name="height" type="number" value={formData.height} onChange={handleChange} />
                <Input label={t('fields.weight')} name="weight" type="number" value={formData.weight} onChange={handleChange} />
                <Input label={t('fields.bloodGroup')} name="bloodGroup" type="select" value={formData.bloodGroup} onChange={handleChange}>
                  <option value="A_POSITIVE">A+</option>
                  <option value="A_NEGATIVE">A-</option>
                  <option value="B_POSITIVE">B+</option>
                  <option value="B_NEGATIVE">B-</option>
                  <option value="O_POSITIVE">O+</option>
                  <option value="O_NEGATIVE">O-</option>
                  <option value="AB_POSITIVE">AB+</option>
                  <option value="AB_NEGATIVE">AB-</option>
                </Input>
                <Input label={t('fields.city')} name="city" value={formData.city} onChange={handleChange} />
                <Input label={t('fields.state')} name="state" value={formData.state} onChange={handleChange} />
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
              <Input label={t('fields.hobbies')} name="hobbies" type="textarea" value={formData.hobbies} onChange={handleChange} rows="3" />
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
                <Input label={t('fields.minHeight')} name="heightMin" type="number" value={formData.heightMin} onChange={handleChange} />
                <Input label={t('fields.maxHeight')} name="heightMax" type="number" value={formData.heightMax} onChange={handleChange} />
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
