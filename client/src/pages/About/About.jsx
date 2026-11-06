import Layout from '../../components/layout/Layout';
import { ShieldCheck, Lock, Users } from 'lucide-react';
import ganeshaImage from '../../assets/ganesha_maroon_transparent.png';
import { useLanguage } from '../../context/LanguageContext';
import './About.css';

export default function About() {
  const { t } = useLanguage();
  const values = [
    { icon: <ShieldCheck size={44} color="var(--color-primary)" />, title: t('about.trustTitle'), desc: t('about.trustDesc') },
    { icon: <Lock size={44} color="var(--color-primary)" />, title: t('about.privacyTitle'), desc: t('about.privacyDesc') },
    { icon: <Users size={44} color="var(--color-primary)" />, title: t('about.communityTitle'), desc: t('about.communityDesc') },
  ];

  const team = [
    { initials: 'VK', name: 'Vipul Kumar Verma', role: t('about.founder') },
    { initials: 'YV', name: 'Yash Verma', role: t('about.developer') },
  ];

  const steps = [
    { num: '1', title: t('about.registerStep'), desc: t('about.registerDesc') },
    { num: '2', title: t('about.completeStep'), desc: t('about.completeDesc') },
    { num: '3', title: t('about.interestStep'), desc: t('about.interestDesc') },
    { num: '4', title: t('about.contactsStep'), desc: t('about.contactsDesc') },
  ];

  return (
    <Layout isAuthenticated={false}>
      <div className="about-page">
        <section className="about-hero text-center section container">
          <h1 className="text-gradient" style={{ fontSize: 'var(--fs-4xl)', fontFamily: 'var(--font-display)' }}>{t('about.title')}</h1>
          <p className="text-secondary" style={{ maxWidth: '700px', margin: '1rem auto 0', fontSize: 'var(--fs-lg)', lineHeight: 'var(--lh-relaxed)' }}>
            {t('about.intro')}
          </p>
        </section>

        <section className="section container">
          <div className="about-story-grid">
            <div>
              <h2 style={{ marginBottom: '1rem' }}>{t('about.storyTitle')}</h2>
              <p className="text-secondary" style={{ lineHeight: 'var(--lh-relaxed)', marginBottom: '1rem' }}>
                {t('about.storyOne')}
              </p>
              <p className="text-secondary" style={{ lineHeight: 'var(--lh-relaxed)' }}>
                {t('about.storyTwo')}
              </p>
            </div>
            <div className="about-shape-container">
              <img className="about-story-image" src={ganeshaImage} alt={t('about.imageAlt')} />
            </div>
          </div>
        </section>

        <section className="section" style={{ background: 'var(--bg-secondary)' }}>
          <div className="container">
            <h2 className="section-title">{t('about.howTitle')}</h2>
            <div className="about-steps-grid">
              {steps.map(s => (
                <div key={s.num} className="about-step">
                  <div className="about-step-num">{s.num}</div>
                  <h4>{s.title}</h4>
                  <p className="text-sm text-secondary">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section container">
          <h2 className="section-title">{t('about.valuesTitle')}</h2>
          <div className="grid grid-3 gap-lg">
            {values.map(v => (
              <div key={v.title} className="card text-center" style={{ padding: 'var(--spacing-xl)' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--spacing-md)' }}>{v.icon}</div>
                <h3 style={{ marginBottom: 'var(--spacing-sm)' }}>{v.title}</h3>
                <p className="text-secondary text-sm">{v.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* <section className="section" style={{ background: 'var(--bg-secondary)' }}>
          <div className="container">
            <h2 className="section-title">Stats at a Glance</h2>
            <div className="grid grid-4 gap-lg" style={{ marginTop: 'var(--spacing-xl)' }}>
              <div className="stat-card"><div className="stat-card-number">10,000+</div><div className="stat-card-label">Active Profiles</div></div>
              <div className="stat-card"><div className="stat-card-number">5,000+</div><div className="stat-card-label">Happy Matches</div></div>
              <div className="stat-card"><div className="stat-card-number">98%</div><div className="stat-card-label">Satisfaction</div></div>
              <div className="stat-card"><div className="stat-card-number">15+</div><div className="stat-card-label">Cities</div></div>
            </div>
          </div>
        </section> */}

        <section className="section container">
          <h2 className="section-title">{t('about.teamTitle')}</h2>
          <div className="grid grid-4 gap-lg about-team-grid" style={{ marginTop: 'var(--spacing-xl)' }}>
            {team.map(t => (
              <div key={t.initials} className="text-center">
                <div className="avatar avatar-xl" style={{ margin: '0 auto var(--spacing-md)', fontSize: '1.5rem' }}>{t.initials}</div>
                <h4>{t.name}</h4>
                <p className="text-sm text-muted">{t.role}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}
