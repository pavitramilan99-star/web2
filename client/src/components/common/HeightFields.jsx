import { useLanguage } from '../../context/LanguageContext';
import Input from './Input';
import './HeightFields.css';

export default function HeightFields({ label, feetName, inchesName, feet, inches, onChange, error }) {
  const { t } = useLanguage();

  return (
    <div className="input-group height-fields">
      <span className="input-label">{label}</span>
      <div className="height-fields-row">
        <Input
          label={t('fields.feet')}
          name={feetName}
          type="number"
          min="0"
          max="8"
          step="1"
          value={feet}
          onChange={onChange}
          aria-label={`${label} ${t('fields.feet')}`}
        />
        <Input
          label={t('fields.inches')}
          name={inchesName}
          type="number"
          min="0"
          max="11"
          step="1"
          value={inches}
          onChange={onChange}
          aria-label={`${label} ${t('fields.inches')}`}
        />
      </div>
      {error && <span className="input-error">{t(error)}</span>}
    </div>
  );
}
