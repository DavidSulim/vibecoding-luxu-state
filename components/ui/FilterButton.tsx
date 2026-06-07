'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function FilterButton() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isOpen, setIsOpen] = useState(false);
  
  const [minPrice, setMinPrice] = useState(searchParams.get('min_price') || '1200000');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('max_price') || '4500000');
  const [beds, setBeds] = useState(Number(searchParams.get('beds') || '3'));
  const [baths, setBaths] = useState(Number(searchParams.get('baths') || '2'));
  const [type, setType] = useState(searchParams.get('type') || 'Any Type');
  const [location, setLocation] = useState(searchParams.get('q') || 'San Francisco, CA');

  const applyFilters = () => {
    const params = new URLSearchParams(searchParams.toString());
    
    if (minPrice) params.set('min_price', minPrice.replace(/,/g, ''));
    if (maxPrice) params.set('max_price', maxPrice.replace(/,/g, ''));
    
    params.set('beds', beds.toString());
    params.set('baths', baths.toString());
    
    if (type && type !== 'Any Type' && type !== 'All') {
      params.set('type', type);
    } else {
      params.delete('type');
    }
    
    if (location && location !== 'San Francisco, CA') {
      params.set('q', location);
    } else if (location === '') {
      params.delete('q');
    }

    params.delete('page');
    setIsOpen(false);
    router.push(`/?${params.toString()}`);
  };

  const clearFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    setBeds(1);
    setBaths(1);
    setType('Any Type');
    setLocation('');
    
    const params = new URLSearchParams();
    router.push(`/?${params.toString()}`);
    setIsOpen(false);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="whitespace-nowrap flex items-center gap-1 px-4 py-2 rounded-full text-nordic-dark font-medium text-sm hover:bg-black/5 transition-colors cursor-pointer"
      >
        <span className="material-icons text-base">tune</span> Filters
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 text-gray-800">
          <div
            className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity"
            onClick={() => setIsOpen(false)}
          ></div>

          <main className="relative z-20 w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Header */}
            <header className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-white sticky top-0 z-30">
              <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Filters</h1>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-500 cursor-pointer"
              >
                <span className="material-icons">close</span>
              </button>
            </header>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto hide-scroll p-8 space-y-10">
              {/* Section 1: Location */}
              <section>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Location
                </label>
                <div className="relative group">
                  <span className="material-icons absolute left-4 top-3.5 text-gray-400 group-focus-within:text-mosque transition-colors">
                    location_on
                  </span>
                  <input
                    className="w-full pl-12 pr-4 py-3 bg-background-light border-0 rounded-lg text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-mosque focus:bg-white transition-all shadow-sm outline-none"
                    placeholder="City, neighborhood, or address"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
              </section>

              {/* Section 2: Price Range */}
              <section>
                <div className="flex justify-between items-end mb-4">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Price Range
                  </label>
                  <span className="text-sm font-medium text-mosque">Any</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-background-light p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                    <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">Min Price</label>
                    <div className="flex items-center">
                      <span className="text-gray-400 mr-1">$</span>
                      <input
                        className="w-full bg-transparent border-0 p-0 text-gray-900 font-medium focus:ring-0 text-sm outline-none"
                        type="text"
                        value={minPrice}
                        onChange={(e) => setMinPrice(e.target.value)}
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <div className="bg-background-light p-3 rounded-lg border border-transparent focus-within:border-mosque/30 transition-colors">
                    <label className="block text-[10px] text-gray-500 uppercase font-medium mb-1">Max Price</label>
                    <div className="flex items-center">
                      <span className="text-gray-400 mr-1">$</span>
                      <input
                        className="w-full bg-transparent border-0 p-0 text-gray-900 font-medium focus:ring-0 text-sm outline-none"
                        type="text"
                        value={maxPrice}
                        onChange={(e) => setMaxPrice(e.target.value)}
                        placeholder="Any"
                      />
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 3: Property Details */}
              <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Property Type
                  </label>
                  <div className="relative">
                    <select 
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full bg-background-light border-0 rounded-lg py-3 pl-4 pr-10 text-gray-900 appearance-none focus:ring-2 focus:ring-mosque cursor-pointer outline-none"
                    >
                      <option>Any Type</option>
                      <option>House</option>
                      <option>Apartment</option>
                      <option>Condo</option>
                      <option>Townhouse</option>
                      <option>Villa</option>
                      <option>Penthouse</option>
                    </select>
                    <span className="material-icons absolute right-3 top-3 text-gray-400 pointer-events-none">
                      expand_more
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">Bedrooms</span>
                    <div className="flex items-center space-x-3 bg-background-light rounded-full p-1">
                      <button 
                        onClick={() => setBeds(Math.max(1, beds - 1))}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque transition-colors cursor-pointer"
                      >
                        <span className="material-icons text-base">remove</span>
                      </button>
                      <span className="text-sm font-semibold w-4 text-center">{beds}+</span>
                      <button 
                        onClick={() => setBeds(beds + 1)}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors cursor-pointer"
                      >
                        <span className="material-icons text-base">add</span>
                      </button>
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium text-gray-900">Bathrooms</span>
                    <div className="flex items-center space-x-3 bg-background-light rounded-full p-1">
                      <button 
                        onClick={() => setBaths(Math.max(1, baths - 1))}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-gray-500 hover:text-mosque transition-colors cursor-pointer"
                      >
                        <span className="material-icons text-base">remove</span>
                      </button>
                      <span className="text-sm font-semibold w-4 text-center">{baths}+</span>
                      <button 
                        onClick={() => setBaths(baths + 1)}
                        className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center text-mosque hover:bg-mosque hover:text-white transition-colors cursor-pointer"
                      >
                        <span className="material-icons text-base">add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 4: Amenities */}
              <section>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
                  Amenities &amp; Features
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  <label className="cursor-pointer group relative">
                    <input defaultChecked className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-mosque bg-mosque/5 text-mosque font-medium text-sm flex items-center justify-center gap-2 transition-all peer-checked:bg-mosque/10 peer-checked:border-mosque hover:bg-mosque/10">
                      <span className="material-icons text-lg">pool</span>
                      Swimming Pool
                    </div>
                    <div className="absolute top-2 right-2 w-2 h-2 bg-mosque rounded-full opacity-100 transition-opacity"></div>
                  </label>
                  <label className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-600 text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-gray-400 group-hover:text-gray-500 peer-checked:text-mosque">
                        fitness_center
                      </span>
                      Gym
                    </div>
                  </label>
                  <label className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-600 text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-gray-400 group-hover:text-gray-500 peer-checked:text-mosque">
                        local_parking
                      </span>
                      Parking
                    </div>
                  </label>
                  <label className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-600 text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-gray-400 group-hover:text-gray-500 peer-checked:text-mosque">
                        ac_unit
                      </span>
                      Air Conditioning
                    </div>
                  </label>
                  <label className="cursor-pointer group">
                    <input defaultChecked className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-mosque bg-mosque/5 text-mosque font-medium text-sm flex items-center justify-center gap-2 transition-all peer-checked:bg-mosque/10 peer-checked:border-mosque hover:bg-mosque/10">
                      <span className="material-icons text-lg">wifi</span>
                      High-speed Wifi
                    </div>
                    <div className="absolute top-2 right-2 w-2 h-2 bg-mosque rounded-full opacity-100 transition-opacity"></div>
                  </label>
                  <label className="cursor-pointer group">
                    <input className="peer sr-only" type="checkbox" />
                    <div className="h-full px-4 py-3 rounded-lg border border-gray-200 bg-white text-gray-600 text-sm flex items-center justify-center gap-2 transition-all hover:border-gray-300 peer-checked:border-mosque peer-checked:bg-mosque/5 peer-checked:text-mosque">
                      <span className="material-icons text-lg text-gray-400 group-hover:text-gray-500 peer-checked:text-mosque">
                        deck
                      </span>
                      Patio / Terrace
                    </div>
                  </label>
                </div>
              </section>
            </div>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-100 px-8 py-6 sticky bottom-0 z-30 flex items-center justify-between">
              <button 
                onClick={clearFilters}
                className="text-sm font-medium text-gray-500 hover:text-gray-900 transition-colors underline decoration-gray-300 underline-offset-4 cursor-pointer"
              >
                Clear all filters
              </button>
              <button
                onClick={applyFilters}
                className="bg-mosque hover:bg-mosque/90 text-white px-8 py-3 rounded-lg font-medium shadow-lg shadow-mosque/30 transition-all hover:shadow-mosque/40 flex items-center gap-2 transform active:scale-95 cursor-pointer"
              >
                Show Results
                <span className="material-icons text-sm">arrow_forward</span>
              </button>
            </footer>
          </main>
        </div>
      )}
    </>
  );
}
