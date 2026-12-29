import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Background } from '../components/background/Background.jsx';
import { Header } from '../components/Header.jsx';
import { Notice } from '../components/Notice.jsx';
import { PasswordForm } from '../components/PasswordForm.jsx';
import { SITE_LANGUAGE } from '../config/constants.js';
import { LanguageScope } from '../i18n/LanguageScope.jsx';
import { openBankWithSaved } from '../storage/bank.js';
import { canUnlock } from '../storage/vault.js';

/** Shown until the questions are unlocked. Asks for the password only when it is needed. */
export function PasswordPage({ onUnlock }) {
  return (
    <LanguageScope language={SITE_LANGUAGE}>
      <Background />
      <Header />
      <div className="layout">
        <Gate onUnlock={onUnlock} />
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
