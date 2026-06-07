// Tipo que representa una fila de la tabla `properties` en Supabase
export interface PropertyRow {
  id: string;
  title: string;
  location: string;
  price_value: number;
  price_label: string;
  price_suffix: string | null;
  beds: number;
  baths: number;
  area: string;
  image_url: string;
  status: 'FOR SALE' | 'FOR RENT';
  is_featured: boolean;
  tag: string | null;
  created_at: string;
}

// Tipo normalizado para usar en los componentes (camelCase)
export interface Property {
  id: string;
  title: string;
  location: string;
  priceLabel: string;
  priceSuffix: string | null;
  beds: number;
  baths: number;
  area: string;
  imageUrl: string;
  status: 'FOR SALE' | 'FOR RENT';
  isFeatured: boolean;
  tag: string | null;
}

// Mapea una fila de Supabase al tipo normalizado de la UI
export function mapProperty(row: PropertyRow): Property {
  return {
    id: row.id,
    title: row.title,
    location: row.location,
    priceLabel: row.price_label,
    priceSuffix: row.price_suffix,
    beds: row.beds,
    baths: row.baths,
    area: row.area,
    imageUrl: row.image_url,
    status: row.status,
    isFeatured: row.is_featured,
    tag: row.tag,
  };
}
