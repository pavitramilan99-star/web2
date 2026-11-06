import { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { reportUser } from '../../services/reportService';
import { useLanguage } from '../../context/LanguageContext';
import Button from '../../components/common/Button';
import Layout from '../../components/layout/Layout';
import { useAuth } from '../../context/AuthContext';
import { Check } from 'lucide-react';
import './ReportUser.css';

export default function ReportUser() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason) return;

    setLoading(true);
    setError(null);

    try {
      await reportUser(userId, reason, description);
      setSubmitted(true);
    } catch (err) {
      console.error('Failed to submit report:', err);
      setError('report.failed');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <Layout isAuthenticated user={user}>
      <div className="report-container">
        <div className="report-card glass-card text-center">
          <div className="success-checkmark" style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--color-success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto var(--spacing-lg)' }}>
            <Check size={40} color="var(--color-success)" />
          </div>
          <h2>{t('report.submitted')}</h2>
          <p className="text-secondary" style={{ margin: '1rem 0 1.5rem' }}>
            {t('report.review')}
          </p>
          <Link to="/dashboard"><Button variant="primary">{t('common.backToDashboard')}</Button></Link>
        </div>
      </div>
      </Layout>
    );
  }

  return (
    <Layout isAuthenticated user={user}>
    <div className="report-container">
      <div className="report-card glass-card">
        <h2 className="text-center" style={{ marginBottom: '1.5rem' }}>{t('report.title')}</h2>
        {error && <div className="alert alert-danger" style={{ marginBottom: '1rem' }}>{t(error)}</div>}
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">{t('report.reason')} <span className="required">*</span></label>
            <select className="select-field" value={reason} onChange={(e) => setReason(e.target.value)} required>
              <option value="">{t('report.selectReason')}</option>
              <option value="fake">{t('report.fake')}</option>
              <option value="harassment">{t('report.harassment')}</option>
              <option value="inappropriate">{t('report.inappropriate')}</option>
              <option value="spam">{t('report.spam')}</option>
              <option value="other">{t('report.other')}</option>
            </select>
          </div>
          <div className="input-group">
            <label className="input-label">{t('report.description')} <span className="required">*</span></label>
            <textarea
              className="textarea-field"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('report.placeholder')}
              required
              rows="5"
            />
          </div>
          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <Button variant="danger" type="submit" fullWidth loading={loading}>
              {t('report.submit')}
            </Button>
            <Button variant="ghost" onClick={() => navigate(-1)} fullWidth disabled={loading}>
              {t('common.cancel')}
            </Button>
          </div>
        </form>
      </div>
    </div>
    </Layout>
  );
}
