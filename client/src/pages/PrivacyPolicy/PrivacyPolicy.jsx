import Layout from '../../components/layout/Layout';
import { Calendar } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import './PrivacyPolicy.css';


const sections = [
  { id: 'info-collect', key: 'collect' }, { id: 'how-we-use', key: 'use' },
  { id: 'data-sharing', key: 'sharing' }, { id: 'data-security', key: 'security' },
  { id: 'your-rights', key: 'rights' }, { id: 'cookies', key: 'cookies' },
  { id: 'updates', key: 'updates' }, { id: 'contact', key: 'contact' },
];

export default function PrivacyPolicy() {
  const { t } = useLanguage();
  return (
    <Layout isAuthenticated={false}>
      <div className="privacy-page container section">
        <div className="privacy-layout">
          <aside className="privacy-toc">
            <h3>{t('privacy.contents')}</h3>
            <nav>
              {sections.map(s => (
                <a key={s.id} href={`#${s.id}`} className="toc-link">{t(`privacy.sections.${s.key}Title`)}</a>
              ))}
            </nav>
          </aside>
          <article className="privacy-article">
            <h1>{t('privacy.title')}</h1>
            <p className="privacy-updated" style={{ marginBottom: 'var(--spacing-2xl)', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Calendar size={14} /> {t('privacy.updated')}
            </p>
            <p style={{ marginBottom: 'var(--spacing-2xl)', lineHeight: 'var(--lh-relaxed)' }}>
              {t('privacy.intro')}
            </p>
            {sections.map(s => (
              <section key={s.id} id={s.id} className="privacy-section">
                <h2>{t(`privacy.sections.${s.key}Title`)}</h2>
                <p>{t(`privacy.sections.${s.key}`)}</p>
              </section>
            ))}
          </article>
        </div>
      </div>
    </Layout>
  );
}
