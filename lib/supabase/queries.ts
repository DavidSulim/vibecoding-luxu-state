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
    .order('created_at', { ascending: true });

  if (error) {
    console.error('[getFeaturedProperties]', error.message);
    return [];
  }

  return (data ?? []).map(mapProperty);
}

/**
 * Retorna las propiedades NO destacadas con paginación.
 * Usa .range() para hacer la paginación en el servidor (no trae todos los registros).
 *
 * @param page   - Número de página (1-indexed)
 * @param size   - Cantidad de resultados por página (default: PAGE_SIZE)
 */
export async function getNewProperties(
  page: number = 1,
  size: number = PAGE_SIZE
): Promise<{ properties: Property[]; total: number }> {
  const from = (page - 1) * size;
  const to = from + size - 1;

  const { data, error, count } = await supabase
    .from('properties')
    .select('*', { count: 'exact' })
    .eq('is_featured', false)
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
    .single();

  if (error) {
    console.error('[getPropertyBySlug]', error.message);
    return null;
  }

  return data ? mapProperty(data) : null;
}
