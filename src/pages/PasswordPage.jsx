import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Background } from '../components/background/Background.jsx';
import { Notice } from '../components/Notice.jsx';
import { PasswordForm } from '../components/PasswordForm.jsx';
import { SiteBrand } from '../components/SiteBrand.jsx';
import { LANGUAGE } from '../config/constants.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { openBankWithSaved } from '../storage/bank.js';
import { canUnlock } from '../storage/vault.js';

/** Shown until the questions are unlocked. Asks for the password only when it is needed. */
export function PasswordPage({ onUnlock }) {
  return (
    <LanguageScope language={LANGUAGE.ARMENIAN}>
      <Background />
      <div className="site-page" lang={LANGUAGE.ARMENIAN}>
        <header className="shtemaran-header">
          <SiteBrand />
        </header>
        <main className="layout">
          <Gate onUnlock={onUnlock} />
        </main>
      </div>
    </LanguageScope>
  );
}

function Gate({ onUnlock }) {
  const { t } = useTranslation();
  const [isAsking, setIsAsking] = useState(false);

  useEffect(() => {
    if (!canUnlock()) return;
    openBankWithSaved().then(
      (isUnlocked) => (isUnlocked ? onUnlock() : setIsAsking(true)),
      (error) => {
        console.error(error);
        setIsAsking(true);
      },
    );
    // Only once, when the site is opened.
  }, []);

  return (
    <>
      <title>{t('app.name')}</title>
      {isAsking ? (
        <PasswordForm onUnlock={onUnlock} />
      ) : (
        <div className="gate">
          {canUnlock() ? <Notice>{t('app.loading')}</Notice> : <Notice isError>{t('gate.insecure')}</Notice>}
        </div>
      )}
    </>
  );
}
