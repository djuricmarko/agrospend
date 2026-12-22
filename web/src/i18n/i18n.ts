import { createContext, use } from 'react';
import { en, type Messages } from './en.ts';
import { createFormat, type Format } from './format.ts';
import { locales, type Language } from './languages.ts';
import { sr } from './sr.ts';

export interface I18n {
  language: Language;
  /** The texts of the user interface. */
  t: Messages;
  format: Format;
}

export const i18n: Record<Language, I18n> = {
  en: { language: 'en', t: en, format: createFormat(locales.en) },
  sr: { language: 'sr', t: sr, format: createFormat(locales.sr) },
};

/** Set by `I18nProvider`. */
export const I18nContext = createContext(i18n.en);

export const useI18n = () => use(I18nContext);

/** Changes the language. Set by `I18nProvider`. */
export const SetLanguageContext = createContext<(language: Language) => void>(() => undefined);
