'use client';

import { useState, useRef, useEffect } from 'react';
import { useLanguage } from '@/lib/i18n/context';
import { SUPPORTED_LANGUAGES, LanguageCode } from '@/lib/i18n/config';

export default function LanguageSelector() {
  const { language, setLanguage, isPending } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentLang = SUPPORTED_LANGUAGES[language] || SUPPORTED_LANGUAGES.es;

  return (
    <div ref={containerRef} className="relative inline-block text-left z-50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={isPending}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border border-nordic-dark/10 bg-white/50 hover:bg-white text-nordic-dark font-medium text-sm transition-all duration-200 cursor-pointer shadow-sm ${
          isPending ? 'opacity-60 cursor-not-allowed' : ''
        }`}
      >
        <img src={currentLang.flagUrl} alt="" className="w-5 h-3.5 object-cover rounded-xs border border-nordic-dark/10" />
        <span className="hidden sm:inline">{currentLang.name}</span>
        <span className="sm:hidden uppercase">{language}</span>
        <span className={`material-icons text-[16px] transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}>
          expand_more
        </span>
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white/95 backdrop-blur-md border border-nordic-dark/10 shadow-lg py-1 animate-in fade-in slide-in-from-top-2 duration-200 z-50">
          <div className="px-3 py-1.5 border-b border-nordic-dark/5 mb-1">
            <span className="text-[10px] font-semibold tracking-wider text-nordic-muted uppercase">
              {language === 'es' ? 'Idioma' : language === 'fr' ? 'Langue' : language === 'pl' ? 'Język' : language === 'ru' ? 'Язык' : 'Language'}
            </span>
          </div>
          {Object.entries(SUPPORTED_LANGUAGES).map(([code, langInfo]) => {
            const isSelected = code === language;
            return (
              <button
                key={code}
                onClick={() => {
                  setLanguage(code as LanguageCode);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm text-left transition-all duration-150 cursor-pointer hover:bg-mosque/5 hover:text-mosque ${
                  isSelected ? 'bg-mosque/5 font-semibold text-mosque' : 'text-nordic-dark/80'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <img src={langInfo.flagUrl} alt="" className="w-5 h-3.5 object-cover rounded-xs border border-nordic-dark/10" />
                  <span>{langInfo.name}</span>
                </div>
                {isSelected && (
                  <span className="material-icons text-mosque text-sm">check</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
