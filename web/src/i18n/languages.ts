export type Language = 'en' | 'sr';

/** Each language is listed by its own name, so everyone can find theirs. */
export const languages: { code: Language; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'sr', name: 'Srpski' },
];

/** For the `lang` attribute and for `Intl`. Without `Latn`, Serbian would be in Cyrillic. */
export const locales: Record<Language, string> = { en: 'en-GB', sr: 'sr-Latn-RS' };

const storageKey = 'language';

/** The language last used in this browser, or else the one the browser is set to. */
export function deviceLanguage(): Language {
  const stored = localStorage.getItem(storageKey);

  return (
    languages.find(({ code }) => code === stored)?.code ??
    (/^sr\b/i.test(navigator.language) ? 'sr' : 'en')
  );
}

export function rememberOnDevice(language: Language) {
  localStorage.setItem(storageKey, language);
}
