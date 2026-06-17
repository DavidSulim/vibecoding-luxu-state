// Tipo que representa una fila de la tabla `properties` en Supabase
export interface PropertyRow {
  id: string;
  slug: string;
  title: string;
  location: string;
  price_value: number;
  price_label: string;
  price_suffix: string | null;
  beds: number;
  baths: number;
  area: string;
  images: string[];
  status: 'FOR SALE' | 'FOR RENT';
  is_featured: boolean;
  tag: string | null;
  created_at: string;
  latitude: number | null;
  longitude: number | null;
  is_active: boolean;
}

// Tipo normalizado para usar en los componentes (camelCase)
export interface Property {
  id: string;
  slug: string;
  title: string;
  location: string;
  priceLabel: string;
  priceSuffix: string | null;
  beds: number;
  baths: number;
  area: string;
  images: string[];
  status: 'FOR SALE' | 'FOR RENT';
  isFeatured: boolean;
  tag: string | null;
  latitude: number | null;
  longitude: number | null;
  isActive: boolean;
}

// Mapea una fila de Supabase al tipo normalizado de la UI
export function mapProperty(row: PropertyRow): Property {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    location: row.location,
    priceLabel: row.price_label,
    priceSuffix: row.price_suffix,
    beds: row.beds,
    baths: row.baths,
    area: row.area,
    images: row.images || [],
    status: row.status,
    isFeatured: row.is_featured,
    tag: row.tag,
    latitude: row.latitude,
    longitude: row.longitude,
    isActive: row.is_active !== undefined ? row.is_active : true,
  };
}
