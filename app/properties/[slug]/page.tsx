import { notFound } from 'next/navigation';
import dynamic from 'next/dynamic';
import { getPropertyBySlug } from '@/lib/supabase/queries';
import Navbar from '@/components/layout/Navbar';
import PropertyGallery from '@/components/ui/PropertyGallery';
import MapClient from '@/components/ui/MapClient';
import { getTranslationsServer } from '@/lib/i18n/server';

interface PropertyPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PropertyPage({ params }: PropertyPageProps) {
  const { t } = await getTranslationsServer();
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) {
    notFound();
  }

  // Parse price correctly based on the stored data.
  const formattedPrice = property.priceLabel;

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          {/* Left Column - Gallery */}
          <div className="lg:col-span-8">
            <PropertyGallery 
              images={property.images} 
              title={property.title} 
              isFeatured={property.isFeatured} 
            />
          </div>

          {/* Right Column - Sticky Info & Map */}
          <div className="lg:col-span-4 relative">
            <div className="sticky top-28 space-y-6">
              {/* Pricing and Action Card */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-mosque/5">
                <div className="mb-4">
                  <h1 className="text-4xl font-display font-light text-nordic mb-2">{formattedPrice}</h1>
                  <p className="text-nordic/60 font-medium flex items-center gap-1">
                    <span className="material-icons text-mosque text-sm">location_on</span>
                    {property.location}
                  </p>
                </div>

                <div className="h-px bg-slate-100 my-6"></div>

                {/* Agent Info Mock */}
                <div className="flex items-center gap-4 mb-6">
                  <img
                    alt="Sarah Jenkins"
                    className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuD4TxUmdQRb2VMjuaNxLEwLorv_dgHzoET2_wL5toSvew6nhtziaR3DX-U69DBN7J74yO6oKokpw8tqEFutJf13MeXghCy7FwZuAxnoJel6FYcKeCRUVinpZtrNnkZvXd-MY5_2MAtRD7JP5BieHixfCaeAPW04jm-y-nvF3HIrwcZ_HRDk_MrNP5WiPV3u9zNrEgM-SQoWGh4xLVSV444aZAbVl03mjjsW5WBpIeodCyqJxprTDp6Q157D06VxcdUSCf-l9UKQT-w"
                  />
                  <div>
                    <h3 className="font-semibold text-nordic">Sarah Jenkins</h3>
                    <div className="flex items-center gap-1 text-xs text-mosque font-medium">
                      <span className="material-icons text-[14px]">star</span>
                      <span>{t('propertyDetails.topRatedAgent')}</span>
                    </div>
                  </div>
                  <div className="ml-auto flex gap-2">
                    <button className="p-2 rounded-full bg-mosque/10 text-mosque hover:bg-mosque hover:text-white transition-colors">
                      <span className="material-icons text-sm">chat</span>
                    </button>
                    <button className="p-2 rounded-full bg-mosque/10 text-mosque hover:bg-mosque hover:text-white transition-colors">
                      <span className="material-icons text-sm">call</span>
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <button className="w-full bg-mosque hover:bg-primary-hover text-white py-4 px-6 rounded-lg font-medium transition-all shadow-lg shadow-mosque/20 flex items-center justify-center gap-2 group">
                    <span className="material-icons text-xl group-hover:scale-110 transition-transform">calendar_today</span>
                    {t('propertyDetails.scheduleVisit')}
                  </button>
                  <button className="w-full bg-transparent border border-nordic/10 hover:border-mosque text-nordic/80 hover:text-mosque py-4 px-6 rounded-lg font-medium transition-all flex items-center justify-center gap-2">
                    <span className="material-icons text-xl">mail_outline</span>
                    {t('propertyDetails.contactAgent')}
                  </button>
                </div>
              </div>

              {/* Map Card */}
              <div className="bg-white p-2 rounded-xl shadow-sm border border-mosque/5 relative">
                <MapClient 
                  locationTitle={property.title} 
                  lat={property.latitude !== null ? property.latitude : undefined}
                  lng={property.longitude !== null ? property.longitude : undefined}
                />
              </div>
            </div>
          </div>

          {/* Left Column - Details Content */}
          <div className="lg:col-span-8 lg:row-start-2 -mt-8 space-y-8">
            {/* Property Features */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-mosque/5">
              <h2 className="text-lg font-semibold mb-6 text-nordic">{t('propertyDetails.propertyFeatures')}</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                  <span className="material-icons text-mosque text-2xl mb-2">square_foot</span>
                  <span className="text-xl font-bold text-nordic">{property.area.replace('m²', '')}</span>
                  <span className="text-xs uppercase tracking-wider text-nordic/50">{t('propertyDetails.squareMeters')}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                  <span className="material-icons text-mosque text-2xl mb-2">bed</span>
                  <span className="text-xl font-bold text-nordic">{property.beds}</span>
                  <span className="text-xs uppercase tracking-wider text-nordic/50">{t('propertyDetails.bedrooms')}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                  <span className="material-icons text-mosque text-2xl mb-2">shower</span>
                  <span className="text-xl font-bold text-nordic">{property.baths}</span>
                  <span className="text-xs uppercase tracking-wider text-nordic/50">{t('propertyDetails.bathrooms')}</span>
                </div>
                <div className="flex flex-col items-center justify-center p-4 bg-mosque/5 rounded-lg border border-mosque/10">
                  <span className="material-icons text-mosque text-2xl mb-2">directions_car</span>
                  <span className="text-xl font-bold text-nordic">2</span>
                  <span className="text-xs uppercase tracking-wider text-nordic/50">{t('propertyDetails.garage')}</span>
                </div>
              </div>
            </div>

            {/* About this home */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-mosque/5">
              <h2 className="text-lg font-semibold mb-4 text-nordic">{t('propertyDetails.aboutThisHome')}</h2>
              <div className="prose prose-slate max-w-none text-nordic/70 leading-relaxed">
                <p className="mb-4">
                  {property.title} {t('propertyDetails.in')} {property.location}. {t('propertyDetails.descriptionPart1')}
                </p>
                <p>
                  {t('propertyDetails.descriptionPart2')}
                </p>
              </div>
              <button className="mt-4 text-mosque font-semibold text-sm flex items-center gap-1 hover:gap-2 transition-all">
                {t('propertyDetails.readMore')}
                <span className="material-icons text-sm">arrow_forward</span>
              </button>
            </div>

            {/* Amenities */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-mosque/5">
              <h2 className="text-lg font-semibold mb-6 text-nordic">{t('propertyDetails.amenities')}</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
                {['Smart Home System', 'Swimming Pool', 'Central Heating & Cooling', 'Electric Vehicle Charging', 'Private Gym', 'Wine Cellar'].map((amenity, idx) => (
                  <div key={idx} className="flex items-center gap-3 text-nordic/70">
                    <span className="material-icons text-mosque/60 text-sm">check_circle</span>
                    <span>{t(`amenities.${amenity}`)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Estimated Payment */}
            <div className="bg-mosque/5 p-6 rounded-xl border border-mosque/10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white rounded-full text-mosque shadow-sm">
                  <span className="material-icons">calculate</span>
                </div>
                <div>
                  <h3 className="font-semibold text-nordic">{t('propertyDetails.estimatedPayment')}</h3>
                  {(() => {
                    const startingParts = t('propertyDetails.startingFrom').split('{price}');
                    return (
                      <p className="text-sm text-nordic/60">
                        {startingParts[0]}
                        <strong className="text-mosque">$5,430</strong>
                        {startingParts[1] || ''}
                      </p>
                    );
                  })()}
                </div>
              </div>
              <button className="whitespace-nowrap px-4 py-2 bg-white border border-nordic/10 rounded-lg text-sm font-semibold hover:border-mosque transition-colors text-nordic">
                {t('propertyDetails.calculateMortgage')}
              </button>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
