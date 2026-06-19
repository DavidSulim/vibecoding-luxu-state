'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';
import { mapProperty, Property } from '@/lib/supabase/types';
import { useFavorites } from '@/lib/favorites/context';
import { useLanguage } from '@/lib/i18n/context';
import PropertyCard from '@/components/ui/PropertyCard';

export default function SavedHomesClient() {
  const { t } = useLanguage();
  const { favorites } = useFavorites();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSavedProperties = async () => {
      if (!favorites || favorites.length === 0) {
        setProperties([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('properties')
          .select('*')
          .in('id', favorites)
          .eq('is_active', true);

        if (error) throw error;

        const mapped = (data || []).map(mapProperty);
        
        // Keep order in which they were saved if possible
        const ordered = favorites
          .map(favId => mapped.find(p => p.id === favId))
          .filter((p): p is Property => p !== undefined);

        setProperties(ordered.length > 0 ? ordered : mapped);
      } catch (err) {
        console.error('Error fetching saved properties:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedProperties();
  }, [favorites]);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20 min-h-[calc(100vh-80px)]">
      <div className="mb-8">
        <h1 className="text-3xl font-light text-nordic-dark tracking-tight">
          {t('savedHomesPage.title')}
        </h1>
        {properties.length > 0 && !loading && (
          <p className="text-nordic-muted text-sm mt-1">
            {properties.length === 1 
              ? t('newInMarket.propertiesAvailable', { total: 1 }).replace('properties available', 'property available').replace('propiedades disponibles', 'propiedad disponible') 
              : t('newInMarket.propertiesAvailable', { total: properties.length })}
          </p>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, idx) => (
            <div key={idx} className="bg-white rounded-xl overflow-hidden shadow-card border border-nordic-dark/5 animate-pulse">
              <div className="aspect-[4/3] bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-6 bg-gray-200 rounded w-1/3" />
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-px bg-gray-100 my-4" />
                <div className="flex justify-between">
                  <div className="h-3 bg-gray-200 rounded w-1/5" />
                  <div className="h-3 bg-gray-200 rounded w-1/5" />
                  <div className="h-3 bg-gray-200 rounded w-1/5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-white/50 backdrop-blur-md border border-nordic-dark/10 rounded-2xl max-w-2xl mx-auto mt-8 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-mosque/5 text-mosque/80 flex items-center justify-center mb-6">
            <span className="material-icons text-3xl">favorite_border</span>
          </div>
          <h2 className="text-xl font-medium text-nordic-dark">
            {t('savedHomesPage.emptyStateTitle')}
          </h2>
          <p className="text-nordic-muted text-sm mt-2 max-w-md">
            {t('savedHomesPage.emptyStateSubtitle')}
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-2 px-6 py-3 bg-mosque hover:bg-primary-hover text-white font-medium rounded-lg transition-all shadow-md shadow-mosque/10 cursor-pointer"
          >
            <span className="material-icons text-sm">explore</span>
            {t('savedHomesPage.exploreButton')}
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {properties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </main>
  );
}
