import { ChevronDownIcon, LanguagesIcon } from 'lucide-react';
import { use } from 'react';
import { SetLanguageContext, useI18n } from './i18n.ts';
import styles from './LanguageSelect.module.css';
import { languages, locales, type Language } from './languages.ts';

export function LanguageSelect() {
  const { language, t } = useI18n();
  const setLanguage = use(SetLanguageContext);

  return (
    <div className={styles.root}>
      <LanguagesIcon aria-hidden="true" className={styles.icon} />
      <select
        aria-label={t.language}
        title={t.language}
        name="language"
        className={styles.select}
        value={language}
        onChange={(event) => {
          setLanguage(event.currentTarget.value as Language);
        }}
      >
        {languages.map(({ code, name }) => (
          <option key={code} value={code} lang={locales[code]}>
            {name}
          </option>
        ))}
      </select>
      <ChevronDownIcon aria-hidden="true" className={styles.chevron} />
    </div>
  );
}
