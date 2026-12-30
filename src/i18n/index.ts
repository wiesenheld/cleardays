import type { Language } from '../types';
import { en } from './en';
import { de } from './de';
import { fr } from './fr';

export type TranslationKey = keyof typeof en;
export type TranslationVars = Record<string, string | number>;

export const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
];

export const LOCALES: Record<Language, string> = {
  en: 'en-US',
  de: 'de-DE',
  fr: 'fr-FR',
};

const DICTS: Record<Language, Record<TranslationKey, string>> = { en, de, fr };

let currentLanguage: Language = 'en';

/**
 * Set by <App /> on every render so plain t() calls inside components always
 * resolve against the language stored in settings.
 */
export function setLanguage(lang: Language): void {
  currentLanguage = lang;
}

export function getLanguage(): Language {
  return currentLanguage;
}

export function getLocale(): string {
  return LOCALES[currentLanguage];
}

export function isLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'de' || value === 'fr';
}

export function t(key: TranslationKey, vars?: TranslationVars): string {
  const template = DICTS[currentLanguage][key] ?? en[key] ?? key;
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}

/**
 * Pick the singular or plural form for the active language (French treats 0
 * as singular, English and German as plural).
 */
export function tn(
  oneKey: TranslationKey,
  otherKey: TranslationKey,
  count: number,
  vars?: TranslationVars,
): string {
  const form = new Intl.PluralRules(getLocale()).select(count);
  return t(form === 'one' ? oneKey : otherKey, { count, ...vars });
}

export function languageLabel(lang: Language): string {
  return LANGUAGES.find((l) => l.code === lang)?.label ?? lang;
}
