import es from './translations/es.json';
import en from './translations/en.json';
import fr from './translations/fr.json';
import pl from './translations/pl.json';
import ru from './translations/ru.json';

export const translations = { es, en, fr, pl, ru } as const;

export function createT(lang: string) {
  const dict = translations[lang as keyof typeof translations] || translations.es;

  return (key: string, variables?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let value: any = dict;

    for (const k of keys) {
      if (value && typeof value === 'object' && k in value) {
        value = value[k];
      } else {
        value = undefined;
        break;
      }
    }

    // Fallback to English if not found in requested language
    if (value === undefined && lang !== 'en') {
      let fallbackValue: any = translations.en;
      for (const k of keys) {
        if (fallbackValue && typeof fallbackValue === 'object' && k in fallbackValue) {
          fallbackValue = fallbackValue[k];
        } else {
          fallbackValue = undefined;
          break;
        }
      }
      if (fallbackValue !== undefined) {
        value = fallbackValue;
      }
    }

    if (value === undefined) {
      return key;
    }

    if (typeof value !== 'string') {
      return key;
    }

    if (variables) {
      return Object.entries(variables).reduce((str, [k, v]) => {
        return str.replace(new RegExp(`{${k}}`, 'g'), String(v));
      }, value);
    }

    return value;
  };
}
