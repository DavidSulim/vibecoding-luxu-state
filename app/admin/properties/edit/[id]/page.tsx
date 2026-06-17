'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import PropertyForm from '@/components/admin/PropertyForm';

export default function EditPropertyPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [property, setProperty] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchProperty();
    }
  }, [id]);

  const fetchProperty = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error: fetchErr } = await (supabase as any)
        .from('properties')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchErr) throw fetchErr;
      setProperty(data);
    } catch (err: any) {
      console.error('Error fetching property for edit:', err);
      setError(err.message || 'Failed to load property details.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (updatedData: any) => {
    setIsSaving(true);
    try {
      // If title changed, we can update the slug or leave it as is.
      // Usually, leaving slug unchanged prevents breaking external links.
      const { error: updateErr } = await (supabase as any)
        .from('properties')
        .update(updatedData)
        .eq('id', id);

      if (updateErr) throw updateErr;

      router.push('/admin/properties');
      router.refresh();
    } catch (err: any) {
      console.error('Error updating property:', err);
      throw new Error(err.message || 'Failed to update property details.');
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-mosque border-t-transparent"></div>
        <p className="mt-4 text-sm font-medium text-nordic/60 dark:text-gray-400">Loading Property details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-red-100 text-red-650 flex items-center justify-center mx-auto mb-4">
          <span className="material-symbols-outlined text-3xl">error</span>
        </div>
        <h2 className="text-xl font-bold text-nordic dark:text-white">Failed to Load Property</h2>
        <p className="mt-2 text-sm text-gray-500 max-w-md mx-auto">{error}</p>
        <button
          onClick={fetchProperty}
          className="mt-6 px-4 py-2 bg-mosque text-white rounded-lg text-sm font-semibold hover:bg-primary-dark transition-colors cursor-pointer"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <PropertyForm 
      initialData={property} 
      onSave={handleSave} 
      isSaving={isSaving} 
      titleLabel={`Edit "${property?.title || 'Property'}"`} 
    />
  );
}
