export const SUPPORTED_LANGUAGES = {
  es: { name: 'Español', flag: '🇪🇸', code: 'es' },
  en: { name: 'English', flag: '🇬🇧', code: 'en' },
  fr: { name: 'Français', flag: '🇫🇷', code: 'fr' },
  pl: { name: 'Polski', flag: '🇵🇱', code: 'pl' },
  ru: { name: 'Русский', flag: '🇷🇺', code: 'ru' }
} as const;

export type LanguageCode = keyof typeof SUPPORTED_LANGUAGES;

export const DEFAULT_LANGUAGE: LanguageCode = 'es';
export const COOKIE_NAME = 'lang';
