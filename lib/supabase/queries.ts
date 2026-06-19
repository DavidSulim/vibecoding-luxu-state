import { supabase } from './client';
import { mapProperty, Property } from './types';

export const PAGE_SIZE = 8;

/**
 * Retorna las propiedades marcadas como destacadas (is_featured = true).
 * Se muestran en la sección "Featured Collections".
 */
export async function getFeaturedProperties(): Promise<Property[]> {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('is_featured', true)
    .eq('is_active', true)
    .order('created_at', { ascending: true })
    .limit(2);

  if (error) {
    console.error('[getFeaturedProperties]', error.message);
    return [];
  }

  return (data ?? []).map(mapProperty);
}

export interface PropertyFilters {
  page?: number;
  size?: number;
  query?: string;
  type?: string;
  minPrice?: number;
  maxPrice?: number;
  beds?: number;
  baths?: number;
  status?: string;
}

/**
 * Retorna las propiedades NO destacadas con paginación y filtros.
 */
export async function getNewProperties(
  filters: PropertyFilters = {}
): Promise<{ properties: Property[]; total: number }> {
  const page = filters.page || 1;
  const size = filters.size || PAGE_SIZE;
  const from = (page - 1) * size;
  const to = from + size - 1;

  let query = supabase
    .from('properties')
    .select('*', { count: 'exact' })
    .eq('is_active', true);

  const hasActiveFilters = !!(
    filters.query ||
    (filters.type && filters.type !== 'All' && filters.type !== 'Any Type') ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.beds ||
    filters.baths ||
    (filters.status && filters.status !== 'All')
  );

  if (!hasActiveFilters) {
    query = query.eq('is_featured', false);
  }

  if (filters.query) {
    const cleanQuery = filters.query.trim().replace(/,/g, '\\,');
    query = query.or(`location.ilike.*${cleanQuery}*,title.ilike.*${cleanQuery}*`);
  }

  if (filters.type && filters.type !== 'All' && filters.type !== 'Any Type') {
    query = query.ilike('title', `%${filters.type}%`);
  }

  if (filters.minPrice) {
    query = query.gte('price_value', filters.minPrice);
  }

  if (filters.maxPrice) {
    query = query.lte('price_value', filters.maxPrice);
  }

  if (filters.beds) {
    query = query.gte('beds', filters.beds);
  }

  if (filters.baths) {
    query = query.gte('baths', filters.baths);
  }

  if (filters.status && filters.status !== 'All') {
    query = query.eq('status', filters.status === 'Buy' ? 'FOR SALE' : 'FOR RENT');
  }

  const { data, error, count } = await query
    .order('created_at', { ascending: true })
    .range(from, to);

  if (error) {
    console.error('[getNewProperties]', error.message);
    return { properties: [], total: 0 };
  }

  return {
    properties: (data ?? []).map(mapProperty),
    total: count ?? 0,
  };
}

/**
 * Retorna una propiedad por su slug.
 * Útil para la página de detalles de propiedad.
 */
export async function getPropertyBySlug(slug: string): Promise<Property | null> {
  const { data, error } = await supabase
    .from('properties')
    .select('*')
    .eq('slug', slug)
    .eq('is_active', true)
    .single();

  if (error) {
    console.error('[getPropertyBySlug]', error.message);
    return null;
  }

  return data ? mapProperty(data) : null;
}
