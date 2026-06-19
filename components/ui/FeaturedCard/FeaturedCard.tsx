'use client';

import Link from 'next/link';
import { Property } from '@/lib/supabase/types';
import { useLanguage } from '@/lib/i18n/context';
import { useFavorites } from '@/lib/favorites/context';

export default function FeaturedCard({ property }: { property: Property }) {
  const { t } = useLanguage();
  const { isFavorite, toggleFavorite } = useFavorites();
  
  const saved = isFavorite(property.id);

  return (
    <Link href={`/properties/${property.slug}`} className="block h-full">
      <div className="group relative rounded-xl overflow-hidden shadow-soft bg-hint-of-green cursor-pointer h-full">
        <div className="aspect-[4/3] w-full overflow-hidden relative">
          <img
            alt={property.title}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            src={property.images?.[0] || ''}
          />

          {/* Top-left badges row */}
          <div className="absolute top-4 left-4 flex items-center gap-2">
            {/* Featured badge — only shown when isFeatured = true */}
            {property.isFeatured && (
              <div className="flex items-center gap-1 bg-amber-400/95 backdrop-blur-sm px-3 py-1 rounded-full shadow-lg">
                <span className="material-icons text-amber-900 text-xs">star</span>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-900">{t('tags.Featured')}</span>
              </div>
            )}

            {/* Tag badge (Exclusive, New Arrival, etc.) */}
            {property.tag && (
              <div className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider text-nordic-dark">
                {t(`tags.${property.tag}`)}
              </div>
            )}
          </div>

          {/* Status pill — FOR SALE / FOR RENT */}
          <div className={`absolute bottom-4 left-4 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider backdrop-blur-sm ${
            property.status === 'FOR RENT'
              ? 'bg-blue-500/90 text-white'
              : 'bg-mosque/90 text-white'
          }`}>
            {t(`status.${property.status}`)}
          </div>

          {/* Wishlist button */}
          <button 
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-nordic-dark hover:bg-mosque hover:text-white transition-all z-10" 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(property.id);
            }}
          >
            <span className={`material-icons text-xl ${saved ? 'text-rose-500' : ''}`}>
              {saved ? 'favorite' : 'favorite_border'}
            </span>
          </button>

          <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>
        </div>

        <div className="p-6 relative">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="text-xl font-medium text-nordic-dark group-hover:text-mosque transition-colors">{property.title}</h3>
              <p className="text-nordic-muted text-sm flex items-center gap-1 mt-1">
                <span className="material-icons text-sm">place</span> {property.location}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xl font-semibold text-mosque">{property.priceLabel}</span>
              {property.priceSuffix && (
                <span className="text-nordic-muted text-sm block">{t(`status.${property.priceSuffix}`)}</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-6 mt-6 pt-6 border-t border-nordic-dark/5">
            <div className="flex items-center gap-2 text-nordic-muted text-sm">
              <span className="material-icons text-lg">king_bed</span> {t(property.beds === 1 ? 'propertyCard.beds' : 'propertyCard.beds_plural', { count: property.beds })}
            </div>
            <div className="flex items-center gap-2 text-nordic-muted text-sm">
              <span className="material-icons text-lg">bathtub</span> {t(property.baths === 1 ? 'propertyCard.baths' : 'propertyCard.baths_plural', { count: property.baths })}
            </div>
            <div className="flex items-center gap-2 text-nordic-muted text-sm">
              <span className="material-icons text-lg">square_foot</span> {property.area}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}


