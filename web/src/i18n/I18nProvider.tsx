import { useEffect, useState, type ReactNode } from 'react';
import { useSaveLanguage, useUser } from '../features/auth/useAuth.ts';
import { I18nContext, SetLanguageContext, i18n } from './i18n.ts';
import { deviceLanguage, locales, rememberOnDevice, type Language } from './languages.ts';

/**
 * Provides the language that the signed-in user has chosen. Without a user it is the one last used
 * in this browser, so the login page does not change the language after logging out.
 */
export function I18nProvider({ children }: { children: ReactNode }) {
  const { data: user } = useUser();
  const { mutate: saveLanguage } = useSaveLanguage();
  const [language, setLanguage] = useState(deviceLanguage);

  if (user && user.language !== language) {
    setLanguage(user.language);
  }

  useEffect(() => {
    document.documentElement.lang = locales[language];
    rememberOnDevice(language);
  }, [language]);

  const changeLanguage = (chosen: Language) => {
    if (user) {
      saveLanguage(chosen);
    } else {
      setLanguage(chosen);
    }
  };

  return (
    <I18nContext value={i18n[language]}>
      <SetLanguageContext value={changeLanguage}>{children}</SetLanguageContext>
    </I18nContext>
  );
}
