'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import MapClient from '@/components/ui/MapClient';

interface Property {
  id?: string;
  slug?: string;
  title: string;
  location: string;
  price_value: number;
  price_label: string;
  price_suffix?: string | null;
  beds: number;
  baths: number;
  area: string;
  images: string[];
  status: 'FOR SALE' | 'FOR RENT';
  is_featured: boolean;
  tag: string | null;
  latitude?: number | null;
  longitude?: number | null;
  is_active?: boolean;
}

interface PropertyFormProps {
  initialData?: Property;
  onSave: (data: Partial<Property>) => Promise<void>;
  isSaving: boolean;
  titleLabel: string;
}

export default function PropertyForm({
  initialData,
  onSave,
  isSaving,
  titleLabel,
}: PropertyFormProps) {
  const router = useRouter();
  
  // Database fields states
  const [title, setTitle] = useState('');
  const [priceValue, setPriceValue] = useState<number>(0);
  const [status, setStatus] = useState<'FOR SALE' | 'FOR RENT'>('FOR SALE');
  const [location, setLocation] = useState('');
  const [beds, setBeds] = useState(3);
  const [baths, setBaths] = useState(2);
  const [areaVal, setAreaVal] = useState<number>(0);
  const [isFeatured, setIsFeatured] = useState(false);
  const [tag, setTag] = useState<string | null>(null);
  const [images, setImages] = useState<string[]>([]);
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [isActive, setIsActive] = useState(true);
  
  // UI Only States (For design parity)
  const [propertyType, setPropertyType] = useState('apartment');
  const [description, setDescription] = useState('');
  const [yearBuilt, setYearBuilt] = useState<number>(2024);
  const [parking, setParking] = useState(1);
  const [amenities, setAmenities] = useState<Record<string, boolean>>({
    'Swimming Pool': false,
    'Garden': true,
    'Air Conditioning': false,
    'Smart Home': false,
  });

  // Upload state
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Load initialData when editing
  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setPriceValue(Number(initialData.price_value) || 0);
      setStatus(initialData.status || 'FOR SALE');
      setLocation(initialData.location || '');
      setBeds(initialData.beds || 1);
      setBaths(initialData.baths || 1);
      
      // Parse area (e.g. "2406 sq ft" or "250m²" -> 2406 or 250)
      const parsedArea = parseInt(initialData.area) || 0;
      setAreaVal(parsedArea);
      
      setIsFeatured(!!initialData.is_featured);
      setTag(initialData.tag || null);
      setImages(initialData.images || []);
      setLatitude(initialData.latitude !== undefined && initialData.latitude !== null ? String(initialData.latitude) : '');
      setLongitude(initialData.longitude !== undefined && initialData.longitude !== null ? String(initialData.longitude) : '');
      setIsActive(initialData.is_active !== undefined ? !!initialData.is_active : true);
    }
  }, [initialData]);

  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadError(null);

    try {
      const uploadedUrls: string[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        // Validation: 5MB size limit
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`File ${file.name} is larger than 5MB limit.`);
        }

        const fileExt = file.name.split('.').pop();
        const randId = Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
        const fileName = `${randId}.${fileExt}`;
        const filePath = `property-images/${fileName}`;

        // Upload to supabase bucket 'properties'
        const { data, error: uploadErr } = await supabase.storage
          .from('properties')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadErr) throw uploadErr;

        // Get public URL
        const { data: { publicUrl } } = supabase.storage
          .from('properties')
          .getPublicUrl(filePath);

        uploadedUrls.push(publicUrl);
      }

      setImages(prev => [...prev, ...uploadedUrls]);
      showToast(`${files.length} images uploaded successfully.`);
    } catch (err: any) {
      console.error('Error uploading image:', err);
      setUploadError(err.message || 'Failed to upload images.');
      showToast(err.message || 'Image upload failed.', 'error');
    } finally {
      setUploading(false);
      // Clear input
      e.target.value = '';
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages(prev => prev.filter((_, idx) => idx !== indexToRemove));
    showToast('Image removed from listing.');
  };

  const handleSetMainImage = (index: number) => {
    if (index === 0) return; // Already main
    setImages(prev => {
      const copy = [...prev];
      const selected = copy.splice(index, 1)[0];
      return [selected, ...copy];
    });
    showToast('Main image updated.');
  };

  const handleAmenityChange = (key: string) => {
    setAmenities(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || priceValue <= 0 || !location) {
      showToast('Please fill in all required fields.', 'error');
      return;
    }

    // Auto-generate price_label
    const formattedPrice = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 0
    }).format(priceValue);
    const priceLabel = status === 'FOR RENT' ? `${formattedPrice}/mo` : formattedPrice;

    // Generate Area string
    const areaString = `${areaVal} sq ft`;

    // Package database values
    const propertyData: Partial<Property> = {
      title,
      price_value: priceValue,
      price_label: priceLabel,
      status,
      location,
      beds,
      baths,
      area: areaString,
      images,
      is_featured: isFeatured,
      tag,
      latitude: latitude !== '' ? Number(latitude) : null,
      longitude: longitude !== '' ? Number(longitude) : null,
      is_active: isActive,
    };

    try {
      await onSave(propertyData);
    } catch (err: any) {
      console.error('Save error:', err);
      showToast(err.message || 'Failed to save property.', 'error');
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className={`fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3.5 rounded-xl shadow-lg border bg-white dark:bg-gray-800 animate-slide-up ${
          toastMessage.type === 'success' 
            ? 'border-emerald-500/20 text-emerald-600 dark:text-emerald-400' 
            : 'border-red-500/20 text-red-650 dark:text-red-400'
        }`}>
          <span className="material-icons text-lg">
            {toastMessage.type === 'success' ? 'check_circle' : 'error'}
          </span>
          <span className="text-sm font-medium">{toastMessage.text}</span>
        </div>
      )}

      {/* Header & Navigation */}
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-gray-200 dark:border-mosque/20 pb-8">
        <div className="space-y-4">
          <nav aria-label="Breadcrumb" className="flex">
            <ol className="flex items-center space-x-2 text-sm text-gray-500 font-medium font-sf-pro">
              <li>
                <Link className="hover:text-mosque transition-colors" href="/admin/properties">
                  Properties
                </Link>
              </li>
              <li>
                <span className="material-icons text-xs text-gray-400">chevron_right</span>
              </li>
              <li aria-current="page" className="text-nordic dark:text-gray-300 font-semibold">
                {initialData ? 'Edit' : 'Add New'}
              </li>
            </ol>
          </nav>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-nordic dark:text-white tracking-tight mb-2">
              {titleLabel}
            </h1>
            <p className="text-base text-gray-550 dark:text-gray-400 max-w-2xl font-normal font-sf-pro">
              Fill in the details below to save the listing. Fields marked with * are mandatory.
            </p>
          </div>
        </div>

        {/* Action buttons Desktop */}
        <div className="hidden md:flex gap-3">
          <Link
            href="/admin/properties"
            className="px-5 py-2.5 rounded-lg border border-gray-300 dark:border-mosque/30 bg-white dark:bg-[#152e2a] text-nordic dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-mosque/10 transition-colors font-medium font-sf-pro text-sm cursor-pointer"
          >
            Cancel
          </Link>
          <button
            onClick={handleSubmit}
            disabled={isSaving || uploading}
            className="px-5 py-2.5 rounded-lg bg-mosque hover:bg-[#004d40] text-white font-medium shadow-md hover:shadow-lg transition-all duration-200 flex items-center gap-2 font-sf-pro text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
            ) : (
              <span className="material-icons text-sm">save</span>
            )}
            Save Property
          </button>
        </div>
      </header>

      {/* Form Grid */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (Main details) */}
        <div className="xl:col-span-8 space-y-8">
          
          {/* Basic Information */}
          <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-mosque/10 overflow-hidden">
            <div className="px-8 py-6 border-b border-hint-green/30 flex items-center justify-between bg-gradient-to-r from-hint-green/10 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                  <span className="material-icons text-lg">info</span>
                </div>
                <h2 className="text-xl font-bold text-nordic dark:text-white">Basic Information</h2>
              </div>
              
              {/* Status switches inside Basic info */}
              <div className="flex gap-5">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={isActive} 
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 text-mosque border-gray-350 rounded focus:ring-mosque cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-gray-650 group-hover:text-nordic dark:text-gray-300 dark:group-hover:text-white transition-colors">
                    Active Listing
                  </span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={isFeatured} 
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="w-4 h-4 text-mosque border-gray-350 rounded focus:ring-mosque cursor-pointer"
                  />
                  <span className="text-sm font-semibold text-gray-650 group-hover:text-nordic dark:text-gray-300 dark:group-hover:text-white transition-colors">
                    Featured Property
                  </span>
                </label>
              </div>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="group">
                <label className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro" htmlFor="title">
                  Property Title <span className="text-red-500">*</span>
                </label>
                <input 
                  className="w-full text-base px-4 py-2.5 rounded-md border-gray-200 dark:border-mosque/30 bg-white dark:bg-[#1a3833] text-nordic dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro" 
                  id="title" 
                  placeholder="e.g. Modern Penthouse with Ocean View" 
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro" htmlFor="price">
                    Price <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-sf-pro text-sm">$</span>
                    <input 
                      className="w-full pl-7 pr-4 py-2.5 rounded-md border-gray-200 dark:border-mosque/30 bg-white dark:bg-[#1a3833] text-nordic dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-semibold font-sf-pro" 
                      id="price" 
                      placeholder="0.00" 
                      type="number"
                      value={priceValue || ''}
                      onChange={(e) => setPriceValue(Number(e.target.value))}
                      required
                      min="1"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro" htmlFor="status">
                    Status
                  </label>
                  <select 
                    className="w-full px-4 py-2.5 rounded-md border-gray-250 dark:border-mosque/30 bg-white dark:bg-[#1a3833] text-nordic dark:text-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro cursor-pointer" 
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as 'FOR SALE' | 'FOR RENT')}
                  >
                    <option value="FOR SALE">For Sale</option>
                    <option value="FOR RENT">For Rent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro" htmlFor="type">
                    Property Type
                  </label>
                  <select 
                    className="w-full px-4 py-2.5 rounded-md border-gray-250 dark:border-mosque/30 bg-white dark:bg-[#1a3833] text-nordic dark:text-white focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro cursor-pointer" 
                    id="type"
                    value={propertyType}
                    onChange={(e) => setPropertyType(e.target.value)}
                  >
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="villa">Villa</option>
                    <option value="commercial">Commercial</option>
                  </select>
                </div>
              </div>

              {/* Tag Selection */}
              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer group">
                  <input 
                    type="checkbox" 
                    checked={tag === 'New'} 
                    onChange={(e) => setTag(e.target.checked ? 'New' : null)}
                    className="w-4 h-4 text-mosque border-gray-350 rounded focus:ring-mosque cursor-pointer"
                  />
                  <span className="text-sm text-gray-650 group-hover:text-nordic dark:text-gray-300 dark:group-hover:text-white transition-colors">
                    Mark as "New" Listing Badge
                  </span>
                </label>
              </div>

            </div>
          </div>

          {/* Description */}
          <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-mosque/10 overflow-hidden">
            <div className="px-8 py-6 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
              <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                <span className="material-icons text-lg">description</span>
              </div>
              <h2 className="text-xl font-bold text-nordic dark:text-white">Description</h2>
            </div>
            <div className="p-8">
              <div className="mb-3 flex gap-2 border-b border-gray-100 dark:border-mosque/10 pb-2">
                <button className="p-1.5 text-gray-400 hover:text-nordic hover:bg-gray-50 dark:hover:bg-mosque/10 rounded transition-colors" type="button">
                  <span className="material-icons text-lg">format_bold</span>
                </button>
                <button className="p-1.5 text-gray-400 hover:text-nordic hover:bg-gray-50 dark:hover:bg-mosque/10 rounded transition-colors" type="button">
                  <span className="material-icons text-lg">format_italic</span>
                </button>
                <button className="p-1.5 text-gray-400 hover:text-nordic hover:bg-gray-50 dark:hover:bg-mosque/10 rounded transition-colors" type="button">
                  <span className="material-icons text-lg">format_list_bulleted</span>
                </button>
              </div>
              <textarea 
                className="w-full px-4 py-3 rounded-md border-gray-205 dark:border-mosque/30 bg-white dark:bg-[#1a3833] text-nordic dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-base font-sf-pro leading-relaxed resize-y min-h-[200px]" 
                id="description" 
                placeholder="Describe the property features, neighborhood, and unique selling points..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={2000}
              />
              <div className="mt-2 text-right text-xs text-gray-400 font-sf-pro">
                {description.length} / 2000 characters
              </div>
            </div>
          </div>

          {/* Gallery Upload & Previews */}
          <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-mosque/10 overflow-hidden">
            <div className="px-8 py-6 border-b border-hint-green/30 flex justify-between items-center bg-gradient-to-r from-hint-green/10 to-transparent">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                  <span className="material-icons text-lg">image</span>
                </div>
                <h2 className="text-xl font-bold text-nordic dark:text-white">Gallery</h2>
              </div>
              <span className="text-xs font-semibold text-gray-505 dark:text-gray-300 bg-gray-100 dark:bg-mosque/30 px-2.5 py-1 rounded font-sf-pro uppercase">
                JPG, PNG, WEBP
              </span>
            </div>
            
            <div className="p-8">
              {/* File drop area */}
              <div className="relative border-2 border-dashed border-gray-300 dark:border-mosque/30 rounded-xl bg-gray-50/50 dark:bg-mosque/5 p-10 text-center hover:bg-hint-green/10 dark:hover:bg-mosque/10 hover:border-mosque/45 transition-colors cursor-pointer group">
                <input 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                  multiple 
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                />
                <div className="flex flex-col items-center justify-center space-y-3">
                  <div className="w-12 h-12 bg-white dark:bg-[#1a3833] rounded-full flex items-center justify-center shadow-sm text-mosque dark:text-hint-green group-hover:scale-110 transition-transform duration-300">
                    {uploading ? (
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-mosque border-t-transparent"></div>
                    ) : (
                      <span className="material-icons text-2xl">cloud_upload</span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-nordic dark:text-white font-sf-pro">
                      {uploading ? 'Uploading images...' : 'Click or drag images here'}
                    </p>
                    <p className="text-xs text-gray-400 dark:text-gray-500 font-sf-pro">Max file size 5MB per image</p>
                  </div>
                </div>
              </div>

              {uploadError && (
                <p className="text-red-500 text-xs mt-2 font-medium font-sf-pro">{uploadError}</p>
              )}

              {/* Grid of uploaded images */}
              {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                  {images.map((url, idx) => (
                    <div key={url} className="aspect-square rounded-lg overflow-hidden relative group shadow-sm border border-gray-100 dark:border-mosque/10 bg-gray-50">
                      <img 
                        alt={`Property image ${idx + 1}`} 
                        className="w-full h-full object-cover" 
                        src={url}
                      />
                      
                      {/* Image hover overlay actions */}
                      <div className="absolute inset-0 bg-nordic/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 backdrop-blur-[2px]">
                        <button 
                          onClick={() => handleRemoveImage(idx)}
                          className="w-8 h-8 rounded-full bg-white text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors cursor-pointer"
                          type="button"
                          title="Delete image"
                        >
                          <span className="material-icons text-sm">delete</span>
                        </button>
                        {idx !== 0 && (
                          <button 
                            onClick={() => handleSetMainImage(idx)}
                            className="w-8 h-8 rounded-full bg-white text-nordic hover:bg-gray-50 flex items-center justify-center transition-colors cursor-pointer"
                            type="button"
                            title="Set as Main"
                          >
                            <span className="material-icons text-sm">star</span>
                          </button>
                        )}
                      </div>

                      {/* Main Image Badge */}
                      {idx === 0 && (
                        <span className="absolute top-2 left-2 bg-mosque text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-sm font-sf-pro uppercase tracking-wider">
                          Main
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

            </div>
          </div>

        </div>

        {/* Right Column (Sidebar details) */}
        <div className="xl:col-span-4 space-y-8">
          
          {/* Location details */}
          <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-mosque/10 overflow-hidden">
            <div className="px-6 py-4 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
              <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                <span className="material-icons text-lg">place</span>
              </div>
              <h2 className="text-lg font-bold text-nordic dark:text-white">Location</h2>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro" htmlFor="location">
                  Address <span className="text-red-500">*</span>
                </label>
                <input 
                  className="w-full px-4 py-2.5 rounded-md border-gray-200 dark:border-mosque/30 bg-white dark:bg-[#1a3833] text-nordic dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro" 
                  id="location" 
                  placeholder="Street Address, City, Zip" 
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro" htmlFor="latitude">
                    Latitude
                  </label>
                  <input 
                    className="w-full px-4 py-2.5 rounded-md border-gray-200 dark:border-mosque/30 bg-white dark:bg-[#1a3833] text-nordic dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro" 
                    id="latitude" 
                    placeholder="e.g. 37.4419" 
                    type="number"
                    step="any"
                    value={latitude}
                    onChange={(e) => setLatitude(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-nordic dark:text-gray-300 mb-1.5 font-sf-pro" htmlFor="longitude">
                    Longitude
                  </label>
                  <input 
                    className="w-full px-4 py-2.5 rounded-md border-gray-200 dark:border-mosque/30 bg-white dark:bg-[#1a3833] text-nordic dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:ring-1 focus:ring-mosque focus:border-mosque transition-all text-sm font-sf-pro" 
                    id="longitude" 
                    placeholder="e.g. -122.1430" 
                    type="number"
                    step="any"
                    value={longitude}
                    onChange={(e) => setLongitude(e.target.value)}
                  />
                </div>
              </div>

              {/* Map Preview */}
              {latitude !== '' && longitude !== '' && !isNaN(Number(latitude)) && !isNaN(Number(longitude)) ? (
                <div className="relative w-full rounded-lg overflow-hidden border border-gray-200 dark:border-mosque/20 shadow-sm z-0">
                  <MapClient 
                    locationTitle={title || 'Property Location'} 
                    lat={Number(latitude)} 
                    lng={Number(longitude)} 
                  />
                </div>
              ) : (
                <div className="relative h-48 w-full rounded-lg overflow-hidden bg-gray-100 border border-gray-200 dark:border-mosque/20 group">
                  <img 
                    alt="Map view of city streets" 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuAS55FY7gfArnlTpNsdabJk9nBO5uQJgOwIsl8beO34JRZ9dMmjLoIkTuTUO72Y9L5tUmQqTReQWebUWadAWwLusGmRQiIict5sqY--yRaOxuYpTzfR4vv4RKh1ex6oxY64e0kbSeMudNO6pv-gG0WzVWs-pDfvQm5IoTQ1mT-tAV49LDkXAHZl317M1-D7eZw3N8o2ExKWTgg6oMAXOFVnkApIqnb7TZHekwSw8pWQxpJV2EKI8EQKQbQXJaSbjN8gB1n8b-ueWj8"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <span className="bg-white/90 text-nordic px-3 py-1.5 rounded shadow-sm backdrop-blur-sm text-xs font-bold font-sf-pro flex items-center gap-1">
                      <span className="material-icons text-sm text-mosque">map_off</span> Enter coordinates to view map
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Core Specs (Details) */}
          <div className="bg-white dark:bg-[#152e2a] rounded-xl shadow-sm border border-gray-100 dark:border-mosque/10 overflow-hidden sticky top-24">
            <div className="px-6 py-4 border-b border-hint-green/30 flex items-center gap-3 bg-gradient-to-r from-hint-green/10 to-transparent">
              <div className="w-8 h-8 rounded-full bg-hint-green flex items-center justify-center text-nordic">
                <span className="material-icons text-lg">straighten</span>
              </div>
              <h2 className="text-lg font-bold text-nordic dark:text-white">Details</h2>
            </div>
            
            <div className="p-6 space-y-6">
              
              {/* Area & Year built */}
              <div className="grid grid-cols-2 gap-4">
                <div className="group">
                  <label className="text-xs text-gray-500 dark:text-gray-400 font-medium font-sf-pro mb-1 block" htmlFor="area">
                    Area (m²) <span className="text-red-500">*</span>
                  </label>
                  <input 
                    className="w-full text-left px-3 py-2 rounded border-gray-200 dark:border-mosque/30 bg-gray-50 dark:bg-[#1a3833] text-nordic dark:text-white focus:bg-white dark:focus:bg-[#1a3833] focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro text-sm font-semibold" 
                    id="area" 
                    placeholder="0" 
                    type="number"
                    value={areaVal || ''}
                    onChange={(e) => setAreaVal(Number(e.target.value))}
                    required
                    min="1"
                  />
                </div>
                <div className="group">
                  <label className="text-xs text-gray-500 dark:text-gray-400 font-medium font-sf-pro mb-1 block" htmlFor="year">
                    Year Built
                  </label>
                  <input 
                    className="w-full text-left px-3 py-2 rounded border-gray-200 dark:border-mosque/30 bg-gray-50 dark:bg-[#1a3833] text-nordic dark:text-white focus:bg-white dark:focus:bg-[#1a3833] focus:ring-1 focus:ring-mosque focus:border-mosque transition-all font-sf-pro text-sm" 
                    id="year" 
                    placeholder="YYYY" 
                    type="number"
                    value={yearBuilt}
                    onChange={(e) => setYearBuilt(Number(e.target.value))}
                  />
                </div>
              </div>
              
              <hr className="border-gray-100 dark:border-mosque/10" />
              
              {/* Counter spec selectors */}
              <div className="space-y-4">
                
                {/* Bedrooms */}
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-nordic dark:text-gray-300 font-sf-pro flex items-center gap-2">
                    <span className="material-icons text-gray-400 text-sm">bed</span> Bedrooms
                  </label>
                  <div className="flex items-center border border-gray-200 dark:border-mosque/35 rounded-md overflow-hidden bg-white dark:bg-[#1a3833] shadow-sm">
                    <button 
                      onClick={() => setBeds(prev => Math.max(1, prev - 1))}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-mosque/20 text-gray-600 dark:text-gray-300 transition-colors border-r border-gray-100 dark:border-mosque/10 cursor-pointer font-bold" 
                      type="button"
                    >
                      -
                    </button>
                    <span className="w-10 text-center text-nordic dark:text-white text-sm font-bold font-sf-pro">
                      {beds}
                    </span>
                    <button 
                      onClick={() => setBeds(prev => prev + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-mosque/20 text-gray-600 dark:text-gray-300 transition-colors border-l border-gray-100 dark:border-mosque/10 cursor-pointer font-bold" 
                      type="button"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Bathrooms */}
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-nordic dark:text-gray-300 font-sf-pro flex items-center gap-2">
                    <span className="material-icons text-gray-400 text-sm">shower</span> Bathrooms
                  </label>
                  <div className="flex items-center border border-gray-200 dark:border-mosque/35 rounded-md overflow-hidden bg-white dark:bg-[#1a3833] shadow-sm">
                    <button 
                      onClick={() => setBaths(prev => Math.max(1, prev - 1))}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-mosque/20 text-gray-600 dark:text-gray-300 transition-colors border-r border-gray-100 dark:border-mosque/10 cursor-pointer font-bold" 
                      type="button"
                    >
                      -
                    </button>
                    <span className="w-10 text-center text-nordic dark:text-white text-sm font-bold font-sf-pro">
                      {baths}
                    </span>
                    <button 
                      onClick={() => setBaths(prev => prev + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-mosque/20 text-gray-600 dark:text-gray-300 transition-colors border-l border-gray-100 dark:border-mosque/10 cursor-pointer font-bold" 
                      type="button"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Parking (UI-only details) */}
                <div className="flex items-center justify-between">
                  <label className="text-sm font-semibold text-nordic dark:text-gray-300 font-sf-pro flex items-center gap-2">
                    <span className="material-icons text-gray-400 text-sm">directions_car</span> Parking
                  </label>
                  <div className="flex items-center border border-gray-200 dark:border-mosque/35 rounded-md overflow-hidden bg-white dark:bg-[#1a3833] shadow-sm">
                    <button 
                      onClick={() => setParking(prev => Math.max(0, prev - 1))}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-mosque/20 text-gray-600 dark:text-gray-300 transition-colors border-r border-gray-100 dark:border-mosque/10 cursor-pointer font-bold" 
                      type="button"
                    >
                      -
                    </button>
                    <span className="w-10 text-center text-nordic dark:text-white text-sm font-bold font-sf-pro">
                      {parking}
                    </span>
                    <button 
                      onClick={() => setParking(prev => prev + 1)}
                      className="w-8 h-8 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-mosque/20 text-gray-600 dark:text-gray-300 transition-colors border-l border-gray-100 dark:border-mosque/10 cursor-pointer font-bold" 
                      type="button"
                    >
                      +
                    </button>
                  </div>
                </div>

              </div>
              
              <hr className="border-gray-100 dark:border-mosque/10" />
              
              {/* Amenities List */}
              <div>
                <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-3 font-sf-pro uppercase tracking-wider">
                  Amenities
                </h3>
                <div className="space-y-2">
                  {Object.entries(amenities).map(([key, checked]) => (
                    <label key={key} className="flex items-center gap-2.5 cursor-pointer group">
                      <input 
                        type="checkbox" 
                        checked={checked}
                        onChange={() => handleAmenityChange(key)}
                        className="w-4 h-4 text-mosque border-gray-300 rounded focus:ring-mosque cursor-pointer"
                      />
                      <span className="text-sm text-gray-705 group-hover:text-nordic dark:text-gray-300 dark:group-hover:text-white transition-colors">
                        {key}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* Mobile sticky bottom save triggers */}
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-[#152e2a] border-t border-gray-200 dark:border-mosque/20 shadow-xl md:hidden z-45 flex gap-3">
          <Link
            href="/admin/properties"
            className="flex-1 py-3 text-center rounded-lg border border-gray-300 dark:border-mosque/30 bg-white dark:bg-[#152e2a] text-nordic dark:text-gray-300 font-semibold font-sf-pro text-sm"
          >
            Cancel
          </Link>
          <button 
            type="submit"
            disabled={isSaving || uploading}
            className="flex-1 py-3 rounded-lg bg-mosque text-white font-semibold font-sf-pro flex justify-center items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSaving && <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>}
            Save
          </button>
        </div>

      </form>
    </main>
  );
}
