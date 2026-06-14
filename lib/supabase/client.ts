import { createClient } from '@supabase/supabase-js';
import { PropertyRow } from './types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export interface UserRoleRow {
  user_id: string;
  role: 'admin' | 'user';
  created_at: string;
  updated_at: string;
}

// Cliente de Supabase — seguro para usar tanto en Server Components como en Client Components
export const supabase = createClient<{
  public: {
    Tables: {
      properties: {
        Row: PropertyRow;
        Insert: Partial<PropertyRow>;
        Update: Partial<PropertyRow>;
      };
      user_roles: {
        Row: UserRoleRow;
        Insert: Partial<UserRoleRow>;
        Update: Partial<UserRoleRow>;
      };
    };
  };
}>(
  supabaseUrl,
  supabaseAnonKey
);

