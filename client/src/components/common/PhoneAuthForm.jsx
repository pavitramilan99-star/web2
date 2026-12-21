import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const formatPhone = (value) => {
  const input = value.trim().replace(/[\s()-]/g, '');
  if (/^\d{10}$/.test(input)) return `+91${input}`;
  return input;
};

const errorKey = (code) => ({
  OTP_PHONE_INVALID: 'invalidPhone', OTP_INPUT_INVALID: 'invalidCode', OTP_INVALID: 'invalidCode',
  OTP_EXPIRED: 'expiredCode', OTP_SESSION_UNAVAILABLE: 'expiredCode', OTP_ATTEMPTS_EXCEEDED: 'tooMany', OTP_RESEND_WAIT: 'resendWait',
  OTP_RATE_LIMIT: 'tooMany', PHONE_NOT_REGISTERED: 'notRegistered', PHONE_ALREADY_REGISTERED: 'alreadyRegistered',
  ACCOUNT_DISABLED: 'accountDisabled', TWOFACTOR_NOT_CONFIGURED: 'notConfigured', TWOFACTOR_SEND_FAILED: 'sendFailed',
  TWOFACTOR_VERIFY_FAILED: 'verifyFailed',
}[code] || 'failed');

const errorText = (err, t) => {
  const code = err.response?.data?.code || err.code;
  if (!code && err.response?.data?.message) return err.response.data.message;
  if (code === 'ERR_NETWORK' || code === 'ECONNABORTED') return t('phoneAuth.apiUnavailable');
  if (err.response?.data?.message && !err.response?.data?.code) return err.response.data.message;
  return t(`phoneAuth.${errorKey(code)}`);
};

export default function PhoneAuthForm({ mode }) {
  const { t } = useLanguage();
  const { acceptSession } = useAuth();
  const navigate = useNavigate();
  const isRegister = mode === 'register';
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [consented, setConsented] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const timer = window.setTimeout(() => setResendIn((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [resendIn]);

  const sendCode = async (event) => {
    event?.preventDefault(); setError(''); setBusy(true);
    try {
      const formattedPhone = formatPhone(phone);
      if (!/^\+[1-9]\d{7,14}$/.test(formattedPhone)) throw Object.assign(new Error(), { code: 'OTP_PHONE_INVALID' });
      await api.post('/auth/otp/send', { phone: formattedPhone, purpose: isRegister ? 'register' : 'login' });
      setPhone(formattedPhone); setCode(''); setSent(true);
      setResendIn(60);
    } catch (err) { setError(errorText(err, t)); }
    finally { setBusy(false); }
  };

  const verifyCode = async (event) => {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const response = await api.post('/auth/otp/verify', { phone, purpose: isRegister ? 'register' : 'login', code: code.trim() });
      const user = await acceptSession(response.data.data.token);
      navigate(isRegister || !user?.isProfileComplete ? '/profile/create' : '/dashboard', { replace: true });
    } catch (err) { setError(errorText(err, t)); }
    finally { setBusy(false); }
  };

  return (
    <div className="otp-auth-form">
      {!sent ? (
        <form onSubmit={sendCode}>
          <label htmlFor={`${mode}-phone`}>{t('phoneAuth.phone')}</label>
          <input id={`${mode}-phone`} type="tel" autoComplete="tel" placeholder="+91 98765 43210" required value={phone} onChange={(event) => setPhone(event.target.value)} />
          <p className="otp-auth-hint">{t('phoneAuth.textCode')}</p>
          <label className="otp-sms-consent">
            <input type="checkbox" checked={consented} onChange={(event) => setConsented(event.target.checked)} required />
            <span>{t('phoneAuth.consent')}</span>
          </label>
          {error && <p className="otp-auth-message" role="alert">{error}</p>}
          <button className="btn btn-primary otp-auth-submit" type="submit" disabled={busy || !consented}>{busy ? t('phoneAuth.sending') : t('phoneAuth.sendCode')}</button>
        </form>
      ) : (
        <form onSubmit={verifyCode}>
          <p className="otp-auth-hint">{t('phoneAuth.enterCode').replace('{{phone}}', phone)}</p>
          <label htmlFor={`${mode}-code`}>{t('phoneAuth.smsCode')}</label>
          <input id={`${mode}-code`} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{4,6}" minLength={4} maxLength={6} required value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))} />
          {error && <p className="otp-auth-message" role="alert">{error}</p>}
          <button className="btn btn-primary otp-auth-submit" type="submit" disabled={busy || code.length < 4 || code.length > 6}>{busy ? t('phoneAuth.verifying') : t(isRegister ? 'phoneAuth.verifyCreate' : 'phoneAuth.verifySignIn')}</button>
          <button type="button" className="forgot-link" disabled={busy || resendIn > 0} onClick={() => sendCode()}>{resendIn > 0 ? t('phoneAuth.resendIn').replace('{{seconds}}', String(resendIn)) : t('phoneAuth.resend')}</button>
          <button type="button" className="forgot-link" onClick={() => { setSent(false); setCode(''); setError(''); }}>{t('phoneAuth.differentNumber')}</button>
        </form>
      )}
    </div>
  );
}
