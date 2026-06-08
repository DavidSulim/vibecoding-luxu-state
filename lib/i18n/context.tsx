'use client';

import React, { createContext, useContext, useState, useTransition } from 'react';
import { LanguageCode } from './config';
import { createT } from './translations';
import { setLanguageAction } from '@/app/actions/i18n';

interface LanguageContextProps {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, variables?: Record<string, string | number>) => string;
  isPending: boolean;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export function LanguageProvider({
  children,
  initialLanguage,
}: {
  children: React.ReactNode;
  initialLanguage: LanguageCode;
}) {
  const [language, setLanguageState] = useState<LanguageCode>(initialLanguage);
  const [isPending, startTransition] = useTransition();

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    startTransition(async () => {
      await setLanguageAction(lang);
      if (typeof window !== 'undefined') {
        window.location.reload();
      }
    });
  };

  const t = createT(language);

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isPending }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
