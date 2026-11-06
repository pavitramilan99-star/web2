import { useEffect, useRef, useState } from 'react';
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { firebaseAuth } from '../../services/firebase';
import { useLanguage } from '../../context/LanguageContext';

const formatPhone = (value) => {
  const input = value.trim().replace(/[\s()-]/g, '');
  if (/^\d{10}$/.test(input)) return `+91${input}`;
  return input;
};

const errorKeys = {
  'auth/invalid-phone-number': 'invalidPhone',
  'auth/invalid-verification-code': 'invalidCode',
  'auth/code-expired': 'expiredCode',
  'auth/too-many-requests': 'tooMany',
  'auth/quota-exceeded': 'quota',
  'auth/captcha-check-failed': 'captcha',
  'auth/operation-not-allowed': 'notEnabled',
  'auth/region-not-allowed': 'region',
  'auth/unauthorized-domain': 'domain',
  'auth/app-not-authorized': 'app',
};

export default function PhoneAuthForm({ mode }) {
  const { t } = useLanguage();
  const isRegister = mode === 'register';
  const captchaElement = useRef(null);
  const verifier = useRef(null);
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [consented, setConsented] = useState(false);

  useEffect(() => () => {
    verifier.current?.clear();
    verifier.current = null;
  }, []);

  const sendCode = async (event) => {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const formattedPhone = formatPhone(phone);
      if (!/^\+[1-9]\d{7,14}$/.test(formattedPhone)) {
        throw Object.assign(new Error('Enter a valid phone number with country code, such as +919876543210.'), { code: 'auth/invalid-phone-number' });
      }
      verifier.current?.clear();
      verifier.current = new RecaptchaVerifier(firebaseAuth, captchaElement.current, { size: 'normal' });
      const result = await signInWithPhoneNumber(firebaseAuth, formattedPhone, verifier.current);
      setPhone(formattedPhone);
      setConfirmation(result);
    } catch (err) {
      verifier.current?.clear(); verifier.current = null;
      setError(errorKeys[err.code] || 'failed');
    } finally { setBusy(false); }
  };

  const verifyCode = async (event) => {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      await confirmation.confirm(code.trim());
      window.location.assign(isRegister ? '/profile/create' : '/dashboard');
    } catch (err) { setError(errorKeys[err.code] || 'failed'); }
    finally { setBusy(false); }
  };

  return (
    <div className="firebase-auth-form">
      {!confirmation ? (
        <form onSubmit={sendCode}>
          <label htmlFor={`${mode}-phone`}>{t('phoneAuth.phone')}</label>
          <input id={`${mode}-phone`} type="tel" autoComplete="tel" placeholder="+91 98765 43210" required value={phone} onChange={(event) => setPhone(event.target.value)} />
          <p className="firebase-auth-hint">{t('phoneAuth.textCode')}</p>
          <label className="firebase-sms-consent">
            <input type="checkbox" checked={consented} onChange={(event) => setConsented(event.target.checked)} required />
            <span>{t('phoneAuth.consent')}</span>
          </label>
          <div ref={captchaElement} className="firebase-recaptcha" />
          {error && <p className="firebase-auth-message" role="alert">{t(`phoneAuth.${error}`)}</p>}
          <button className="btn btn-primary firebase-auth-submit" type="submit" disabled={busy || !consented}>{busy ? t('phoneAuth.sending') : t('phoneAuth.sendCode')}</button>
        </form>
      ) : (
        <form onSubmit={verifyCode}>
          <p className="firebase-auth-hint">{t('phoneAuth.enterCode').replace('{{phone}}', phone)}</p>
          <label htmlFor={`${mode}-code`}>{t('phoneAuth.smsCode')}</label>
          <input id={`${mode}-code`} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} />
          {error && <p className="firebase-auth-message" role="alert">{t(`phoneAuth.${error}`)}</p>}
          <button className="btn btn-primary firebase-auth-submit" type="submit" disabled={busy || code.length !== 6}>{busy ? t('phoneAuth.verifying') : t(isRegister ? 'phoneAuth.verifyCreate' : 'phoneAuth.verifySignIn')}</button>
          <button type="button" className="forgot-link" onClick={() => { setConfirmation(null); setCode(''); setError(''); }}>{t('phoneAuth.differentNumber')}</button>
        </form>
      )}
    </div>
  );
}
