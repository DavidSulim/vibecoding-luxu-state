'use server';

import { cookies } from 'next/headers';
import { COOKIE_NAME } from '@/lib/i18n/config';

export async function setLanguageAction(lang: string) {
  const cookieStore = await cookies();
  cookieStore.set({
    name: COOKIE_NAME,
    value: lang,
    path: '/',
    maxAge: 365 * 24 * 60 * 60, // 1 year (in seconds)
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}
