import Link from 'next/link';
import Navbar from '@/components/layout/Navbar';
import FeaturedCard from '@/components/ui/FeaturedCard';
import PropertyCard from '@/components/ui/PropertyCard';
import Pagination from '@/components/ui/Pagination';
import SearchHero from '@/components/ui/SearchHero';
import { getFeaturedProperties, getNewProperties, PAGE_SIZE } from '@/lib/supabase/queries';
import { getTranslationsServer } from '@/lib/i18n/server';

// Esta página es un React Server Component (RSC).
// Next.js lee `searchParams` en el servidor, llama a Supabase con .range()
// y renderiza el HTML completo sin JavaScript del cliente para la paginación.

interface HomePageProps {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}

export default async function Home({ searchParams }: HomePageProps) {
  const { t } = await getTranslationsServer();
  
  const params = await searchParams;
  const currentPage = Math.max(1, Number(params?.page ?? 1));
  const currentStatus = params?.status || 'All';

  const hasFiltersActive = !!(
    params?.q ||
    params?.type ||
    params?.min_price ||
    params?.max_price ||
    (params?.beds && params.beds !== '1') ||
    (params?.baths && params.baths !== '1') ||
    params?.status
  );

  // Ambas queries se ejecutan en paralelo en el servidor
  const [featuredProperties, { properties: newProperties, total }] = await Promise.all([
    hasFiltersActive ? Promise.resolve([]) : getFeaturedProperties(),
    getNewProperties({
      page: currentPage,
      size: PAGE_SIZE,
      query: params?.q,
      type: params?.type,
      minPrice: params?.min_price ? Number(params.min_price) : undefined,
      maxPrice: params?.max_price ? Number(params.max_price) : undefined,
      beds: params?.beds ? Number(params.beds) : undefined,
      baths: params?.baths ? Number(params.baths) : undefined,
      status: params?.status,
    }),
  ]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const titleText = t('hero.findSanctuary');
  const titleParts = titleText.split('{sanctuary}');

  // Helper to build queries
  const createQueryString = (name: string, value: string | null) => {
    const searchParams = new URLSearchParams();
    
    // Copy existing search params except page
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && key !== 'page') {
        searchParams.set(key, val);
      }
    });
    
    if (value === null) {
      searchParams.delete(name);
    } else {
      searchParams.set(name, value);
    }
    
    const query = searchParams.toString();
    return query ? `?${query}` : '/';
  };

  return (
    <>
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        {/* Hero + Search */}
        <section className="py-12 md:py-16">
          <div className="max-w-3xl mx-auto text-center space-y-8">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-light text-nordic-dark leading-tight">
              {titleParts[0]}
              <span className="relative inline-block">
                <span className="relative z-10 font-medium">{t('hero.sanctuary')}</span>
                <span className="absolute bottom-2 left-0 w-full h-3 bg-mosque/20 -rotate-1 z-0"></span>
              </span>
              {titleParts[1] || ''}.
            </h1>
            <SearchHero />
          </div>
        </section>

        {/* Featured Collections */}
        {!hasFiltersActive && featuredProperties.length > 0 && (
          <section className="mb-16">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl font-light text-nordic-dark">{t('featuredCollections.title')}</h2>
                <p className="text-nordic-muted mt-1 text-sm">{t('featuredCollections.subtitle')}</p>
              </div>
              <a className="hidden sm:flex items-center gap-1 text-sm font-medium text-mosque hover:opacity-70 transition-opacity" href="#">
                {t('featuredCollections.viewAll')} <span className="material-icons text-sm">arrow_forward</span>
              </a>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {featuredProperties.map((property) => (
                <FeaturedCard key={property.id} property={property} />
              ))}
            </div>
          </section>
        )}

        {/* New in Market con paginación */}
        <section>
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-light text-nordic-dark">{t('newInMarket.title')}</h2>
              <p className="text-nordic-muted mt-1 text-sm">
                {t('newInMarket.propertiesAvailable', { total })}
              </p>
            </div>
            <div className="hidden md:flex bg-white p-1 rounded-lg border border-nordic-dark/5 shadow-xs">
              <Link 
                href={createQueryString('status', null)}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
                  currentStatus === 'All'
                    ? 'bg-nordic-dark text-white shadow-sm'
                    : 'text-nordic-muted hover:text-nordic-dark'
                }`}
              >
                {t('newInMarket.all')}
              </Link>
              <Link 
                href={createQueryString('status', 'Buy')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
                  currentStatus === 'Buy'
                    ? 'bg-nordic-dark text-white shadow-sm'
                    : 'text-nordic-muted hover:text-nordic-dark'
                }`}
              >
                {t('newInMarket.buy')}
              </Link>
              <Link 
                href={createQueryString('status', 'Rent')}
                className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
                  currentStatus === 'Rent'
                    ? 'bg-nordic-dark text-white shadow-sm'
                    : 'text-nordic-muted hover:text-nordic-dark'
                }`}
              >
                {t('newInMarket.rent')}
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {newProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>

          {/* Paginación server-side — renderizada en el servidor, navegación via URL */}
          <Pagination currentPage={currentPage} totalPages={totalPages} />
        </section>
      </main>
    </>
  );
}

