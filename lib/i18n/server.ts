import { cookies } from 'next/headers';
import { DEFAULT_LANGUAGE, COOKIE_NAME, LanguageCode, SUPPORTED_LANGUAGES } from './config';
import { createT } from './translations';

export async function getLanguageServer(): Promise<LanguageCode> {
  const cookieStore = await cookies();
  const lang = cookieStore.get(COOKIE_NAME)?.value;
  if (lang && lang in SUPPORTED_LANGUAGES) {
    return lang as LanguageCode;
  }
  return DEFAULT_LANGUAGE;
}

export async function getTranslationsServer() {
  const lang = await getLanguageServer();
  return {
    t: createT(lang),
    lang,
  };
}
