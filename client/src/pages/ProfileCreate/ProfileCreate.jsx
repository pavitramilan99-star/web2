import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import LanguageToggle from '../../components/layout/LanguageToggle';
import { createProfile } from '../../services/profileService';
import StepIndicator from '../../components/common/StepIndicator';
import Input from '../../components/common/Input';
import HeightFields from '../../components/common/HeightFields';
import HobbiesSelector from '../../components/common/HobbiesSelector';
import Button from '../../components/common/Button';
import { User, GraduationCap, Users, Heart, Check, LogOut, Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { feetInchesToCm } from '../../utils/height';
import { getMinimumAgeBirthDate, meetsMinimumAge } from '../../utils/age';
import './ProfileCreate.css';

const INITIAL_FORM_DATA = {
  // Step 1: Personal
  fullName: '',
  phone: '',
  gender: '',
  dateOfBirth: '',
  maritalStatus: 'NEVER_MARRIED',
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

  // Step 2: Education & Career
  highestQualification: 'BACHELORS',
  course: '',
  college: '',
  occupation: '',
  companyName: '',
  annualIncome: '5_10_LAKH',
  workLocation: '',

  // Step 3: Family & Religion
  fatherName: '',
  fatherOccupation: '',
  motherName: '',
  motherOccupation: '',
  brothers: 0,
  sisters: 0,
  familyType: 'NUCLEAR',
  familyStatus: 'UPPER_MIDDLE_CLASS',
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

  // Step 4: Partner Preferences
  ageMin: 21,
  ageMax: 35,
  heightMinFeet: 4,
  heightMinInches: 11,
  heightMaxFeet: 6,
  heightMaxInches: 3,
  partnerEducation: '',
  partnerOccupation: '',
  partnerLocation: '',
  partnerReligion: '',
  partnerCastes: '',
  otherExpectations: '',
};

export default function ProfileCreate() {
  const navigate = useNavigate();
  const { user, logout, refreshUser } = useAuth();
  const { t } = useLanguage();
  const stepLabels = [t('profileCreate.labelStep1'), t('profileCreate.labelStep2'), t('profileCreate.labelStep3'), t('profileCreate.labelStep4')];
  const [currentStep, setCurrentStep] = useState(0);
  const [formData, setFormData] = useState({
    ...INITIAL_FORM_DATA,
    fullName: user?.fullName || user?.email?.split('@')[0] || '',
    phone: user?.phone || '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    if (user) {
      if (user.profile) {
        navigate('/profile/edit', { replace: true });
        return;
      }
      const derivedName = user?.fullName || user?.email?.split('@')[0] || '';

      setFormData((prev) => (prev.fullName ? prev : { ...prev, fullName: derivedName }));
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const validateStep = (step) => {
    const errs = {};
    if (step === 0) {
      if (!formData.fullName.trim()) errs.fullName = 'profileCreate.requiredFullName';
      if (!formData.gender) errs.gender = 'profileCreate.selectGender';
      if (!formData.dateOfBirth) errs.dateOfBirth = 'profileCreate.requiredDob';
      else if (!meetsMinimumAge(formData.dateOfBirth)) errs.dateOfBirth = 'profileCreate.minimumAge';
      if (!formData.maritalStatus) errs.maritalStatus = 'profileCreate.requiredMaritalStatus';
      const heightCm = feetInchesToCm(formData.heightFeet, formData.heightInches);
      if (Number.isNaN(heightCm) || (heightCm !== null && (heightCm < 100 || heightCm > 250))) {
        errs.height = 'profileCreate.heightRange';
      }
      if (formData.weight && (Number(formData.weight) < 30 || Number(formData.weight) > 200)) {
        errs.weight = 'profileCreate.weightRange';
      }
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, stepLabels.length - 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePrev = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validateStep(currentStep)) return;

    setLoading(true);
    setSubmitError(null);

    try {
      const payload = {
        phone: formData.phone,
        fullName: formData.fullName,
        gender: formData.gender,
        dateOfBirth: formData.dateOfBirth || undefined,
        maritalStatus: formData.maritalStatus,
        height: feetInchesToCm(formData.heightFeet, formData.heightInches) ?? undefined,
        weight: formData.weight ? parseFloat(formData.weight) : undefined,
        city: formData.city || undefined,
        state: formData.state || undefined,
        permanentCity: formData.permanentCity || undefined,
        permanentState: formData.permanentState || undefined,
        country: formData.country || 'India',
        aboutMe: formData.aboutMe || undefined,
        expectations: formData.expectations || undefined,
        highestQualification: formData.highestQualification || undefined,
        course: formData.course || undefined,
        college: formData.college || undefined,
        occupation: formData.occupation || undefined,
        companyName: formData.companyName || undefined,
        annualIncome: formData.annualIncome || undefined,
        workLocation: formData.workLocation || undefined,
        fatherName: formData.fatherName || undefined,
        fatherOccupation: formData.fatherOccupation || undefined,
        motherName: formData.motherName || undefined,
        motherOccupation: formData.motherOccupation || undefined,
        brothers: formData.brothers ? parseInt(formData.brothers, 10) : 0,
        sisters: formData.sisters ? parseInt(formData.sisters, 10) : 0,
        familyType: formData.familyType || undefined,
        familyStatus: formData.familyStatus || undefined,
        religion: formData.religion || undefined,
        caste: formData.caste || undefined,
        subCaste: formData.subCaste || undefined,
        gotra: formData.gotra || undefined,
        manglikStatus: formData.manglikStatus || undefined,
        motherTongue: formData.motherTongue || undefined,
        diet: formData.diet || undefined,
        smoking: formData.smoking || undefined,
        drinking: formData.drinking || undefined,
        hobbies: formData.hobbies.length ? formData.hobbies : undefined,
        partnerPreference: {
          ageMin: Number(formData.ageMin) || 21,
          ageMax: Number(formData.ageMax) || 35,
          heightMin: feetInchesToCm(formData.heightMinFeet, formData.heightMinInches),
          heightMax: feetInchesToCm(formData.heightMaxFeet, formData.heightMaxInches),
          education: formData.partnerEducation ? [formData.partnerEducation] : [],
          occupation: formData.partnerOccupation ? [formData.partnerOccupation] : [],
          locations: formData.partnerLocation ? [formData.partnerLocation] : [],
          religions: formData.partnerReligion ? [formData.partnerReligion] : [],
          castes: formData.partnerCastes ? [formData.partnerCastes] : [],
          otherExpectations: formData.otherExpectations || null,
        },
      };

      await createProfile(payload);
      await refreshUser();
      navigate('/profile/edit');
    } catch (err) {
      console.error('Failed to create profile:', err);
      setSubmitError('profileCreate.submitFailed');
    } finally {
      setLoading(false);
    }
  };

  const userEmail = user?.email || '';
  const userDisplayName = formData.fullName || userEmail.split('@')[0] || 'User';

  return (
    <div className="profile-create-page">
      {/* Top Navbar */}
      <header className="profile-create-topbar">
        <div className="topbar-inner">
          <Link to="/" className="topbar-logo">
            <span className="logo-text">Pavitra <span className="logo-accent">Milan</span></span>
          </Link>
          <div className="topbar-actions">
            <LanguageToggle />
            {userEmail && (
              <span className="user-badge" title={userEmail}>
                <span className="user-badge-dot" />
                <span className="user-badge-text">{userEmail}</span>
              </span>
            )}
            <button
              type="button"
              className="btn-logout-minimal"
              onClick={logout}
              title={t('nav.logout')}
            >
              <LogOut size={15} />
              <span>{t('nav.logout')}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="container">
        {/* Welcome & Explanatory Banner */}
        <div className="profile-create-header text-center">
          <div className="welcome-pill">
            <Sparkles size={14} /> {t('profileCreate.quickSetup')}
          </div>
          <h1 className="header-title">
            {t('profileCreate.completeYour')} <span className="text-gradient">{t('profileCreate.title')}</span>
          </h1>
          <p className="header-subtitle">
            {t('profileCreate.welcome')} <strong>{userDisplayName}</strong>! {t('profileCreate.subtitle')}
          </p>
        </div>

        {/* Step Indicator */}
        <div className="step-indicator-wrapper">
          <StepIndicator steps={stepLabels} currentStep={currentStep} />
        </div>

        {submitError && (
          <div className="alert alert-danger animate-fadeInUp">
            {t(submitError)}
          </div>
        )}

        <div className="profile-create-card glass-card">
          {/* Step 1: Personal Details */}
          {currentStep === 0 && (
            <div className="step-pane animate-fadeInUp">
              <div className="step-pane-header">
                <div className="step-pane-icon">
                  <User size={20} />
                </div>
                <div>
                  <h2 className="step-title">{t('profileCreate.step1')}</h2>
                  <p className="step-subtitle">{t('profileCreate.step1Desc')}</p>
                </div>
              </div>

              <div className="form-grid">
                <Input
                  label={`${t('fields.fullName')} *`}
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  error={errors.fullName && t(errors.fullName)}
                  required
                  placeholder={t('fields.exampleName')}
                />

                <div>
                  <Input
                    label={t('fields.whatsApp')}
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    readOnly
                  />
                  <p className="text-sm text-muted">{t('profileEdit.phoneCannotChange')}</p>
                </div>

                <Input
                  label={`${t('fields.gender')} *`}
                  name="gender"
                  type="select"
                  value={formData.gender}
                  onChange={handleChange}
                  error={errors.gender && t(errors.gender)}
                  required
                >
                  <option value="">{t('fields.selectGender')}</option>
                  <option value="MALE">{t('options.male')}</option>
                  <option value="FEMALE">{t('options.female')}</option>
                  <option value="OTHER">{t('options.other')}</option>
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

                <Input
                  label={`${t('fields.maritalStatus')} *`}
                  name="maritalStatus"
                  type="select"
                  value={formData.maritalStatus}
                  onChange={handleChange}
                  error={errors.maritalStatus && t(errors.maritalStatus)}
                  required
                >
                  <option value="NEVER_MARRIED">{t('options.neverMarried')}</option>
                  <option value="DIVORCED">{t('options.divorced')}</option>
                  <option value="WIDOWED">{t('options.widowed')}</option>
                  <option value="AWAITING_DIVORCE">{t('options.awaitingDivorce')}</option>
                </Input>

                <h3 className="form-grid-heading">Current location</h3>
                <Input
                  label="Current city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderCity')}
                />

                <Input
                  label="Current state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderState')}
                />

                <h3 className="form-grid-heading">Permanent location</h3>
                <Input label="Permanent city" name="permanentCity" value={formData.permanentCity} onChange={handleChange} />
                <Input label="Permanent state" name="permanentState" value={formData.permanentState} onChange={handleChange} />

                <HeightFields
                  label={t('fields.height')}
                  feetName="heightFeet"
                  inchesName="heightInches"
                  feet={formData.heightFeet}
                  inches={formData.heightInches}
                  onChange={handleChange}
                  error={errors.height}
                />

              </div>

              <Input
                label={`${t('fields.aboutMe')} ${t('fields.optional')}`}
                name="aboutMe"
                type="textarea"
                value={formData.aboutMe}
                onChange={handleChange}
                placeholder={t('fields.aboutPlaceholder')}
                rows="3"
              />
            </div>
          )}

          {/* Step 2: Education & Career */}
          {currentStep === 1 && (
            <div className="step-pane animate-fadeInUp">
              <div className="step-pane-header">
                <div className="step-pane-icon">
                  <GraduationCap size={20} />
                </div>
                <div>
                  <h2 className="step-title">{t('profileCreate.step2')}</h2>
                  <p className="step-subtitle">{t('profileCreate.step2Desc')}</p>
                </div>
              </div>

              <div className="form-grid">
                <Input
                  label={t('fields.highestQualification')}
                  name="highestQualification"
                  type="select"
                  value={formData.highestQualification}
                  onChange={handleChange}
                >
                  <option value="BACHELORS">{t('options.bachelors')}</option>
                  <option value="MASTERS">{t('options.masters')}</option>
                  <option value="DOCTORATE">{t('options.doctorate')}</option>
                  <option value="DIPLOMA">{t('options.diploma')}</option>
                  <option value="HIGH_SCHOOL">{t('options.highSchool')}</option>
                </Input>

                <Input label="Course" name="course" value={formData.course} onChange={handleChange} placeholder="e.g. Computer Science" />

                <Input
                  label={t('fields.college')}
                  name="college"
                  value={formData.college}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderCollege')}
                />

                <Input
                  label={t('fields.occupation')}
                  name="occupation"
                  value={formData.occupation}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderOccupation')}
                />

                <Input
                  label={t('fields.company')}
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderCompany')}
                />

                <Input
                  label={t('fields.annualIncome')}
                  name="annualIncome"
                  type="select"
                  value={formData.annualIncome}
                  onChange={handleChange}
                >
                  <option value="3_5_LAKH">₹3L - ₹5L</option>
                  <option value="5_10_LAKH">₹5L - ₹10L</option>
                  <option value="10_20_LAKH">₹10L - ₹20L</option>
                  <option value="25_50_LAKH">₹25L - ₹50L</option>
                  <option value="ABOVE_50_LAKH">{t('options.above50')}</option>
                  <option value="BELOW_3_LAKH">{t('options.below3')}</option>
                </Input>

                <Input
                  label={t('fields.workLocation')}
                  name="workLocation"
                  value={formData.workLocation}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderWork')}
                />
              </div>
            </div>
          )}

          {/* Step 3: Family & Lifestyle */}
          {currentStep === 2 && (
            <div className="step-pane animate-fadeInUp">
              <div className="step-pane-header">
                <div className="step-pane-icon">
                  <Users size={20} />
                </div>
                <div>
                  <h2 className="step-title">{t('profileCreate.step3')}</h2>
                  <p className="step-subtitle">{t('profileCreate.step3Desc')}</p>
                </div>
              </div>

              <div className="form-grid">
                <Input
                  label={t('fields.religion')}
                  name="religion"
                  value={formData.religion}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderReligion')}
                />

                <Input
                  label={t('fields.caste')}
                  name="caste"
                  value={formData.caste}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderCaste')}
                />

                <Input
                  label={t('fields.motherTongue')}
                  name="motherTongue"
                  value={formData.motherTongue}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderTongue')}
                />

                <Input
                  label={t('fields.diet')}
                  name="diet"
                  type="select"
                  value={formData.diet}
                  onChange={handleChange}
                >
                  <option value="VEGETARIAN">{t('options.vegetarian')}</option>
                  <option value="NON_VEGETARIAN">{t('options.nonVegetarian')}</option>
                  <option value="EGGETARIAN">{t('options.eggetarian')}</option>
                  <option value="VEGAN">{t('options.vegan')}</option>
                </Input>

                <Input
                  label={t('fields.familyType')}
                  name="familyType"
                  type="select"
                  value={formData.familyType}
                  onChange={handleChange}
                >
                  <option value="NUCLEAR">{t('options.nuclear')}</option>
                  <option value="JOINT">{t('options.joint')}</option>
                </Input>

                <Input
                  label={t('fields.familyStatus')}
                  name="familyStatus"
                  type="select"
                  value={formData.familyStatus}
                  onChange={handleChange}
                >
                  <option value="UPPER_MIDDLE_CLASS">{t('options.upperMiddleClass')}</option>
                  <option value="MIDDLE_CLASS">{t('options.middleClass')}</option>
                  <option value="RICH">{t('options.rich')}</option>
                </Input>
              </div>

              <HobbiesSelector value={formData.hobbies} onChange={(hobbies) => setFormData((prev) => ({ ...prev, hobbies }))} />
            </div>
          )}

          {/* Step 4: Partner Preferences */}
          {currentStep === 3 && (
            <div className="step-pane animate-fadeInUp">
              <div className="step-pane-header">
                <div className="step-pane-icon">
                  <Heart size={20} />
                </div>
                <div>
                  <h2 className="step-title">{t('profileCreate.step4')}</h2>
                  <p className="step-subtitle">{t('profileCreate.step4Desc')}</p>
                </div>
              </div>

              <div className="form-grid">
                <Input
                  label={t('fields.minAge')}
                  name="ageMin"
                  type="number"
                  value={formData.ageMin}
                  onChange={handleChange}
                />

                <Input
                  label={t('fields.maxAge')}
                  name="ageMax"
                  type="number"
                  value={formData.ageMax}
                  onChange={handleChange}
                />

                <Input
                  label={t('fields.preferredEducation')}
                  name="partnerEducation"
                  value={formData.partnerEducation}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderPartnerEducation')}
                />

                <Input
                  label={t('fields.preferredLocation')}
                  name="partnerLocation"
                  value={formData.partnerLocation}
                  onChange={handleChange}
                  placeholder={t('fields.placeholderPartnerLocation')}
                />
              </div>

              <Input
                label={`${t('fields.expectations')} ${t('fields.optional')}`}
                name="expectations"
                type="textarea"
                value={formData.expectations}
                onChange={handleChange}
                placeholder={t('fields.placeholderExpectations')}
                rows="3"
              />
            </div>
          )}

          {/* Controls Footer */}
          <div className="profile-create-controls">
            {currentStep > 0 ? (
              <Button variant="outline" onClick={handlePrev} disabled={loading} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <ArrowLeft size={16} /> {t('common.back')}
              </Button>
            ) : <div />}

            <div className="step-counter-text">
              {t('profileCreate.stepCount').replace('{{current}}', currentStep + 1).replace('{{total}}', stepLabels.length)}
            </div>

            {currentStep < stepLabels.length - 1 ? (
              <Button variant="primary" onClick={handleNext} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                {t('profileCreate.next').replace('{{step}}', stepLabels[currentStep + 1])} <ArrowRight size={16} />
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleSubmit}
                loading={loading}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '0.75rem 1.75rem' }}
              >
                {t('profileCreate.completeProceed')} <Check size={18} />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
