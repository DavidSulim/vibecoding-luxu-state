export const SUPPORTED_LANGUAGES = {
  es: { name: 'Español', flagUrl: 'https://flagcdn.com/w40/es.png', code: 'es' },
  en: { name: 'English', flagUrl: 'https://flagcdn.com/w40/gb.png', code: 'en' },
  fr: { name: 'Français', flagUrl: 'https://flagcdn.com/w40/fr.png', code: 'fr' },
  pl: { name: 'Polski', flagUrl: 'https://flagcdn.com/w40/pl.png', code: 'pl' },
  ru: { name: 'Русский', flagUrl: 'https://flagcdn.com/w40/ru.png', code: 'ru' }
} as const;

export type LanguageCode = keyof typeof SUPPORTED_LANGUAGES;

export const DEFAULT_LANGUAGE: LanguageCode = 'es';
export const COOKIE_NAME = 'lang';
