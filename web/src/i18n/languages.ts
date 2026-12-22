export type Language = 'en' | 'sr';

export const languages: { code: Language; name: string }[] = [
  { code: 'en', name: 'English' },
  { code: 'sr', name: 'Srpski' },
];

export const locales: Record<Language, string> = { en: 'en-GB', sr: 'sr-Latn-RS' };

const storageKey = 'language';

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
