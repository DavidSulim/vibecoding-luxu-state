'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase/client';

interface Property {
  id: string;
  slug: string;
  title: string;
  location: string;
  price_value: number;
  price_label: string;
  price_suffix?: string | null;
  status: 'FOR SALE' | 'FOR RENT';
  is_featured: boolean;
  beds: number;
  baths: number;
  area: string;
  images: string[];
  tag?: string | null;
  created_at?: string;
  is_active: boolean;
}

export default function AdminPropertiesPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [lastDeletedProperty, setLastDeletedProperty] = useState<Property | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterFeatured, setFilterFeatured] = useState<boolean | null>(null); // null = all, true = featured only

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 10;

  useEffect(() => {
    fetchProperties();
  }, []);

  // Reset page to 1 on filter/search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterFeatured]);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 5000); // 5 seconds to give time for undo
  };

  const fetchProperties = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProperties(data || []);
    } catch (err: any) {
      console.error('Error fetching properties:', err);
      setError(err.message || 'Failed to load properties.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFeatured = async (propertyId: string, currentVal: boolean) => {
    setUpdatingId(propertyId);
    try {
      const newVal = !currentVal;
      const { error } = await (supabase.from('properties') as any)
        .update({ is_featured: newVal })
        .eq('id', propertyId);

      if (error) throw error;

      setProperties(prev =>
        prev.map(p => p.id === propertyId ? { ...p, is_featured: newVal } : p)
      );
      showToast(`Property "${properties.find(p => p.id === propertyId)?.title}" updated to ${newVal ? 'Featured' : 'Standard'}.`);
    } catch (err: any) {
      console.error('Error updating property:', err);
      showToast(err.message || 'Failed to update property status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleToggleActive = async (property: Property) => {
    setUpdatingId(property.id);
    try {
      const newVal = !property.is_active;
      const { error } = await (supabase.from('properties') as any)
        .update({ is_active: newVal })
        .eq('id', property.id);

      if (error) throw error;

      // Update state locally
      setProperties(prev =>
        prev.map(p => p.id === property.id ? { ...p, is_active: newVal } : p)
      );
      
      showToast(`Property "${property.title}" ${newVal ? 'activated' : 'deactivated'}.`);
    } catch (err: any) {
      console.error('Error updating active status:', err);
      showToast(err.message || 'Failed to update property status.', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleEditPlaceholder = (title: string) => {
    showToast(`Edit form for "${title}" is under construction.`, 'success');
  };

  const handleAddPlaceholder = () => {
    showToast(`Create Property wizard is under construction.`, 'success');
  };

  // Filter properties
  const filteredProperties = properties.filter(p => {
    const matchesSearch = 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesFeatured = filterFeatured === null || p.is_featured === filterFeatured;

    return matchesSearch && matchesFeatured;
  });

  const totalFiltered = filteredProperties.length;
  const totalPages = Math.ceil(totalFiltered / PAGE_SIZE) || 1;
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * PAGE_SIZE;
  const paginatedProperties = filteredProperties.slice(startIndex, startIndex + PAGE_SIZE);

  // Dynamic calculations
  const totalListings = properties.length;
  const activeCount = properties.filter(p => p.is_active).length;
  const featuredCount = properties.filter(p => p.is_featured).length;

  return (
    <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-4 px-4 py-3.5 rounded-xl shadow-lg border animate-slide-up bg-white dark:bg-gray-800 ${
          toastMessage.type === 'success'
            ? 'border-emerald-500/20 text-emerald-600 dark:text-emerald-400'
            : 'border-red-500/20 text-red-600 dark:text-red-400'
        }`}>
          <div className="flex items-center gap-2">
            <span className="material-icons text-lg">
              {toastMessage.type === 'success' ? 'check_circle' : 'error'}
            </span>
            <span className="text-sm font-medium">{toastMessage.text}</span>
          </div>
          {lastDeletedProperty && toastMessage.text.includes('deleted') && (
            <button 
              onClick={handleUndoDelete}
              className="px-2.5 py-1 text-xs font-bold bg-mosque text-white rounded-lg hover:bg-[#004d40] transition-all cursor-pointer shadow-sm ml-2 flex items-center gap-1"
            >
              <span className="material-icons text-xs">undo</span>
              Deshacer
            </button>
          )}
        </div>
      )}

      {/* Route Indicator Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-nordic/50 dark:text-gray-500 mb-2">
        <span className="font-medium">Admin Console</span>
        <span className="material-icons text-[14px]">chevron_right</span>
        <span className="text-mosque dark:text-hint-green font-semibold">Properties Management</span>
      </nav>

      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-nordic dark:text-white tracking-tight font-display">My Properties</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your portfolio and track performance.</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setFilterFeatured(prev => prev === null ? true : prev === true ? false : null)}
            className={`bg-white dark:bg-[#152e2a] border border-gray-200 dark:border-mosque/30 text-nordic dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-mosque/10 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm inline-flex items-center gap-2 cursor-pointer ${
              filterFeatured !== null ? 'ring-2 ring-mosque/50 border-mosque' : ''
            }`}
          >
            <span className="material-icons text-base">filter_list</span>
            {filterFeatured === null ? 'Filter: All' : filterFeatured ? 'Filter: Featured' : 'Filter: Standard'}
          </button>
          <Link 
            href="/admin/properties/new"
            className="bg-mosque hover:bg-[#004d40] text-white px-5 py-2.5 rounded-lg text-sm font-medium shadow-md shadow-mosque/20 transition-all transform hover:-translate-y-0.5 inline-flex items-center gap-2 cursor-pointer"
          >
            <span className="material-icons text-base">add</span> Add New Property
          </Link>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-mosque/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Listings</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">
              {loading ? '...' : totalListings}
            </p>
          </div>
          <div className="h-10 w-10 rounded-full bg-mosque/10 flex items-center justify-center text-mosque dark:bg-mosque/20 dark:text-hint-green">
            <span className="material-icons">apartment</span>
          </div>
        </div>
        
        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-mosque/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Active Properties</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">
              {loading ? '...' : activeCount}
            </p>
          </div>
          <div className="h-10 w-10 rounded-full bg-hint-green flex items-center justify-center text-mosque">
            <span className="material-icons">check_circle</span>
          </div>
        </div>

        <div className="bg-white dark:bg-[#152e2a] p-5 rounded-xl border border-mosque/10 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Featured Properties</p>
            <p className="text-2xl font-bold text-nordic dark:text-white mt-1">
              {loading ? '...' : featuredCount}
            </p>
          </div>
          <div className="h-10 w-10 rounded-full bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center text-orange-600 dark:text-orange-400">
            <span className="material-icons">star</span>
          </div>
        </div>
      </div>

      {/* Property Search header */}
      <div className="bg-white dark:bg-[#152e2a] rounded-t-xl border-t border-x border-gray-200 dark:border-mosque/20 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-nordic dark:text-white">Properties Directory</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Toggle featured status and review listings.</p>
        </div>
        <div className="relative max-w-sm w-full">
          <span className="material-icons absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-lg">search</span>
          <input
            type="text"
            placeholder="Search by title or location..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-gray-50 dark:bg-[#1a3833] border border-gray-150 dark:border-mosque/30 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:border-mosque transition-colors placeholder:text-gray-400 dark:placeholder:text-gray-500 dark:text-white"
          />
        </div>
      </div>

      {/* Property List Container */}
      <div className="bg-white dark:bg-[#152e2a] rounded-b-xl shadow-sm border border-gray-200 dark:border-mosque/20 overflow-hidden">
        
        {/* Table Header (hidden on mobile) */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-gray-50/50 dark:bg-mosque/5 border-b border-gray-100 dark:border-mosque/10 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
          <div className="col-span-5">Property Details</div>
          <div className="col-span-2">Price</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-1.5">Featured</div>
          <div className="col-span-1.5 text-right">Actions</div>
        </div>

        {/* Loading State */}
        {loading ? (
          <div className="p-12 text-center text-nordic/60 dark:text-gray-400">
            <div className="animate-spin rounded-full h-8 w-8 border-4 border-mosque border-t-transparent mx-auto mb-3"></div>
            Loading properties...
          </div>
        ) : error ? (
          <div className="p-8 text-center text-red-500">{error}</div>
        ) : filteredProperties.length === 0 ? (
          <div className="p-12 text-center text-gray-400">No properties found matching your search.</div>
        ) : (
          <div className="divide-y divide-gray-100 dark:divide-mosque/10">
            {paginatedProperties.map((property) => {
              const mainImage = property.images && property.images.length > 0 
                ? property.images[0] 
                : 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=800&q=80';
              
              // Calculate a mock monthly rate based on price
              const mockMonthly = Math.round(property.price_value / 250);
              const formattedMonthly = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(mockMonthly);

              return (
                <div 
                  key={property.id} 
                  className="group grid grid-cols-1 md:grid-cols-12 gap-4 px-6 py-5 hover:bg-background-light dark:hover:bg-mosque/5 transition-colors items-center"
                >
                  
                  {/* Property Details */}
                  <div className="col-span-12 md:col-span-5 flex gap-4 items-center">
                    <div className="relative h-20 w-28 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                      <img 
                        alt={property.title} 
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" 
                        src={mainImage}
                      />
                    </div>
                    <div className="overflow-hidden">
                      <h3 className="text-lg font-bold text-nordic dark:text-white group-hover:text-mosque transition-colors cursor-pointer truncate">
                        {property.title}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{property.location}</p>
                      
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-450 dark:text-gray-500">
                        <span className="flex items-center gap-1">
                          <span className="material-icons text-[14px]">bed</span> {property.beds} Beds
                        </span>
                        <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700"></span>
                        <span className="flex items-center gap-1">
                          <span className="material-icons text-[14px]">bathtub</span> {property.baths} Baths
                        </span>
                        <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-gray-700"></span>
                        <span>{property.area}</span>
                      </div>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="col-span-6 md:col-span-2">
                    <div className="text-base font-semibold text-nordic dark:text-gray-250">{property.price_label}</div>
                    <div className="text-xs text-gray-400">Monthly: {formattedMonthly}</div>
                  </div>

                  {/* Status */}
                  <div className="col-span-6 md:col-span-2 flex flex-col gap-1.5 items-start">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${
                      property.status === 'FOR SALE'
                        ? 'bg-hint-green text-mosque border-mosque/10'
                        : 'bg-sky-50 dark:bg-sky-950/20 text-sky-600 dark:text-sky-400 border-sky-100 dark:border-sky-900/30'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${property.status === 'FOR SALE' ? 'bg-mosque' : 'bg-sky-500'}`}></span>
                      {property.status === 'FOR SALE' ? 'For Sale' : 'For Rent'}
                    </span>
                    {!property.is_active && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-red-100 text-red-750 dark:bg-red-950/40 dark:text-red-300 border border-red-200 dark:border-red-900/30 uppercase tracking-wider">
                        Inactive
                      </span>
                    )}
                  </div>

                  {/* Featured Status (Custom addition to table matching original admin page functionality) */}
                  <div className="col-span-6 md:col-span-1.5">
                    <button
                      onClick={() => handleToggleFeatured(property.id, property.is_featured)}
                      disabled={updatingId === property.id}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                        property.is_featured 
                          ? 'bg-orange-500/10 hover:bg-orange-500/20 text-orange-600 dark:text-orange-400' 
                          : 'bg-gray-100 dark:bg-[#1a3833] hover:bg-gray-200 text-gray-500 hover:text-gray-700 dark:hover:text-white'
                      } disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      <span className="material-icons text-sm">
                        {property.is_featured ? 'star' : 'star_border'}
                      </span>
                      {property.is_featured ? 'Featured' : 'Standard'}
                    </button>
                  </div>

                  {/* Actions */}
                  <div className="col-span-6 md:col-span-1.5 flex items-center justify-end gap-2">
                    <Link
                      href={`/properties/${property.slug}`}
                      className="p-2 rounded-lg text-gray-455 hover:text-mosque hover:bg-hint-green/30 transition-all cursor-pointer"
                      title="View Property Page"
                    >
                      <span className="material-icons text-xl">visibility</span>
                    </Link>
                    <Link 
                      href={`/admin/properties/edit/${property.id}`}
                      className="p-2 rounded-lg text-gray-455 hover:text-mosque hover:bg-hint-green/30 transition-all cursor-pointer inline-flex items-center justify-center" 
                      title="Edit Property"
                    >
                      <span className="material-icons text-xl">edit</span>
                    </Link>
                    <button 
                      onClick={() => handleToggleActive(property)}
                      disabled={updatingId === property.id}
                      className={`p-2 rounded-lg transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        property.is_active 
                          ? 'text-gray-455 hover:text-red-655 hover:bg-red-50 dark:hover:bg-red-900/20' 
                          : 'text-gray-455 hover:text-emerald-650 hover:bg-emerald-50 dark:hover:bg-emerald-950/20'
                      }`} 
                      title={property.is_active ? "Deactivate Property" : "Activate Property"}
                    >
                      <span className="material-icons text-xl">
                        {updatingId === property.id ? 'sync' : property.is_active ? 'block' : 'check_circle'}
                      </span>
                    </button>
                  </div>

                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Footer */}
        <div className="px-6 py-4 border-t border-gray-100 dark:border-mosque/20 flex items-center justify-between bg-gray-50/50 dark:bg-mosque/5">
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Showing <span className="font-medium text-nordic dark:text-white">{totalFiltered === 0 ? 0 : startIndex + 1}</span> to <span className="font-medium text-nordic dark:text-white">{Math.min(startIndex + PAGE_SIZE, totalFiltered)}</span> of <span className="font-medium text-nordic dark:text-white">{totalFiltered}</span> results
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={safeCurrentPage === 1}
              className="px-3 py-1 text-sm border border-gray-200 dark:border-mosque/30 rounded-md text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-mosque/20 disabled:opacity-50 cursor-pointer"
            >
              Previous
            </button>
            <button 
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={safeCurrentPage === totalPages}
              className="px-3 py-1 text-sm border border-gray-200 dark:border-mosque/30 rounded-md text-gray-600 dark:text-gray-300 hover:bg-white dark:hover:bg-mosque/20 disabled:opacity-50 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="mt-8 pt-6 border-t border-gray-200 dark:border-mosque/20">
        <p className="text-center text-sm text-gray-400 dark:text-gray-500">© 2026 LuxeEstate Property Management. All rights reserved.</p>
      </footer>
    </main>
  );
}
