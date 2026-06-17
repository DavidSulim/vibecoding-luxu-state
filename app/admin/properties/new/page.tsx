'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import PropertyForm from '@/components/admin/PropertyForm';

export default function NewPropertyPage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (propertyData: any) => {
    setIsSaving(true);
    try {
      // Generate unique slug deterministically
      const baseSlug = propertyData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const randomSuffix = Math.random().toString(36).substring(2, 6);
      const slug = `${baseSlug}-${randomSuffix}`;

      const payload = {
        ...propertyData,
        slug,
      };

      const { error } = await (supabase as any)
        .from('properties')
        .insert(payload);

      if (error) throw error;

      router.push('/admin/properties');
      router.refresh();
    } catch (err: any) {
      console.error('Error creating property:', err);
      throw new Error(err.message || 'Failed to create new property.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <PropertyForm 
      onSave={handleSave} 
      isSaving={isSaving} 
      titleLabel="Add New Property" 
    />
  );
}
