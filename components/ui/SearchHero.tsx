'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, FormEvent } from 'react';
import FilterButton from './FilterButton';
import { useLanguage } from '@/lib/i18n/context';

export default function SearchHero() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLanguage();
  
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const currentType = searchParams.get('type') || 'All';

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (query.trim()) {
      params.set('q', query.trim());
    } else {
      params.delete('q');
    }
    params.delete('page'); // Reset pagination on new search
    router.push(`/?${params.toString()}`);
  };

  const handleTypeSelect = (type: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (type === 'All') {
      params.delete('type');
    } else {
      params.set('type', type);
    }
    params.delete('page');
    router.push(`/?${params.toString()}`);
  };

  const types = ['All', 'House', 'Apartment', 'Villa', 'Penthouse'];

  return (
    <>
      <form onSubmit={handleSearch} className="relative group max-w-2xl mx-auto mb-8">
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <span className="material-icons text-nordic-muted text-2xl group-focus-within:text-mosque transition-colors">search</span>
        </div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="block w-full pl-12 pr-32 py-4 rounded-xl border-none bg-white text-nordic-dark shadow-soft placeholder-nordic-muted/60 focus:ring-2 focus:ring-mosque focus:bg-white transition-all text-lg outline-none"
          placeholder={t('hero.searchPlaceholder')}
          type="text"
        />
        <button type="submit" className="absolute inset-y-2 right-2 px-6 bg-mosque hover:bg-mosque/90 text-white font-medium rounded-lg transition-colors flex items-center justify-center shadow-lg shadow-mosque/20 cursor-pointer">
          {t('hero.searchButton')}
        </button>
      </form>
      
      <div className="flex items-center justify-center gap-3 overflow-x-auto hide-scroll py-2 px-4 -mx-4">
        {types.map(type => (
          <button
            key={type}
            onClick={() => handleTypeSelect(type)}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-all cursor-pointer ${
              currentType === type
                ? 'bg-nordic-dark text-white shadow-lg shadow-nordic-dark/10 hover:-translate-y-0.5'
                : 'bg-white border border-nordic-dark/5 text-nordic-muted hover:text-nordic-dark hover:border-mosque/50 hover:bg-mosque/5'
            }`}
          >
            {t(`propertyTypes.${type}`)}
          </button>
        ))}
        <div className="w-px h-6 bg-nordic-dark/10 mx-2"></div>
        <FilterButton />
      </div>
    </>
  );
}

