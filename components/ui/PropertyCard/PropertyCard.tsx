'use client';

import Link from 'next/link';
import { Property } from '@/lib/supabase/types';
import { useLanguage } from '@/lib/i18n/context';
import { useFavorites } from '@/lib/favorites/context';

export default function PropertyCard({ property }: { property: Property }) {
  const { t } = useLanguage();
  const { isFavorite, toggleFavorite } = useFavorites();
  
  const saved = isFavorite(property.id);

  return (
    <Link href={`/properties/${property.slug}`} className="block h-full">
      <article className="bg-white rounded-xl overflow-hidden shadow-card hover:shadow-soft transition-all duration-300 group cursor-pointer h-full flex flex-col">
        <div className="relative aspect-[4/3] overflow-hidden">
          <img 
            alt={property.title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
            src={property.images?.[0] || ''} 
          />
          <button 
            className="absolute top-3 right-3 p-2 bg-white/90 rounded-full hover:bg-mosque hover:text-white transition-colors text-nordic-dark flex items-center justify-center z-10" 
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFavorite(property.id);
            }}
          >
            <span className={`material-icons text-lg ${saved ? 'text-rose-500' : ''}`}>
              {saved ? 'favorite' : 'favorite_border'}
            </span>
          </button>
          <div className={`absolute bottom-3 left-3 ${property.status === 'FOR RENT' ? 'bg-mosque/90' : 'bg-nordic-dark/90'} text-white text-xs font-bold px-2 py-1 rounded`}>
            {t(`status.${property.status}`)}
          </div>
        </div>
        <div className="p-4 flex flex-col flex-grow">
          <div className="flex justify-between items-baseline mb-2">
            <h3 className="font-bold text-lg text-nordic-dark">
              {property.priceLabel}{property.priceSuffix && <span className="text-sm font-normal text-nordic-muted">{t(`status.${property.priceSuffix}`)}</span>}
            </h3>
          </div>
          <h4 className="text-nordic-dark font-medium truncate mb-1">{property.title}</h4>
          <p className="text-nordic-muted text-xs mb-4">{property.location}</p>
          <div className="mt-auto flex items-center justify-between pt-3 border-t border-gray-100">
            <div className="flex items-center gap-1 text-nordic-muted text-xs">
              <span className="material-icons text-sm text-mosque/80">king_bed</span> {t(property.beds === 1 ? 'propertyCard.beds' : 'propertyCard.beds_plural', { count: property.beds })}
            </div>
            <div className="flex items-center gap-1 text-nordic-muted text-xs">
              <span className="material-icons text-sm text-mosque/80">bathtub</span> {t(property.baths === 1 ? 'propertyCard.baths' : 'propertyCard.baths_plural', { count: property.baths })}
            </div>
            <div className="flex items-center gap-1 text-nordic-muted text-xs">
              <span className="material-icons text-sm text-mosque/80">square_foot</span> {property.area}
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}

