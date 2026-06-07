import { createClient } from '@supabase/supabase-js';
import { PropertyRow } from './types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Cliente de Supabase — seguro para usar tanto en Server Components como en Client Components
export const supabase = createClient<{ public: { Tables: { properties: { Row: PropertyRow } } } }>(
  supabaseUrl,
  supabaseAnonKey
);
